import { describe, expect, it } from "vitest";
import { CLOSED, FIELDS, ROUTES, STOPS, SWITCHES } from "@/data/careers";
import { PROGRAMMES, seedCohorts, seedFunding } from "@/data/mockData";
import { boardPoints } from "@/data/rewards";
import { DEMO_PASSWORD, findLogin, usernameOf } from "@/data/logins";
import { ACCOUNTS } from "@/data/schools";
import { drawQuestions, QUIZZES, quizPoints } from "@/data/quizzes";
import { assess, issuesOf, sameIssue } from "@/lib/complaints";
import { gaze } from "@/lib/companion";
import { fieldOfStop, routeThrough, throughStop, treeForField, treeFromStop } from "@/lib/careers";
import { layoutTree, onRoute, opensFor } from "@/lib/careerLayout";
import { buildApplyRun, buildAskRun, maskRequest, mergeReading, triage } from "@/lib/agent";
import { impactOf } from "@/lib/impact";
import { compareSchools, fundingGap, planBudget, watchList } from "@/lib/insights";
import { toCsv } from "@/lib/download";
import { canListen, speak } from "@/lib/voice";
import { concernsOf, fillName, templateNote } from "@/lib/guardian";
import { checkLine, historyOf, latestOf, leavingPoints, notJoined, transferLines } from "@/lib/history";
import { shareable, strengthsOf } from "@/lib/strengths";
import { cleanReading, hideName, type ModelReading } from "@/lib/reading";
import { translate } from "@/lib/language";
import { URDU } from "@/data/urdu";
import { firstBrokenBlock, signRecord, verifyRecord } from "@/lib/crypto";
import { earnedPoints, factsFor, matchAll, pointBalance } from "@/lib/eligibility";
import { ageAt, formatNationalId } from "@/lib/format";
import { averageMark, initialState, jobBlock, reducer, triesUsed, type Action, type AppState } from "@/lib/reducer";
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
    expect(earnedPoints(s.students.hamza.ledger)).toBe(695);
    expect(earnedPoints(s.students.ayesha.ledger)).toBe(40174);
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
  it("says hello and steers back to studies", () => {
    const run = buildAskRun({ text: "Assalam o alaikum" }, ctx(initialState(NOW)));
    expect(run.reply).toContain("studies");
    expect(run.replyUr).toContain("پڑھائی");
  });
  it("keeps to education when the model reads another topic", () => {
    const reading: ModelReading = { reasons: [], wants: [], safety: false, language: "English", summary: "Asks about cricket", sensitive: [], topic: "other" };
    const run = buildAskRun({ text: "Who won the cricket match?", reading }, ctx(initialState(NOW)));
    expect(run.reply).toContain("only help with studies");
    expect(run.newCase).toBeUndefined();
  });
  it("still puts danger first, whatever the topic", () => {
    const reading: ModelReading = { reasons: [], wants: [], safety: true, language: "English", summary: "", sensitive: [], topic: "other" };
    expect(buildAskRun({ text: "someone is hurting me", reading }, ctx(initialState(NOW))).safety).toBe(true);
  });
  it("answers in Urdu when the student writes in Urdu script", () => {
    const run = buildAskRun({ text: "مجھے وظیفہ چاہیے" }, ctx(initialState(NOW)));
    expect(run.wroteUrdu).toBe(true);
    expect(run.replyUr).toMatch(/[\u0600-\u06FF]/);
    expect(buildAskRun({ text: "find scholarships" }, ctx(initialState(NOW))).wroteUrdu).toBe(false);
  });
  it("answers in Urdu when the model reads Roman Urdu", () => {
    const reading: ModelReading = { reasons: [], wants: ["scholarships"], safety: false, language: "Roman Urdu", summary: "", sensitive: [], topic: "education" };
    expect(buildAskRun({ text: "mujhe wazifa chahiye", reading }, ctx(initialState(NOW))).wroteUrdu).toBe(true);
  });
  it("gives every answer an Urdu version", () => {
    for (const text of ["I lost my father", "My uncle beats me", "find scholarships", "I want a job", "which subjects for doctor", "quiz me", "hello", "xyz"]) {
      expect(buildAskRun({ text }, ctx(initialState(NOW))).replyUr).toMatch(/[\u0600-\u06FF]/);
    }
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
  it("pays quiz points, and a retake only for improvement, without changing who qualifies", () => {
    const s = play(initialState(NOW), { type: "sign-in", id: "hamza" });
    expect(ids(s)).toEqual(["stem-talent", "district-merit"]);
    const three = play(s, { type: "quiz", subject: "physics9", correct: 3, now: NOW });
    expect(pointBalance(three.students.hamza.ledger)).toBe(695 + quizPoints(3, s.pointRules));
    const five = play(three, { type: "quiz", subject: "physics9", correct: 5, now: NOW + 1 }, { type: "quiz", subject: "physics9", correct: 5, now: NOW + 2 });
    expect(pointBalance(five.students.hamza.ledger)).toBe(695 + quizPoints(5, s.pointRules));
    expect(five.students.hamza.records.filter((r) => r.kind === "quiz")).toHaveLength(1);
    expect(ids(five)).toEqual(ids(s));
  });
  it("spends points on a reward once, without lowering eligibility", () => {
    const s = play(initialState(NOW), { type: "sign-in", id: "hamza" }, { type: "redeem", rewardId: "stationery", now: NOW }, { type: "redeem", rewardId: "stationery", now: NOW });
    expect(pointBalance(s.students.hamza.ledger)).toBe(195);
    expect(s.orders[0]).toMatchObject({ status: "ready", studentId: "hamza" });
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
    expect(s.news.hamza).toContain("passport");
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
    expect((["hamza", "staff-township", "gov-lahore", "org-roshan", "job-chenab"] as const).map((id) => play(s, { type: "sign-in", id }).view)).toEqual(["passport", "overview", "district", "giving", "hiring"]);
    const donor = play(s, { type: "sign-in", id: "org-roshan" });
    expect(play(donor, { type: "case-approve", id: s.cases[0]!.id, now: NOW })).toEqual(donor);
    const officer = play(s, { type: "sign-in", id: "gov-lahore" });
    expect(play(officer, { type: "fund", cohortId: "LHR-09-10", students: 1, now: NOW })).toEqual(officer);
  });
  it("logs every opened record and tells the student", () => {
    const s = play(initialState(NOW), { type: "sign-in", id: "gov-lahore" }, { type: "access", personId: "hamza", reason: "Child safety", now: NOW }, { type: "sign-in", id: "hamza" });
    expect(s.access).toHaveLength(1);
    expect(s.news.hamza).toContain("passport");
  });
});

describe("school", () => {
  const hamza = play(initialState(NOW), { type: "sign-in", id: "hamza" });
  it("shows new marks to the student and rejects impossible ones", () => {
    const staff = play(hamza, { type: "sign-in", id: "staff-township" });
    const s = play(staff, { type: "marks-add", courseId: "phy9", title: "December test", of: 25, now: NOW, marks: [{ personId: "hamza", got: 25 }, { personId: "tw-02", got: 40 }] });
    expect(s.marks.length).toBe(staff.marks.length + 1);
    expect(s.news.hamza).toContain("school");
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
    s = play(s, { type: "sign-in", id: "head-township" }, { type: "complaint-answer", ids: [id], text: "Fixed", now: NOW }, { type: "sign-in", id: "hamza" }, { type: "complaint-reopen", id, now: NOW });
    expect(s.complaints[0]).toMatchObject({ handler: "district", status: "sent" });
    expect(play(s, { type: "sign-in", id: "head-township" }, { type: "complaint-answer", ids: [id], text: "No", now: NOW }).complaints[0]!.status).toBe("sent");
    s = play(s, { type: "sign-in", id: "gov-lahore" }, { type: "complaint-answer", ids: [id], text: "New pump fitted", now: NOW }, { type: "sign-in", id: "hamza" }, { type: "complaint-close", id, now: NOW });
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
  it("hides changes of field until asked, and keeps every field's careers", () => {
    const plain = treeForField("health", false);
    expect(plain.routes.some((r) => r.how === "switch")).toBe(false);
    expect(plain.columns.flat()).not.toContain("bscs");
    for (const f of FIELDS) expect(treeForField(f.id, false).columns.flat()).toEqual(expect.arrayContaining(f.ends));
  });
  it("draws one route from where the student is, through the chosen stop, to a career", () => {
    const tree = treeForField("health", false);
    expect(routeThrough(tree, "mbbs", "sci-bio")).toEqual(["sci-bio", "premed", "mbbs", "doctor"]);
    expect(routeThrough(tree, "premed", "sci-bio")).toEqual(["sci-bio", "premed", expect.any(String), expect.any(String)]);
    // A stop the student can't reach from their own group starts from the tree's first column.
    expect(routeThrough(treeFromStop("premed"), "ai-eng", "sci-bio")).toEqual(["premed", "bscs", "ai-eng"]);
    expect(fieldOfStop("doctor")).toBe("health");
    expect(fieldOfStop("bscs")).toBe("computing");
  });
  it("lays the tree out with no crossing lines, folded except along the route", () => {
    const tree = treeFromStop("sci-bio", false);
    const path = ["sci-bio", "premed", "mbbs", "doctor"];
    const { items, lines } = layoutTree(tree, new Set(opensFor(path)));
    expect(new Set(items.map((i) => i.key)).size).toBe(items.length);
    // Each stop's children sit in a block of rows of their own, so the trunks of two stops never overlap.
    const spans = new Map<string, [number, number]>();
    const row = new Map(items.map((i) => [i.key, i.row]));
    for (const l of lines) { const s = spans.get(l.from) ?? [Infinity, -Infinity]; spans.set(l.from, [Math.min(s[0], row.get(l.to)!), Math.max(s[1], row.get(l.to)!)]); }
    const byColumn = new Map<number, [number, number][]>();
    for (const [key, span] of spans) { const c = items.find((i) => i.key === key)!.column; byColumn.set(c, [...(byColumn.get(c) ?? []), span]); }
    for (const list of byColumn.values()) { list.sort((a, b) => a[0] - b[0]); list.slice(1).forEach((s, i) => expect(s[0]).toBeGreaterThan(list[i]![1])); }
    expect(items.find((i) => i.key === "sci-bio/premed/mbbs/careers")?.careers).toEqual(["doctor"]);
    expect(items.find((i) => i.key === "sci-bio/ics")?.folded).toBeGreaterThan(0);
    expect(onRoute(items.find((i) => i.key === "sci-bio/premed")!, path)).toBe(true);
    expect(onRoute(items.find((i) => i.key === "sci-bio/ics")!, path)).toBe(false);
  });
});

describe("supervised quiz", () => {
  const hamza = play(initialState(NOW), { type: "sign-in", id: "hamza" });
  const finish = (events: WatchEvent[], stopped = false): Action => ({ type: "quiz-finish", subject: "physics9", correct: 4, total: 5, questions: ["a"], events, stopped, now: NOW });
  it("counts a clean attempt at once", () => {
    const s = play(hamza, finish([]));
    expect(s.quizChecks[0]).toMatchObject({ status: "clear", points: 13 });
    expect(triesUsed(s, "hamza", "physics9")).toBe(1);
  });
  it("holds a flagged attempt until a teacher decides", () => {
    const held = play(hamza, finish([1, 2, 3].map((second) => ({ kind: "left", second, weight: 1 }))));
    expect(pointBalance(held.students.hamza.ledger)).toBe(695);
    const id = held.quizChecks[0]!.id;
    const staff = play(held, { type: "sign-in", id: "head-township" });
    expect(pointBalance(play(staff, { type: "check-accept", id, now: NOW }).students.hamza.ledger)).toBe(708);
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

describe("points and rewards", () => {
  const start = initialState(NOW);
  const teacher = play(start, { type: "sign-in", id: "staff-township" });
  const balance = (s: AppState, id: "hamza" | "ayesha" = "hamza") => pointBalance(s.students[id].ledger);
  it("pays one point a day, once, and nothing for a late day", () => {
    const save = (entry: "present" | "late" | "absent"): Action => ({ type: "register", entries: { hamza: entry }, now: NOW });
    expect(balance(play(teacher, save("present"), save("present")))).toBe(696);
    expect(balance(play(teacher, save("present"), save("late")))).toBe(695);
  });
  it("pays tests by marks and ignores low marks and tiny tests", () => {
    const test = (got: number, of = 25): Action => ({ type: "marks-add", courseId: "phy9", title: `T${got}-${of}`, of, marks: [{ personId: "hamza", got }], now: NOW });
    expect([test(17), test(18), test(21), test(23), test(10, 10)].map((a) => balance(play(teacher, a)) - 695)).toEqual([0, 5, 15, 30, 0]);
  });
  it("pays a finished unit once and moves the class to the next one", () => {
    const s = play(teacher, { type: "unit-finish", courseId: "phy9", next: "Energy", attended: ["hamza"], finished: ["hamza"], now: NOW });
    expect(balance(s)).toBe(698);
    expect(s.units.phy9).toEqual({ finished: 1, name: "Energy" });
  });
  it("gives one school place a year", () => {
    const place = (rule: "first" | "second"): Action => ({ type: "award", personId: "hamza", rule, note: "", now: NOW });
    expect(balance(play(teacher, place("first"), place("second")))).toBe(945);
  });
  it("pays a board result by its band, once, and only from an officer", () => {
    const result = (percent: number, level = 9): Action => ({ type: "board-result", personId: "hamza", level, percent, now: NOW });
    const officer = play(start, { type: "sign-in", id: "gov-lahore" });
    expect([69, 70, 89.9, 90, 95].map((n) => balance(play(officer, result(n))) - 695)).toEqual([0, 2500, 10_000, 30_000, 40_000]);
    expect(balance(play(officer, result(96), result(96)))).toBe(40_695);
    expect(balance(play(officer, result(96, 10)))).toBe(695);
    expect(balance(play(teacher, result(96)))).toBe(695);
    expect(balance(play(officer, { type: "band-set", index: 3, band: { from: 93, points: 50_000 } }, result(94)))).toBe(50_695);
    expect(play(officer, { type: "band-set", index: 3, band: { from: 88, points: 50_000 } })).toEqual(officer);
  });
  it("keeps the big rewards within reach of four good board results", () => {
    const price = (id: string) => start.rewards.find((x) => x.id === id)!.cost;
    expect(4 * boardPoints(start.boardBands, 85)).toBeGreaterThanOrEqual(price("bicycle"));
    expect(4 * boardPoints(start.boardBands, 92)).toBeGreaterThanOrEqual(price("laptop"));
    expect(4 * boardPoints(start.boardBands, 96)).toBeGreaterThanOrEqual(price("ebike"));
  });
  it("holds points for an officer and returns them after a refusal", () => {
    let s = play(start, { type: "sign-in", id: "ayesha" }, { type: "redeem", rewardId: "bag", now: NOW });
    const id = s.orders[0]!.id;
    expect([balance(s, "ayesha"), s.orders[0]!.status]).toEqual([38174, "review"]);
    expect(play(s, { type: "order-approve", id, now: NOW }).orders[0]!.status).toBe("review");
    s = play(s, { type: "sign-in", id: "gov-lahore" }, { type: "order-decline", id, reason: "Checked", now: NOW }, { type: "order-decline", id, reason: "Checked", now: NOW });
    expect(balance(s, "ayesha")).toBe(40174);
    expect(earnedPoints(s.students.ayesha.ledger)).toBe(40174);
    s = play(s, { type: "sign-in", id: "ayesha" }, { type: "redeem", rewardId: "bag", now: NOW }, { type: "sign-in", id: "gov-lahore" }, { type: "order-approve", id: `RW-${710 + 3}`, now: NOW });
    expect(s.orders[0]!.status).toBe("approved");
    expect(play(s, { type: "sign-in", id: "staff-township" }, { type: "order-given", id: s.orders[0]!.id, now: NOW }).orders[0]!.status).toBe("approved");
    expect(play(s, { type: "sign-in", id: "staff-samanabad" }, { type: "order-given", id: s.orders[0]!.id, now: NOW }).orders[0]!.status).toBe("given");
  });
  it("lets only an officer change the table", () => {
    const change: Action = { type: "rule-set", rule: "test90", points: 40 };
    expect(play(teacher, change).pointRules.test90).toBe(30);
    expect(play(start, { type: "sign-in", id: "gov-cases" }, change).pointRules.test90).toBe(40);
  });
});

describe("jobs", () => {
  const start = initialState(NOW);
  it("keeps jobs for adults and shares no private details", () => {
    expect(play(start, { type: "sign-in", id: "hamza" }, { type: "job-apply", id: "library-job", now: NOW }).applications).toHaveLength(3);
    const s = play(start, { type: "sign-in", id: "ayesha" }, { type: "job-apply", id: "library-job", now: NOW }, { type: "job-apply", id: "library-job", now: NOW });
    expect(s.applications).toHaveLength(4);
    const shared = JSON.stringify(s.applications[0]);
    for (const secret of [s.students.ayesha.nationalId, "income", "guardian"]) expect(shared).not.toContain(secret);
  });
  it("goes from a new post to a job offer, with an officer in between", () => {
    let s = play(start, { type: "sign-in", id: "job-chenab" }, { type: "job-post", days: 14, now: NOW, job: { title: "Helper", place: "Lahore", pay: 20_000, hours: "10 hours", minClass: 12, summary: "Help" } });
    const id = s.jobs[0]!.id;
    s = play(s, { type: "sign-in", id: "ayesha" }, { type: "job-apply", id, now: NOW });
    expect(s.applications).toHaveLength(3);
    s = play(s, { type: "sign-in", id: "gov-lahore" }, { type: "job-decide", id, open: true }, { type: "sign-in", id: "ayesha" }, { type: "job-apply", id, now: NOW });
    const app = s.applications[0]!.id;
    expect(play(s, { type: "sign-in", id: "job-library" }, { type: "application-set", id: app, status: "hired", note: "", now: NOW }).applications[0]!.status).toBe("sent");
    s = play(s, { type: "sign-in", id: "job-chenab" }, { type: "application-set", id: app, status: "hired", note: "Start Monday", now: NOW });
    expect(s.applications[0]!.status).toBe("hired");
    expect(s.news.ayesha).toContain("pathways");
  });
  it("does not open a job from an employer that is not verified", () => {
    const officer = play(start, { type: "sign-in", id: "gov-lahore" });
    const open: Action = { type: "job-decide", id: "print-job", open: true };
    const status = (s: AppState) => s.jobs.find((j) => j.id === "print-job")!.status;
    expect(status(play(officer, open))).toBe("review");
    expect(status(play(officer, { type: "employer-set", id: "ravi", status: "verified" }, open))).toBe("open");
  });
});

describe("logins and verification", () => {
  it("opens every demo account with its own username and rejects a wrong password", () => {
    for (const a of ACCOUNTS) expect(findLogin(` ${usernameOf(a.name).toUpperCase()} `, DEMO_PASSWORD)).toBe(a.id);
    expect(new Set(ACCOUNTS.map((a) => usernameOf(a.name))).size).toBe(ACCOUNTS.length);
    expect(findLogin("nadia.rehman", "wrong")).toBeUndefined();
  });
  it("adds a certificate to the CV only after the right school verifies it, and pays once", () => {
    const s = play(initialState(NOW), { type: "sign-in", id: "hamza" }, { type: "claim-add", title: "Football winner", issuer: "Sports Board", now: NOW });
    const verify: Action = { type: "claim-verify", id: s.claims[0]!.id, now: NOW };
    expect(play(s, verify, { type: "sign-in", id: "head-samanabad" }, verify).claims[0]!.status).toBe("waiting");
    const done = play(s, { type: "sign-in", id: "head-township" }, verify, verify, { type: "award", personId: "hamza", rule: "certificate", note: "football winner", now: NOW });
    expect(pointBalance(done.students.hamza.ledger)).toBe(745);
    expect(done.students.hamza.records[0]!.title).toBe("Football winner");
    expect(verifyRecord(signRecord(done.students.hamza.records[0]!))).toBe(true);
  });
});

describe("companion", () => {
  it("looks towards the pointer, gently when it is near", () => {
    const from = { x: 500, y: 500 };
    expect(gaze(from, { x: 0, y: 500 })).toEqual({ x: -1, y: 0 });
    expect(gaze(from, { x: 500, y: 900 })).toEqual({ x: 0, y: 1 });
    expect(gaze(from, { x: 626, y: 500 }, 252)).toEqual({ x: 0.5, y: 0 });
    expect(gaze(from, from)).toEqual({ x: 0, y: 0 });
  });
});

describe("complaint urgency", () => {
  const level = (detail: string, kind: "facilities" | "teaching" | "fees" | "records" | "conduct" = "facilities") => assess(kind, detail).urgency;
  it("follows the situation described", () => {
    expect(level("There is a gas leak in the lab")).toBe("emergency");
    expect(level("A boy got a shock from the switch")).toBe("emergency");
    expect(level("Sir beats students with a stick", "conduct")).toBe("emergency");
    expect(level("Bare wires hang near the stairs")).toBe("high");
    expect(level("Two girls fainted in assembly")).toBe("high");
    expect(level("Washroom mein pani nahi hai")).toBe("medium");
    expect(level("They are asking for extra money for the exam", "fees")).toBe("high");
    expect(level("Please paint the notice board")).toBe("low");
  });
  it("is not fooled by a negative", () => {
    expect(level("The wall was painted and nobody was injured")).toBe("low");
    expect(level("The bench is old but it is not on fire")).toBe("low");
  });
});

describe("complaints about one issue", () => {
  const same = (a: string, b: string, kind: "facilities" | "teaching" | "fees" | "conduct" = "facilities") => sameIssue({ schoolId: "township", kind, detail: a }, { schoolId: "township", kind, detail: b });
  it("matches different words for the same thing, in English and Roman Urdu", () => {
    expect(same("Two fans in room 9 have not worked since October", "Room 9 ke pankhe band hain")).toBe(true);
    expect(same("No water in the washroom", "washroom mein pani nahi")).toBe(true);
    expect(same("The chemistry practical was cancelled again", "Chemistry practical cancelled for three weeks", "teaching")).toBe(true);
  });
  it("keeps different places, things and people apart", () => {
    expect(same("The fan in room 9 is broken", "The fan in room 4 is broken")).toBe(false);
    expect(same("The water cooler is broken", "The washroom has no water")).toBe(false);
    expect(same("They ask for a computer fee", "The exam fee was charged twice", "fees")).toBe(false);
    expect(same("Asif Mehmood shouts at us", "Kamran Ali shouts at us", "conduct")).toBe(false);
  });
  const add = (detail: string, now = NOW): Action => ({ type: "complaint-add", kind: "facilities", detail, hideName: true, now });
  const township = (s: AppState) => issuesOf(s.complaints.filter((c) => c.schoolId === "township" && c.handler === "school"));
  it("opens with the three fan reports as one raised issue", () => {
    const [first] = township(initialState(NOW));
    expect(first).toMatchObject({ students: 3, raised: true, urgency: "high" });
  });
  it("raises an issue at the third student, but not when one student repeats it", () => {
    const start = { ...initialState(NOW), complaints: initialState(NOW).complaints.filter((c) => c.id !== "CP-LHR-509" && c.id !== "CP-LHR-510") };
    const student = play(start, { type: "sign-in", id: "hamza" });
    const twice = play(student, add("The fan in room 9 is broken"), add("Fan in room 9 still broken"), add("Room 9 fan please"));
    expect(township(twice)[0]).toMatchObject({ students: 2, raised: false });
    const other = { ...start.complaints[0]!, id: "X-1", detail: "Room 9 fans do not run" };
    const third = play({ ...student, complaints: [other, ...student.complaints] }, add("The fan in room 9 is broken"));
    const issue = township(third)[0]!;
    expect(issue).toMatchObject({ students: 3, raised: true });
    expect(issue.reports.every((c) => c.dueAt <= NOW + 24 * 3_600_000)).toBe(true);
    expect(third.complaints[0]!.events.at(-1)!.actor).toBe("AI triage");
  });
  it("sends one answer to every report, and lets only the right office change the urgency", () => {
    const s = initialState(NOW);
    const ids = township(s)[0]!.reports.map((c) => c.id);
    const change: Action = { type: "complaint-urgency", ids, urgency: "low", now: NOW };
    expect(play(s, { type: "sign-in", id: "head-samanabad" }, change).complaints).toEqual(s.complaints);
    const staff = play(s, { type: "sign-in", id: "head-township" });
    expect(township(play(staff, change)).find((i) => i.students === 3)).toMatchObject({ urgency: "low", raised: false });
    const done = play(staff, { type: "complaint-answer", ids, text: "New fans fitted", now: NOW });
    expect(done.complaints.filter((c) => ids.includes(c.id)).every((c) => c.status === "answered")).toBe(true);
  });
});

describe("language model reading", () => {
  const urdu = "میں نویں جماعت میں ہوں، میرے والد فوت ہو گئے، فیس کی مدد چاہیے";
  const reading: ModelReading = {
    reasons: ["guardian-loss"], wants: ["support"], statedClass: 9, safety: false,
    language: "Urdu", summary: "A class 9 student with a private family hardship needs fee support.", sensitive: ["میرے والد فوت ہو گئے"], topic: "education",
  };
  it("finds and seals a reason that only the model understood", () => {
    expect(triage(urdu).reasons).toEqual([]);
    const run = buildAskRun({ text: urdu, reading, modelTried: true }, ctx(initialState(NOW)));
    expect(run.newCase?.programmeId).toBe("fee-shield");
    expect(JSON.stringify([run.request, run.stages])).not.toContain("والد");
    expect(run.stages[0]!.lines.some((l) => l.text.includes("Language model read it in Urdu"))).toBe(true);
  });
  it("can add caution but never remove what the rules found", () => {
    const merged = mergeReading(triage("My uncle beats me, I lost my father"), { ...reading, reasons: [], safety: false, sensitive: [] });
    expect(merged.safety).toBe(true);
    expect(merged.reasons).toContain("guardian-loss");
  });
  it("says when the model did not answer, and still works", () => {
    const run = buildAskRun({ text: "I lost my father", modelTried: true }, ctx(initialState(NOW)));
    expect(run.newCase?.programmeId).toBe("fee-shield");
    expect(run.stages[0]!.lines.some((l) => l.tone === "warn" && l.text.includes("fixed rules read it alone"))).toBe(true);
  });
  it("keeps only known values from the model", () => {
    const clean = cleanReading({ reasons: ["guardian-loss", "pay me"], wants: ["job", "hack"], statedClass: 99, safety: "yes", language: "Roman Urdu", summary: "ok", sensitive: ["ab", "abbu guzar gaye"] });
    expect(clean).toEqual({ reasons: ["guardian-loss"], wants: ["job"], statedClass: undefined, safety: false, language: "Roman Urdu", summary: "ok", sensitive: ["abbu guzar gaye"], topic: "education" });
    expect(cleanReading("nonsense")).toBeUndefined();
  });
  it("hides the student's name before anything is sent", () => {
    expect(hideName("Hamza Tariq here, hamza needs help", "Hamza Tariq")).toBe("[name hidden] [name hidden] here, [name hidden] needs help");
  });
});

describe("impact measures", () => {
  it("counts decisions, deadlines and forms filled", () => {
    const s = initialState(NOW);
    const impact = impactOf(s.cases, s.complaints);
    expect(impact.formsFilled).toBe(s.cases.length);
    const decided = s.cases.map((c, i) => (i === 0 ? { ...c, status: "approved" as const, events: [...c.events, { at: c.createdAt + 6 * 3_600_000, text: "Approved", actor: "Officer" }] } : c));
    const after = impactOf(decided, s.complaints);
    expect(after.decided).toBe(1);
    expect(after.decisionHours).toBeCloseTo(6, 5);
  });
});

describe("who may do what", () => {
  const hamza = (s: AppState) => pointBalance(s.students.hamza.ledger);
  it("lets only the student spend points, take quizzes or speak in the student's name", () => {
    const s = initialState(NOW);
    for (const id of ["staff-township", "gov-lahore", "org-roshan", "job-chenab"] as const) {
      const t = play(s, { type: "sign-in", id },
        { type: "redeem", rewardId: "gift", now: NOW },
        { type: "quiz", subject: "physics9", correct: 5, now: NOW },
        { type: "complaint-add", kind: "facilities", detail: "The fans in room 4 are broken", hideName: false, now: NOW },
        { type: "review", ratings: { teaching: 1, safety: 1, cleanliness: 1, facilities: 1 }, comment: "", teachers: {}, now: NOW });
      expect([hamza(t), t.complaints.length, t.reviews.length, t.orders.length]).toEqual([hamza(s), s.complaints.length, s.reviews.length, s.orders.length]);
    }
    const own = play(s, { type: "sign-in", id: "hamza" }, { type: "redeem", rewardId: "gift", now: NOW });
    expect(hamza(own)).toBe(hamza(s) - 200);
  });
  it("closes a refused employer's jobs", () => {
    const s = play(initialState(NOW), { type: "sign-in", id: "gov-lahore" }, { type: "employer-set", id: "chenab", status: "refused" });
    expect(s.jobs.filter((j) => j.employerId === "chenab").every((j) => j.status === "closed")).toBe(true);
    expect(s.jobs.find((j) => j.id === "library-job")!.status).toBe("open");
  });
  it("lets only the student's own school accept a held quiz", () => {
    let s = play(initialState(NOW), { type: "sign-in", id: "hamza" }, { type: "quiz-finish", subject: "physics9", correct: 4, total: 5, questions: [], events: [], stopped: true, now: NOW });
    const id = s.quizChecks[0]!.id;
    const other = play(s, { type: "sign-in", id: "head-samanabad" }, { type: "check-accept", id, now: NOW });
    expect(other.quizChecks[0]!.status).toBe("held");
    s = play(s, { type: "sign-in", id: "head-township" }, { type: "check-accept", id, now: NOW });
    expect(s.quizChecks[0]!.status).toBe("accepted");
  });
  it("records a withdrawal once", () => {
    let s = play({ ...initialState(NOW), studentId: "ayesha" }, { type: "sign-in", id: "ayesha" }, { type: "job-apply", id: "library-job", now: NOW });
    const id = s.applications[0]!.id;
    s = play(s, { type: "application-withdraw", id, now: NOW }, { type: "application-withdraw", id, now: NOW });
    expect(s.applications[0]!.events.filter((e) => e.text === "Withdrawn")).toHaveLength(1);
  });
});

describe("strengths profile", () => {
  const s = initialState(NOW);
  const level = (id: "hamza" | "ayesha", area: string) => strengthsOf(s.students[id], s.marks).find((x) => x.area === area)!.level;
  it("reads each area from records, with the proof first", () => {
    expect([level("hamza", "science"), level("hamza", "digital"), level("hamza", "service")]).toEqual([3, 2, 0]);
    expect([level("ayesha", "language"), level("ayesha", "service"), level("ayesha", "digital")]).toEqual([3, 2, 0]);
    expect(strengthsOf(s.students.hamza, s.marks)[0]!.proof[0]).toBe("District Science Fair, second place");
  });
  it("never lets points decide a scholarship or a job", () => {
    const rich = { ...s.students.hamza, ledger: [{ id: "X", label: "Test", detail: "", kind: "grade" as const, points: 1_000_000, at: NOW }, ...s.students.hamza.ledger] };
    const eligible = (st: typeof rich) => matchAll(factsFor(st, NOW, [], s.marks)).filter((m) => m.eligible).map((m) => m.programme.id);
    expect(eligible(rich)).toEqual(eligible(s.students.hamza));
    for (const p of PROGRAMMES) expect(p.rules.some((r) => (r.field as string) === "points")).toBe(false);
  });
  it("asks for a strength the job names, and shows the near miss", () => {
    const urdu = { ...s.jobs.find((j) => j.id === "tester-job")!, strength: "digital" as const };
    expect(jobBlock(s.students.ayesha, urdu, NOW, s.marks)).toBe("Needs Digital skills: Strong");
    const near = matchAll(factsFor(s.students.ayesha, NOW, [], s.marks)).find((m) => m.programme.id === "stem-talent")!;
    expect(near.results.find((r) => !r.pass)).toMatchObject({ label: "Science and Maths", needed: "Standout or more", actual: "Strong" });
  });
  it("shows employers only Strong areas", () => {
    const shared = shareable(s.students.ayesha, s.marks);
    expect(shared).toContain("Languages and speaking: Standout");
    expect(shared.some((x) => x.startsWith("Digital skills"))).toBe(false);
    const applied = play({ ...s, studentId: "ayesha" }, { type: "sign-in", id: "ayesha" }, { type: "job-apply", id: "tester-job", now: NOW });
    expect(applied.applications[0]!.strengths).toEqual(shared);
  });
});

describe("Urdu", () => {
  it("translates, fills gaps, and falls back to English", () => {
    expect(translate("ur", "Profile")).toBe("پروفائل");
    expect(translate("ur", "What do you need, {name}?", { name: "Hamza" })).toBe("Hamza، آپ کو کیا چاہیے؟");
    expect(translate("ur", "Something with no Urdu yet")).toBe("Something with no Urdu yet");
    expect(translate("en", "Passport")).toBe("Passport");
  });
  it("covers the student app's buttons, quiz room, rewards and programmes, with no blank entry", () => {
    for (const en of ["Send complaint", "Start quiz", "Use my points", "Young Scientist Award", "Log out", "Apply with my CV"]) expect(URDU[en]).toBeTruthy();
    for (const ur of Object.values(URDU)) expect(ur.trim().length).toBeGreaterThan(0);
  });
  it("keeps every gap in the Urdu text", () => {
    for (const [en, ur] of Object.entries(URDU)) expect(ur.match(/\{\w+\}/g) ?? []).toEqual(en.match(/\{\w+\}/g) ?? []);
  });
});

describe("student settings", () => {
  it("lets only the student change their own settings, and keeps a phone number masked", () => {
    const start = initialState(NOW);
    expect(play(start, { type: "sign-in", id: "gov-lahore" }, { type: "prefs", patch: { shareStrengths: false } }).prefs.hamza.shareStrengths).toBe(true);
    let s = play(start, { type: "sign-in", id: "hamza" }, { type: "prefs", patch: { phone: "12345" } });
    expect(s.prefs.hamza.phone).toBe("");
    s = play(s, { type: "prefs", patch: { phone: "0300 1234567" } });
    expect(s.prefs.hamza.phone).toBe("03•• ••••567");
    expect(JSON.stringify(s.prefs)).not.toContain("1234567");
    expect(play(s, { type: "view", view: "settings" }).view).toBe("settings");
    // Every role has its own Settings, with language and log out.
    for (const id of ["gov-lahore", "staff-township", "org-roshan", "job-chenab"] as const) expect(play(start, { type: "sign-in", id }, { type: "view", view: "settings" }).view).toBe("settings");
  });

  it("keeps strengths from employers when the student turns sharing off", () => {
    const s = play(initialState(NOW), { type: "sign-in", id: "ayesha" }, { type: "prefs", patch: { shareStrengths: false } }, { type: "job-apply", id: "library-job", now: NOW });
    const mine = s.applications.find((a) => a.studentId === "ayesha")!;
    expect(mine.strengths).toEqual([]);
    expect(mine.strengthsHidden).toBe(true);
  });

  it("opens the new screens for their own role only", () => {
    const start = initialState(NOW);
    expect(play(start, { type: "sign-in", id: "staff-township" }, { type: "view", view: "watch" }).view).toBe("watch");
    expect(play(start, { type: "sign-in", id: "gov-lahore" }, { type: "view", view: "insights" }).view).toBe("insights");
    expect(play(start, { type: "sign-in", id: "org-roshan" }, { type: "view", view: "impact" }).view).toBe("impact");
    expect(play(start, { type: "sign-in", id: "hamza" }, { type: "view", view: "insights" }).view).not.toBe("insights");
  });
});

describe("insights for schools, the district and donors", () => {
  it("puts a struggling or absent student first on the watch list", () => {
    const s = initialState(NOW);
    const list = watchList("township", s.marks, { ...s.register, "tw-05": "absent" });
    expect(list[0]!.score).toBeGreaterThan(0);
    expect(list.find((w) => w.id === "tw-05")!.reasons).toContain("Absent today");
    expect(list.at(-1)!.score).toBe(0);
  });

  it("never plans past the budget and helps the least funded group first", () => {
    const { cohorts } = initialState(NOW);
    const plan = planBudget(cohorts, 500000);
    expect(plan.spent).toBeLessThanOrEqual(500000);
    expect(plan.spent + plan.left).toBe(500000);
    expect(plan.rows[0]!.id).toBe("LHR-RTS");
    expect(planBudget(cohorts, 1000).rows).toHaveLength(0);
  });

  it("funds a plan only through the donor's own presses", () => {
    let s = play(initialState(NOW), { type: "sign-in", id: "org-roshan" });
    const before = s.funding.length;
    for (const r of planBudget(s.cohorts, 200000).rows) s = play(s, { type: "fund", cohortId: r.id, students: r.students, now: NOW });
    expect(s.funding.length).toBeGreaterThan(before);
    expect(firstBrokenBlock(s.funding)).toBe(-1);
  });

  it("writes reports a spreadsheet can't run", () => {
    expect(toCsv([["=HYPERLINK(1)", "a\"b", 5]])).toBe('\uFEFF"\'=HYPERLINK(1)","a""b","5"');
  });

  it("compares every school", () => {
    const s = initialState(NOW);
    expect(compareSchools(s, NOW)).toHaveLength(2);
    expect(fundingGap(s.cohorts).students).toBe(s.cohorts.reduce((n, c) => n + c.students - c.funded, 0));
  });
});

describe("school history", () => {
  it("signs every line, and a changed result fails the check", () => {
    const lines = historyOf("hamza");
    expect(lines.every(checkLine)).toBe(true);
    expect(checkLine({ ...lines[0]!, result: "Passed, 99%" })).toBe(false);
    expect(lines.filter((l) => l.kind.startsWith("transfer")).map((l) => l.kind)).toEqual(["transfer-out", "transfer-in"]);
  });

  it("shows a missing year without a result, and keeps its reason private", () => {
    const gap = historyOf("ayesha").find((l) => l.kind === "gap")!;
    expect(gap.result).toBe("No record for this year");
    expect(gap.privateReason).toBeTruthy();
  });

  it("sends employers the latest class and school only", () => {
    expect(latestOf("hamza")).toMatchObject({ classLabel: "Class 9", school: "Govt. Boys High School, Township" });
    const s = play(initialState(NOW), { type: "sign-in", id: "ayesha" }, { type: "job-apply", id: "library-job", now: NOW });
    const sent = JSON.stringify(s.applications.find((a) => a.studentId === "ayesha"));
    expect(sent).toContain("FSc Part II, Govt. Graduate College for Women, Samanabad");
    expect(sent).not.toContain("Primary");
    expect(sent).not.toContain("father was ill");
  });

  it("finds where most students leave school", () => {
    expect(leavingPoints().slice(0, 3).map((l) => l.from)).toEqual([5, 10, 8]);
  });
});

describe("notes and alerts to guardians", () => {
  it("lets only the student's own school send an approved note, with no gap left", () => {
    const start = initialState(NOW);
    const ok = play(start, { type: "sign-in", id: "staff-township" }, { type: "guardian-note", personId: "hamza", text: "Hamza was not at school today.", now: NOW });
    expect(ok.outbox[0]).toMatchObject({ kind: "note", studentId: "hamza", by: "Naveed Akhtar" });
    expect(ok.outbox[0]!.to).toContain("0301");
    expect(play(start, { type: "sign-in", id: "staff-samanabad" }, { type: "guardian-note", personId: "hamza", text: "Hi", now: NOW }).outbox).toHaveLength(0);
    expect(play(start, { type: "sign-in", id: "staff-township" }, { type: "guardian-note", personId: "hamza", text: "{name} was late", now: NOW }).outbox).toHaveLength(0);
    expect(play(start, { type: "sign-in", id: "gov-lahore" }, { type: "guardian-note", personId: "hamza", text: "Hello", now: NOW }).outbox).toHaveLength(0);
  });

  it("drafts a fixed note from concerns, with no mark or number in it", () => {
    const w = watchList("township", initialState(NOW).marks, { "tw-06": "absent" }).find((x) => x.id === "tw-06")!;
    const { concerns } = concernsOf(w);
    expect(concerns).toContain("absent");
    const note = templateNote("en", concerns, undefined, "Naveed Akhtar");
    expect(note).toContain("{name}");
    expect(note).not.toMatch(/\d/);
    expect(fillName(templateNote("ur", concerns), "Saad")).toContain("Saad");
  });

  it("texts the family when a decision is made, without the private reason", () => {
    let s = play(initialState(NOW), { type: "sign-in", id: "hamza" });
    s = play(s, { type: "run", run: buildAskRun({ text: "I lost my father, need fee help" }, ctx(s)) }, { type: "run-close" }, { type: "sign-in", id: "gov-lahore" });
    const mine = s.cases.find((c) => c.studentId === "hamza" && c.status === "review")!;
    s = play(s, { type: "case-approve", id: mine.id, now: NOW });
    const alert = s.outbox.find((m) => m.kind === "alert")!;
    expect(alert.text).toContain(mine.ticket);
    expect(alert.text.toLowerCase()).not.toContain("father");
    expect(alert.to).toContain("Sadia Tariq");
  });

  it("sends an employer's decision to the student's own number when they gave one", () => {
    let s = play(initialState(NOW), { type: "sign-in", id: "ayesha" }, { type: "prefs", patch: { phone: "03211234567" } }, { type: "job-apply", id: "library-job", now: NOW });
    const app = s.applications.find((a) => a.studentId === "ayesha")!;
    s = play(s, { type: "sign-in", id: "job-library" }, { type: "application-set", id: app.id, status: "shortlisted", note: "", now: NOW });
    expect(s.outbox[0]!.to).toContain("567");
    expect(s.outbox[0]!.text).toContain("shortlisted");
  });
});

describe("voice", () => {
  it("stays quiet where the browser has no speech features", () => {
    expect(canListen()).toBe(false);
    expect(speak("Hello", "en")).toBe(false);
  });
});

describe("moving between schools", () => {
  it("signs leaving and joining, and shows a child who has not arrived", () => {
    let s = play(initialState(NOW), { type: "sign-in", id: "head-township" }, { type: "transfer-out", personId: "hamza", to: "Govt. Graduate College for Women, Samanabad", now: NOW });
    const t = s.transfers[0]!;
    expect(transferLines(t).every(checkLine)).toBe(true);
    expect(notJoined(s.transfers)).toHaveLength(1);
    expect(historyOf("hamza", s.transfers).at(-1)!.kind).toBe("transfer-out");
    // Only the school named can sign the student in.
    expect(play(s, { type: "transfer-in", id: t.id, now: NOW }).transfers[0]!.joinedAt).toBeUndefined();
    s = play(s, { type: "sign-in", id: "head-samanabad" }, { type: "transfer-in", id: t.id, now: NOW + 1000 });
    expect(notJoined(s.transfers)).toHaveLength(0);
    expect(transferLines(s.transfers[0]!).map((l) => l.kind)).toEqual(["transfer-out", "transfer-in"]);
    expect(transferLines(s.transfers[0]!).every(checkLine)).toBe(true);
  });

  it("refuses a second open move, a move to the same school, and a move by another role", () => {
    const start = play(initialState(NOW), { type: "sign-in", id: "head-township" });
    const once = play(start, { type: "transfer-out", personId: "tw-03", to: "Govt. High School No. 1, Kasur", now: NOW });
    expect(play(once, { type: "transfer-out", personId: "tw-03", to: "Govt. Boys High School, Model Town", now: NOW }).transfers).toHaveLength(1);
    expect(play(start, { type: "transfer-out", personId: "tw-03", to: "Govt. Boys High School, Township", now: NOW }).transfers).toHaveLength(0);
    expect(play(initialState(NOW), { type: "sign-in", id: "gov-lahore" }, { type: "transfer-out", personId: "tw-03", to: "Govt. High School No. 1, Kasur", now: NOW }).transfers).toHaveLength(0);
  });

  it("fails the check when a signed move is changed", () => {
    const s = play(initialState(NOW), { type: "sign-in", id: "head-township" }, { type: "transfer-out", personId: "tw-03", to: "Govt. High School No. 1, Kasur", now: NOW });
    expect(transferLines({ ...s.transfers[0]!, to: "Somewhere else" }).every(checkLine)).toBe(false);
  });
});

describe("Urdu for every role", () => {
  it("covers the staff screens' navigation and main labels, with no blank entry", () => {
    for (const k of ["Overview", "Needs help", "Insights", "Impact", "Applicants", "Log out", "Lahore district", "Plan a budget", "Post a job"]) expect(translate("ur", k)).not.toBe(k);
    expect(Object.values(URDU).every((v) => v.trim().length > 0)).toBe(true);
  });
});

describe("principal", () => {
  it("has its own login and screens, and starts with two open subjects", async () => {
    const { findLogin, DEMO_PASSWORD } = await import("@/data/logins");
    const { viewsFor, PRINCIPAL_VIEWS } = await import("@/lib/reducer");
    const { defaultAssignments, SECTIONS } = await import("@/data/principal");
    expect(findLogin("rashid.mahmood", DEMO_PASSWORD)).toBe("head-township");
    expect(findLogin("saima.noreen", DEMO_PASSWORD)).toBe("head-samanabad");
    expect(viewsFor("head-township")).toEqual(PRINCIPAL_VIEWS);
    expect(viewsFor("staff-township")).not.toContain("teachers");
    for (const school of ["township", "samanabad"] as const) {
      const slots = SECTIONS[school].flatMap((s) => s.subjects.map((sub) => `${s.id}:${sub}`));
      expect(slots.filter((k) => !defaultAssignments(school)[k])).toHaveLength(2);
    }
  });
});

describe("school roles", () => {
  it("lets only the principal verify and answer, and only the teacher take the register", async () => {
    const { initialState: init, reducer: r } = await import("@/lib/reducer");
    const s0 = init(NOW);
    const teacher = r(s0, { type: "sign-in", id: "staff-township" });
    const head = r(s0, { type: "sign-in", id: "head-township" });
    const reg = { type: "register" as const, entries: { hamza: "absent" as const }, now: NOW };
    expect(r(teacher, reg).register.hamza).toBe("absent");
    expect(r(head, reg).register).toEqual(head.register);
  });
});

describe("lectures", () => {
  it("turns only a YouTube link into a video", async () => {
    const { youTubeId } = await import("@/lib/lectures");
    expect(youTubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10")).toBe("dQw4w9WgXcQ");
    expect(youTubeId("https://evil.example/watch?v=dQw4w9WgXcQ")).toBeUndefined();
  });
});

describe("guardian portal", () => {
  it("follows the parent's own child and cannot act for them", async () => {
    const { initialState: init, reducer: r } = await import("@/lib/reducer");
    const s = r(init(NOW), { type: "sign-in", id: "parent-ayesha" });
    expect(s.studentId).toBe("ayesha");
    expect(s.view).toBe("child");
    const tried = r(s, { type: "homework", id: s.homework[0]!.id });
    expect(tried.homeworkDone).toEqual(s.homeworkDone);
  });
});

describe("parent alerts and report", () => {
  it("flags a falling subject and builds a report with Urdu", async () => {
    const { initialState: init } = await import("@/lib/reducer");
    const { alertsFor, testTrend } = await import("@/lib/family");
    const { weeklyReport } = await import("@/lib/weeklyReport");
    const s = init(NOW);
    expect(alertsFor(s, "hamza", NOW).some((a) => a.text.startsWith("English went down"))).toBe(true);
    expect(testTrend(s, "hamza").map((t) => t.title)).toEqual(["September test", "October test", "November test"]);
    const html = weeklyReport({ ...s, notices: [{ id: "n", schoolId: "township", title: "<b>x</b>", body: "y", at: NOW }] }, "hamza", NOW, []);
    expect(html).toContain("ہفتہ وار رپورٹ");
    expect(html).not.toContain("<b>x</b>");
  });
});

describe("leave requests", () => {
  it("can be approved only after a confirming call and a checked report", async () => {
    const { canApprove } = await import("@/lib/family");
    const base = { id: "l", studentId: "hamza" as const, school: "township" as const, from: "Sadia Tariq", reason: "Fever", first: "2026-12-26", last: "2026-12-27", at: NOW };
    const file = { name: "note.png", type: "image/png", size: 10, data: "data:image/png;base64,AA" };
    expect(canApprove({ ...base, files: [] })).toBe(false);
    expect(canApprove({ ...base, files: [], call: { confirmed: true, note: "", at: NOW, by: "T" } })).toBe(true);
    expect(canApprove({ ...base, files: [file], call: { confirmed: true, note: "", at: NOW, by: "T" } })).toBe(false);
    expect(canApprove({ ...base, files: [file], report: { ok: true, at: NOW, by: "T" }, call: { confirmed: true, note: "", at: NOW, by: "T" } })).toBe(true);
    expect(canApprove({ ...base, files: [file], report: { ok: true, at: NOW, by: "T" }, call: { confirmed: false, note: "", at: NOW, by: "T" } })).toBe(false);
  });
});

describe("lecture quick check", () => {
  it("counts right answers and keeps the best score", async () => {
    const { lectures, lectureScores, scoreLecture } = await import("@/lib/lectures");
    const l = lectures.read().find((x) => x.questions)!;
    expect(scoreLecture(l, "hamza", [1, 0, 0])).toBe(2);
    expect(scoreLecture(l, "hamza", [0, 0, 0])).toBe(1);
    expect(lectureScores.read()[l.id]!.hamza!.got).toBe(2);
  });
});

describe("offer letter", () => {
  it("names the job and escapes the applicant's name", async () => {
    const { offerLetter } = await import("@/lib/offerLetter");
    const { initialState: init } = await import("@/lib/reducer");
    const s = init(NOW);
    const html = offerLetter("Chenab Softworks", "Maryam Iqbal", s.jobs[0]!, { ...s.applications[0]!, name: "<i>Ali</i>" }, NOW);
    expect(html).toContain(s.jobs[0]!.title.replace(/&/g, "&amp;"));
    expect(html).not.toContain("<i>Ali</i>");
  });
});

describe("device stores", () => {
  it("list every key they use, so a reset clears them all", async () => {
    const fs = await import("node:fs");
    const src = fs.readdirSync("src/lib").filter((f) => f.endsWith(".ts")).map((f) => fs.readFileSync(`src/lib/${f}`, "utf8")).join("\n");
    const used = [...src.matchAll(/= localStore\b[^\n]*?\("(eduease-[\w-]+)"/g)].map((m) => m[1]);
    const listed = fs.readFileSync("src/lib/localStore.ts", "utf8");
    expect(used.length).toBeGreaterThan(3);
    for (const k of used) expect(listed).toContain(`"${k}"`);
  });
});
