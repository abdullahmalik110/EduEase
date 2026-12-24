import { describe, expect, it } from "vitest";
import { CLOSED, FIELDS, ROUTES, STOPS, SWITCHES } from "@/data/careers";
import { PROGRAMMES, seedCohorts, seedFunding } from "@/data/mockData";
import { drawQuestions, QUIZZES, quizPoints } from "@/data/quizzes";
import { throughStop, treeForField, treeFromStop } from "@/lib/careers";
import { buildApplyRun, buildAskRun, maskRequest, triage } from "@/lib/agent";
import { firstBrokenBlock, signRecord, verifyRecord } from "@/lib/crypto";
import { earnedPoints, factsFor, matchAll, pointBalance } from "@/lib/eligibility";
import { ageAt, formatNationalId } from "@/lib/format";
import { averageMark, initialState, reducer, triesUsed, type Action, type AppState } from "@/lib/reducer";
import type { WatchEvent } from "@/lib/types";
import { createJudge, type Observation } from "@/lib/watch";

const NOW = Date.UTC(2026, 11, 24, 9);
const play = (state: AppState, ...actions: Action[]) => actions.reduce(reducer, state);
const ctx = (s: AppState) => ({ student: s.students[s.studentId], cases: s.cases, need: [], now: NOW });
const ids = (s: AppState) => matchAll(factsFor(s.students[s.studentId], NOW)).filter((m) => m.eligible).map((m) => m.programme.id);

describe("seed data", () => {
  it("opens with the expected students and points", () => {
    const s = initialState(NOW);
    expect(formatNationalId(s.students.hamza.nationalId)).toBe("35202-4819203-1");
    expect(earnedPoints(s.students.hamza.ledger)).toBe(1200);
    expect(earnedPoints(s.students.ayesha.ledger)).toBe(1900);
    expect(ageAt(s.students.hamza.dateOfBirth, NOW)).toBe(15);
    expect(ageAt(s.students.ayesha.dateOfBirth, NOW)).toBe(18);
  });
  it("has funded counts that agree with the funding ledger", () => {
    const cohorts = seedCohorts();
    const chain = seedFunding(NOW, cohorts);
    for (const c of cohorts) expect(chain.filter((b) => b.cohortId === c.id).reduce((n, b) => n + b.students, 0)).toBe(c.funded);
  });
  it("has quizzes with four different options", () => {
    for (const quiz of Object.values(QUIZZES)) for (const q of quiz.questions) {
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answer]).toBeDefined();
    }
  });
});

describe("signatures and ledger", () => {
  it("rejects a record after any change", () => {
    const record = signRecord(initialState(NOW).students.hamza.records[0]!);
    expect(verifyRecord(record)).toBe(true);
    expect(verifyRecord({ ...record, percent: 98 })).toBe(false);
    expect(verifyRecord({ ...record, title: "Other" })).toBe(false);
  });
  it("finds the first changed block", () => {
    const chain = seedFunding(NOW, seedCohorts());
    expect(firstBrokenBlock(chain)).toBe(-1);
    expect(firstBrokenBlock(chain.map((b, i) => (i === 2 ? { ...b, students: 60 } : b)))).toBe(2);
  });
});

describe("triage", () => {
  it.each([
    ["I am in 9th grade, lost my father, and need school fee support", ["guardian-loss"], "Urgent"],
    ["Mere abbu ka inteqal ho gaya, fees nahi de sakte", ["guardian-loss"], "Urgent"],
    ["I work at a workshop but want to go back to school", ["child-labour"], "Urgent"],
    ["My father lost his job and we cannot pay fees", ["income-shock"], "Raised"],
    ["My mother is very sick", ["illness"], "Raised"],
    ["I lost my father's phone", [], "Routine"],
    ["I have not lost my father", [], "Routine"],
    ["Find scholarships I qualify for", [], "Routine"],
  ])("%s", (text, reasons, urgency) => {
    const t = triage(text);
    expect(t.reasons).toEqual(reasons);
    expect(t.urgency).toBe(urgency);
  });
  it("does not read a lost job as a wish for work", () => {
    expect(triage("My father lost his job and we cannot pay fees").wants).toEqual(["support"]);
  });
  it("hides the reason, ID and phone number", () => {
    const text = "I lost my father. My B-Form is 35202-4819203-1, call 0301-2345642";
    const out = maskRequest(text, triage(text).sensitive, "HT-1");
    expect(out).not.toMatch(/father|35202|2345642/);
  });
});

describe("agent pipeline", () => {
  it("never stores the raw hardship words", () => {
    const run = buildAskRun({ text: "I am in 9th grade, lost my father, and need school fee support" }, ctx(initialState(NOW)));
    expect(run.newCase?.programmeId).toBe("fee-shield");
    expect(run.newCase?.maskedName).not.toContain("Hamza");
    expect(JSON.stringify([run.request, run.stages, run.newCase?.events])).not.toMatch(/father/i);
    expect(run.stages.at(-1)?.escalated).toBe(true);
  });
  it("does not file the same hardship twice", () => {
    const s = initialState(NOW);
    const first = play(s, { type: "run", run: buildAskRun({ text: "I lost my father" }, ctx(s)) }, { type: "run-close" });
    expect(first.cases.length).toBe(s.cases.length + 1);
    const again = buildAskRun({ text: "I lost my father" }, ctx(first));
    expect(again.newCase).toBeUndefined();
    expect(again.existingCaseId).toBe(first.cases[0]!.id);
  });
  it("sends danger to emergency contacts", () => {
    const run = buildAskRun({ text: "My uncle beats me" }, ctx(initialState(NOW)));
    expect(run.safety).toBe(true);
    expect(run.reply).toContain("1121");
  });
  it("asks for more when the request is unclear", () => {
    const run = buildAskRun({ text: "hello" }, ctx(initialState(NOW)));
    expect([run.matches.length, run.newCase]).toEqual([0, undefined]);
  });
  it("refuses an application when a rule fails", () => {
    expect(buildApplyRun("library-job", ctx(initialState(NOW)))).toBeUndefined();
  });
});

describe("full journey", () => {
  it("unlocks a new award after a good quiz, and pays a retake only for improvement", () => {
    const s = initialState(NOW);
    expect(ids(s)).toEqual(["district-merit"]);
    const three = play(s, { type: "quiz", subject: "physics9", correct: 3, now: NOW });
    expect(pointBalance(three.students.hamza.ledger)).toBe(1200 + quizPoints(3));
    expect(ids(three)).toContain("stem-talent");
    const five = play(three, { type: "quiz", subject: "physics9", correct: 5, now: NOW + 1 }, { type: "quiz", subject: "physics9", correct: 5, now: NOW + 2 });
    expect(pointBalance(five.students.hamza.ledger)).toBe(1200 + quizPoints(5));
    expect(five.students.hamza.records.filter((r) => r.kind === "quiz")).toHaveLength(1);
  });
  it("spends points on a reward once, without lowering eligibility", () => {
    const s = play(initialState(NOW), { type: "redeem", rewardId: "books", now: NOW }, { type: "redeem", rewardId: "books", now: NOW });
    expect(pointBalance(s.students.hamza.ledger)).toBe(200);
    expect(ids(s)).toContain("district-merit");
  });
  it("matches the older student to grants and a job", () => {
    expect(ids({ ...initialState(NOW), studentId: "ayesha" })).toEqual(["undergrad-merit", "need-grant", "stem-talent", "library-job"]);
  });
  it("takes a hardship request from the student to a funded term", () => {
    let s = initialState(NOW);
    s = play(s, { type: "run", run: buildAskRun({ text: "I lost my father" }, ctx(s)) }, { type: "run-close" }, { type: "sign-in", id: "gov-lahore" });
    const id = s.cases[0]!.id;
    const before = s.cohorts.find((c) => c.id === "LHR-09-10")!;
    s = play(s, { type: "case-visit", id, now: NOW }, { type: "case-approve", id, now: NOW });
    expect(s.cases[0]!.status).toBe("approved");
    expect(s.passportNews).toBe(true);
    expect(s.cohorts.find((c) => c.id === "LHR-09-10")!.students).toBe(before.students + 1);
    s = play(s, { type: "sign-in", id: "org-roshan" }, { type: "fund", cohortId: "LHR-09-10", students: 1, now: NOW });
    expect(s.funding.at(-1)!.foundation).toBe("Roshan Kal Foundation");
    expect(s.cases[0]!.status).toBe("funded");
    expect(firstBrokenBlock(s.funding)).toBe(-1);
    s = play(s, { type: "fund", cohortId: "LHR-09-10", students: 999, now: NOW });
    const after = s.cohorts.find((c) => c.id === "LHR-09-10")!;
    expect(after.funded).toBe(after.students);
  });
  it("gives every programme at least one rule", () => {
    for (const p of PROGRAMMES) expect(p.rules.length).toBeGreaterThan(0);
  });
});

describe("accounts", () => {
  it("keeps each account to its own views", () => {
    const student = play(initialState(NOW), { type: "sign-in", id: "hamza" });
    expect(play(student, { type: "view", view: "checks" }).view).toBe("passport");
    const staff = play(student, { type: "sign-in", id: "staff-township" });
    expect(staff.view).toBe("overview");
    expect(play(staff, { type: "view", view: "passport" }).view).toBe("overview");
    expect(play(staff, { type: "sign-out" }).account).toBeNull();
  });
  it("opens a different dashboard for each portal and ignores the wrong person", () => {
    const s = initialState(NOW);
    expect((["hamza", "staff-township", "gov-lahore", "org-roshan"] as const).map((id) => play(s, { type: "sign-in", id }).view)).toEqual(["passport", "overview", "district", "giving"]);
    const donor = play(s, { type: "sign-in", id: "org-roshan" });
    expect(play(donor, { type: "case-approve", id: s.cases[0]!.id, now: NOW })).toEqual(donor);
    const officer = play(s, { type: "sign-in", id: "gov-lahore" });
    expect(play(officer, { type: "fund", cohortId: "LHR-09-10", students: 1, now: NOW })).toEqual(officer);
  });
  it("logs every opened record and tells the student", () => {
    const s = play(initialState(NOW), { type: "sign-in", id: "gov-lahore" }, { type: "access", personId: "hamza", reason: "Child safety", now: NOW }, { type: "sign-in", id: "hamza" });
    expect(s.access).toHaveLength(1);
    expect(s.passportNews).toBe(true);
  });
});

describe("school", () => {
  const hamza = play(initialState(NOW), { type: "sign-in", id: "hamza" });
  it("shows new marks to the student and rejects impossible ones", () => {
    const staff = play(hamza, { type: "sign-in", id: "staff-township" });
    const s = play(staff, { type: "marks-add", courseId: "phy9", title: "December test", of: 25, now: NOW, marks: [{ personId: "hamza", got: 25 }, { personId: "tw-02", got: 40 }] });
    expect(s.marks.length).toBe(staff.marks.length + 1);
    expect(s.schoolNews).toBe(true);
    expect(averageMark(s.marks, "hamza", "phy9")).toBeGreaterThan(averageMark(staff.marks, "hamza", "phy9")!);
  });
  it("keeps one review per student", () => {
    const review = (n: number): Action => ({ type: "review", ratings: { teaching: n, safety: n, cleanliness: n, facilities: n }, comment: "Call 0301-2345642", teachers: { "t-phy9": { clear: n, respectful: n } }, now: NOW });
    const s = play(hamza, review(2), review(5));
    expect(s.reviews.filter((r) => r.author === "hamza")).toHaveLength(1);
    expect(s.teacherRatings.filter((r) => r.author === "hamza")).toEqual([{ teacherId: "t-phy9", author: "hamza", clear: 5, respectful: 5 }]);
    expect(s.reviews[0]!.comment).not.toContain("2345642");
  });
  it("tracks a complaint from school to district until the student closes it", () => {
    let s = play(hamza, { type: "complaint-add", kind: "facilities", detail: "No water on the second floor", hideName: true, now: NOW });
    const id = s.complaints[0]!.id;
    expect(s.complaints[0]).toMatchObject({ handler: "school", authorName: "A student" });
    s = play(s, { type: "complaint-close", id, now: NOW });
    expect(s.complaints[0]!.status).toBe("sent");
    s = play(s, { type: "sign-in", id: "staff-township" }, { type: "complaint-answer", id, text: "Fixed", now: NOW }, { type: "sign-in", id: "hamza" }, { type: "complaint-reopen", id, now: NOW });
    expect(s.complaints[0]).toMatchObject({ handler: "district", status: "sent" });
    expect(play(s, { type: "sign-in", id: "staff-township" }, { type: "complaint-answer", id, text: "No", now: NOW }).complaints[0]!.status).toBe("sent");
    s = play(s, { type: "sign-in", id: "gov-lahore" }, { type: "complaint-answer", id, text: "New pump fitted", now: NOW }, { type: "sign-in", id: "hamza" }, { type: "complaint-close", id, now: NOW });
    expect(s.complaints[0]!.status).toBe("closed");
  });
  it("sends complaints about staff past the school", () => {
    expect(play(hamza, { type: "complaint-add", kind: "conduct", detail: "A teacher shouts at us", hideName: true, now: NOW }).complaints[0]!.handler).toBe("district");
  });
});

describe("career tree", () => {
  const known = new Set(STOPS.map((s) => s.id));
  it("joins only real stops, always forward, and leaves none cut off", () => {
    const level = new Map(STOPS.map((s) => [s.id, s.level]));
    for (const r of ROUTES) expect(level.get(r.to)!, `${r.from} to ${r.to}`).toBeGreaterThan(level.get(r.from)!);
    for (const s of STOPS) {
      if (s.level > 0) expect(ROUTES.some((r) => r.to === s.id), s.id).toBe(true);
      if (s.level < 3) expect(ROUTES.some((r) => r.from === s.id), s.id).toBe(true);
    }
    for (const id of [...FIELDS.flatMap((f) => [...f.ends, ...(f.exits ?? [])]), ...CLOSED.flatMap((c) => [c.from, c.to])]) expect(known.has(id)).toBe(true);
    expect(new Set(ROUTES.map((r) => `${r.from}-${r.to}`)).size).toBe(ROUTES.length);
  });
  it("lets Pre-Medical change to computing and keeps MBBS closed without Biology", () => {
    for (const s of SWITCHES) expect(ROUTES.find((r) => r.from === s.from && r.to === s.to)?.source, s.label).toBeDefined();
    expect(treeFromStop("premed").columns.flat()).toEqual(expect.arrayContaining(["mbbs", "bscs", "ai-eng"]));
    for (const c of CLOSED) expect(treeFromStop(c.from).columns.flat()).not.toContain(c.to);
  });
  it("shows the way out of medicine and lights only connected stops", () => {
    const tree = treeForField("health");
    expect(tree.columns.flat()).toContain("bscs");
    expect([...throughStop(tree, "mbbs")].sort()).toEqual(["arts", "doctor", "mbbs", "premed", "sci-bio", "sci-cs"]);
    for (const f of FIELDS) expect(treeForField(f.id).columns.flat()).toEqual(expect.arrayContaining(f.ends));
  });
});

describe("supervised quiz", () => {
  const hamza = play(initialState(NOW), { type: "sign-in", id: "hamza" });
  const finish = (events: WatchEvent[], stopped = false): Action => ({ type: "quiz-finish", subject: "physics9", correct: 4, total: 5, questions: ["a"], events, stopped, now: NOW });
  it("counts a clean attempt at once", () => {
    const s = play(hamza, finish([]));
    expect(s.quizChecks[0]).toMatchObject({ status: "clear", points: 130 });
    expect(triesUsed(s, "hamza", "physics9")).toBe(1);
  });
  it("holds a flagged attempt until a teacher decides", () => {
    const held = play(hamza, finish([1, 2, 3].map((second) => ({ kind: "left", second, weight: 1 }))));
    expect(pointBalance(held.students.hamza.ledger)).toBe(1200);
    const id = held.quizChecks[0]!.id;
    const staff = play(held, { type: "sign-in", id: "staff-township" });
    expect(pointBalance(play(staff, { type: "check-accept", id, now: NOW }).students.hamza.ledger)).toBe(1330);
    expect(triesUsed(play(staff, { type: "check-retake", id }), "hamza", "physics9")).toBe(0);
  });
  it("draws unseen questions first", () => {
    const first = drawQuestions(QUIZZES.maths9, []);
    const second = drawQuestions(QUIZZES.maths9, first.map((q) => q.prompt));
    expect(new Set([...first, ...second].map((q) => q.prompt)).size).toBe(10);
  });
  const watch = (sign: Partial<Observation>, ms: number, judge = createJudge(), from = 0) => {
    const out = [];
    for (let at = from; at <= from + ms; at += 200) out.push(...judge({ at, faces: 1, away: false, phone: false, voice: false, ...sign }));
    return out;
  };
  it("ignores short slips and catches lasting ones", () => {
    expect(watch({}, 60_000)).toEqual([]);
    expect(watch({ faces: 0 }, 1500)).toEqual([]);
    expect(watch({ faces: 0 }, 4000)).toEqual(["noface"]);
    expect(watch({ faces: 2 }, 2000)).toEqual(["people"]);
    expect(watch({ phone: true }, 2000)).toEqual(["phone"]);
    expect(watch({ away: true }, 4000)).toEqual(["away"]);
    expect(watch({ faces: 2 }, 15_000)).toEqual(["people", "people"]);
  });
});
