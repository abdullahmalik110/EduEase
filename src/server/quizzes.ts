import { and, asc, desc, eq } from "drizzle-orm";
import type { DB } from "@/db";
import { answers, attempts, questions, quizzes, subjects, topics, type L10n } from "@/db/schema";
import { AppError } from "@/lib/errors";
import type { StudentActor } from "./auth";
import { verifiedScores } from "./results";

/** Below this, a topic or subject is suggested for practice. It is advice, never a grade. */
export const PRACTICE_BELOW = 60;

const share = (right: number, total: number) => Math.round((right / total) * 100);

export function quizList(db: DB) {
  return db
    .select({ id: quizzes.id, classLevel: quizzes.classLevel, subject: subjects.name, code: subjects.code })
    .from(quizzes)
    .innerJoin(subjects, eq(subjects.id, quizzes.subjectId))
    .orderBy(asc(quizzes.classLevel), asc(subjects.id))
    .all();
}

/** The questions as sent to the phone. The right answers stay on the server. */
export function quizForStudent(db: DB, quizId: number) {
  const quiz = quizList(db).find((q) => q.id === quizId);
  if (!quiz) return null;
  const list = db
    .select({ id: questions.id, prompt: questions.prompt, options: questions.options })
    .from(questions)
    .where(eq(questions.quizId, quizId))
    .orderBy(asc(questions.id))
    .all();
  return { ...quiz, questions: list };
}

export type AttemptInput = { clientId: string; quizId: number; answers: Record<string, number> };

export function parseAttempt(body: unknown): AttemptInput {
  const b = body as Partial<AttemptInput> | null;
  const fine =
    b !== null && typeof b === "object" &&
    typeof b.clientId === "string" && /^[\w-]{16,64}$/.test(b.clientId) &&
    Number.isInteger(b.quizId) && typeof b.answers === "object" && b.answers !== null &&
    Object.values(b.answers).every((a) => Number.isInteger(a));
  if (!fine) throw new AppError("missingFields");
  return b as AttemptInput;
}

/** Safe to call twice with the same clientId: the second call returns the first attempt. */
export function submitAttempt(db: DB, actor: StudentActor, input: AttemptInput): number {
  return db.transaction((tx) => {
    const earlier = tx.select().from(attempts).where(eq(attempts.clientId, input.clientId)).get();
    if (earlier) {
      if (earlier.studentId !== actor.studentId) throw new AppError("notAllowed");
      return earlier.id;
    }
    const list = tx.select().from(questions).where(eq(questions.quizId, input.quizId)).all();
    if (list.length === 0) throw new AppError("notFound");
    const marked = list.map((q) => {
      const chosenIndex = input.answers[q.id];
      if (chosenIndex === undefined || chosenIndex < 0 || chosenIndex >= q.options.length) throw new AppError("missingFields");
      return { questionId: q.id, chosenIndex, correct: chosenIndex === q.correctIndex };
    });
    const attempt = tx
      .insert(attempts)
      .values({
        clientId: input.clientId,
        studentId: actor.studentId,
        quizId: input.quizId,
        score: marked.filter((m) => m.correct).length,
        total: marked.length,
      })
      .returning()
      .get();
    tx.insert(answers).values(marked.map((m) => ({ ...m, attemptId: attempt.id }))).run();
    return attempt.id;
  });
}

export type TopicScore = { code: string; name: L10n; practice: L10n; right: number; total: number; weak: boolean };

export function attemptReview(db: DB, actor: StudentActor, attemptId: number) {
  const attempt = db
    .select({ attempt: attempts, subject: subjects.name, classLevel: quizzes.classLevel })
    .from(attempts)
    .innerJoin(quizzes, eq(quizzes.id, attempts.quizId))
    .innerJoin(subjects, eq(subjects.id, quizzes.subjectId))
    .where(and(eq(attempts.id, attemptId), eq(attempts.studentId, actor.studentId)))
    .get();
  if (!attempt) return null;
  const rows = db
    .select({ answer: answers, question: questions, topic: topics })
    .from(answers)
    .innerJoin(questions, eq(questions.id, answers.questionId))
    .innerJoin(topics, eq(topics.id, questions.topicId))
    .where(eq(answers.attemptId, attemptId))
    .orderBy(asc(questions.id))
    .all();
  const byTopic = [...Map.groupBy(rows, (r) => r.topic.id).values()].map((group): TopicScore => {
    const { code, name, practice } = group[0]!.topic;
    const right = group.filter((r) => r.answer.correct).length;
    return { code, name, practice, right, total: group.length, weak: share(right, group.length) < PRACTICE_BELOW };
  });
  return {
    ...attempt.attempt,
    subject: attempt.subject,
    classLevel: attempt.classLevel,
    percent: share(attempt.attempt.score, attempt.attempt.total),
    topics: byTopic,
    answers: rows.map((r) => ({ ...r.answer, question: r.question })),
  };
}

export type Suggestion = {
  code: string;
  subject: L10n;
  /** Each reason is shown to the student, so the suggestion explains itself. */
  quizPercent: number | null;
  schoolPercent: number | null;
  topics: TopicScore[];
};

/**
 * Suggests a subject when the latest quiz score, the latest approved school mark,
 * or one topic in the latest quiz is below the practice line. Weakest first.
 */
export function practiceSuggestions(db: DB, actor: StudentActor): Suggestion[] {
  const latest = new Map<string, { percent: number; topics: TopicScore[] }>();
  const mine = db
    .select({ id: attempts.id, code: subjects.code })
    .from(attempts)
    .innerJoin(quizzes, eq(quizzes.id, attempts.quizId))
    .innerJoin(subjects, eq(subjects.id, quizzes.subjectId))
    .where(eq(attempts.studentId, actor.studentId))
    .orderBy(desc(attempts.id))
    .all();
  for (const { id, code } of mine)
    if (!latest.has(code)) {
      const review = attemptReview(db, actor, id)!;
      latest.set(code, { percent: review.percent, topics: review.topics.filter((t) => t.weak) });
    }
  const school = new Map(verifiedScores(db, actor.studentId).latest.map((s) => [s.code, s.percent]));
  const low = (n: number | null) => n !== null && n < PRACTICE_BELOW;

  return db
    .select()
    .from(subjects)
    .all()
    .map((s) => ({
      code: s.code,
      subject: s.name,
      quizPercent: latest.get(s.code)?.percent ?? null,
      schoolPercent: school.get(s.code) ?? null,
      topics: latest.get(s.code)?.topics ?? [],
    }))
    .filter((s) => low(s.quizPercent) || low(s.schoolPercent) || s.topics.length > 0)
    .sort((a, b) => Math.min(a.quizPercent ?? 100, a.schoolPercent ?? 100) - Math.min(b.quizPercent ?? 100, b.schoolPercent ?? 100));
}
