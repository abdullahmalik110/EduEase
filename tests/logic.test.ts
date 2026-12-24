import { describe, expect, it } from "vitest";
import { GOALS } from "@/data/careers";
import { PROGRAMMES, seedCohorts, seedFunding } from "@/data/mockData";
import { QUIZZES, quizPoints } from "@/data/quizzes";
import { buildApplyRun, buildAskRun, maskRequest, triage } from "@/lib/agent";
import { firstBrokenBlock, signRecord, verifyRecord } from "@/lib/crypto";
import { earnedPoints, factsFor, matchAll, pointBalance } from "@/lib/eligibility";
import { ageAt, formatNationalId } from "@/lib/format";
import { initialState, reducer, type Action, type AppState } from "@/lib/reducer";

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
  it("has quizzes and career trees with no dangling references", () => {
    for (const quiz of Object.values(QUIZZES)) for (const q of quiz.questions) {
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answer]).toBeDefined();
    }
    for (const goal of GOALS) {
      const known = goal.levels.flat().map((n) => n.id);
      for (const [a, b] of goal.links) expect(known).toEqual(expect.arrayContaining([a, b]));
      for (const id of goal.levels.slice(1).flat().map((n) => n.id)) expect(goal.links.some(([, to]) => to === id)).toBe(true);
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
    s = play(s, { type: "run", run: buildAskRun({ text: "I lost my father" }, ctx(s)) }, { type: "run-close" }, { type: "view", view: "support", tab: "government" });
    const id = s.cases[0]!.id;
    const before = s.cohorts.find((c) => c.id === "LHR-09-10")!;
    s = play(s, { type: "case-visit", id, now: NOW }, { type: "case-approve", id, now: NOW });
    expect(s.cases[0]!.status).toBe("approved");
    expect(s.passportNews).toBe(true);
    expect(s.cohorts.find((c) => c.id === "LHR-09-10")!.students).toBe(before.students + 1);
    s = play(s, { type: "fund", cohortId: "LHR-09-10", students: 1, foundation: "Roshan Kal Foundation", now: NOW });
    expect(s.cases[0]!.status).toBe("funded");
    expect(firstBrokenBlock(s.funding)).toBe(-1);
    s = play(s, { type: "fund", cohortId: "LHR-09-10", students: 999, foundation: "x", now: NOW });
    const after = s.cohorts.find((c) => c.id === "LHR-09-10")!;
    expect(after.funded).toBe(after.students);
  });
  it("gives every programme at least one rule", () => {
    for (const p of PROGRAMMES) expect(p.rules.length).toBeGreaterThan(0);
  });
});
