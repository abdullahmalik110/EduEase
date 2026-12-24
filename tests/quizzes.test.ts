import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { DB } from "@/db";
import { attempts, questions, quizzes, subjects, topics } from "@/db/schema";
import { attemptReview, parseAttempt, practiceSuggestions, quizForStudent, quizList, submitAttempt } from "@/server/quizzes";
import { actor, demoDb, errorCode, uuid } from "./helpers";

let db: DB;
beforeEach(() => {
  db = demoDb();
});

/** Answers a quiz, getting every question in the named topics wrong. */
function take(classLevel: number, code: string, wrongTopics: string[], clientId = uuid(), who = "student") {
  const quiz = quizList(db).find((q) => q.classLevel === classLevel && q.code === code)!;
  const rows = db.select({ q: questions, t: topics }).from(questions).innerJoin(topics, eq(topics.id, questions.topicId)).where(eq(questions.quizId, quiz.id)).all();
  const answers = Object.fromEntries(rows.map(({ q, t }) => [q.id, wrongTopics.includes(t.code) ? (q.correctIndex + 1) % 4 : q.correctIndex]));
  const me = actor(db, who, "student");
  return { me, input: { clientId, quizId: quiz.id, answers }, id: submitAttempt(db, me, { clientId, quizId: quiz.id, answers }) };
}

describe("question bank", () => {
  it("covers four subjects in classes 5 and 6, three questions a topic, four different options each", () => {
    expect(quizList(db).map((q) => `${q.classLevel}-${q.code}`).sort()).toEqual(
      ["english", "maths", "science", "urdu"].flatMap((s) => [`5-${s}`, `6-${s}`]).sort(),
    );
    const all = db.select().from(questions).all();
    for (const group of Map.groupBy(all, (q) => q.topicId).values()) expect(group.length).toBe(3);
    for (const q of all) {
      for (const lang of ["en", "ur"]) expect(new Set(q.options.map((o) => o[lang])).size).toBe(4);
      expect(q.options[q.correctIndex]).toBeDefined();
    }
  });
  it("never sends the right answers to the phone", () => {
    const sent = JSON.stringify(quizForStudent(db, db.select().from(quizzes).get()!.id));
    expect(sent).not.toMatch(/correct|explanation/i);
  });
});

describe("marking", () => {
  it("scores by topic and names the weak one", () => {
    const { me, id } = take(6, "maths", ["m6-percent"]);
    const review = attemptReview(db, me, id)!;
    expect([review.score, review.total]).toEqual([3, 6]);
    expect(review.topics.filter((t) => t.weak).map((t) => t.code)).toEqual(["m6-percent"]);
  });
  it("counts a resent quiz once, and keeps it private", () => {
    const { me, input, id } = take(5, "science", []);
    expect(submitAttempt(db, me, input)).toBe(id);
    expect(db.select().from(attempts).all().length).toBe(1);
    const other = actor(db, "student2", "student");
    expect(errorCode(() => submitAttempt(db, other, input))).toBe("notAllowed");
    expect(attemptReview(db, other, id)).toBeNull();
  });
  it("refuses missing, impossible and badly formed answers", () => {
    const { me, input } = take(5, "english", []);
    const first = Object.keys(input.answers)[0]!;
    const { [first]: _, ...short } = input.answers;
    expect(errorCode(() => submitAttempt(db, me, { ...input, clientId: uuid(), answers: short }))).toBe("missingFields");
    expect(errorCode(() => submitAttempt(db, me, { ...input, clientId: uuid(), answers: { ...input.answers, [first]: 9 } }))).toBe("missingFields");
    for (const bad of [null, "x", {}, { ...input, clientId: "x" }, { ...input, answers: { 1: "0" } }])
      expect(errorCode(() => parseAttempt(bad))).toBe("missingFields");
  });
});

describe("suggestions", () => {
  it("starts from school marks, then follows the latest quiz", () => {
    const me = actor(db, "student", "student");
    // Ayesha's latest approved marks are below 60 only in maths.
    expect(practiceSuggestions(db, me).map((s) => s.code)).toEqual(["maths"]);
    take(6, "science", ["s6-cells", "s6-energy"]);
    expect(practiceSuggestions(db, me).map((s) => s.code)).toEqual(["science", "maths"]);
    take(6, "science", []);
    expect(practiceSuggestions(db, me).map((s) => s.code)).toEqual(["maths"]);
  });
  it("has a practice tip for every topic in both languages", () => {
    for (const t of db.select().from(topics).all()) expect(t.practice.en && t.practice.ur).toBeTruthy();
    expect(db.select().from(subjects).all().every((s) => s.name.ur)).toBe(true);
  });
});
