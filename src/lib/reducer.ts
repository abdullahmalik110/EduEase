import { accountById, COMPLAINT_KINDS, SCHOOLS, seedClaims, seedComplaints, type ComplaintSeed, seedHomework, seedMarks, seedNotices, seedReviews, seedTeacherRatings, seedToday } from "@/data/schools";
import { QUESTIONS_PER_QUIZ, QUIZZES, quizPoints } from "@/data/quizzes";
import { MIN_JOB_AGE, seedApplications, seedEmployers, seedJobs } from "@/data/jobs";
import { BOARD_CLASSES, boardPoints, defaultBands, defaultRules, MIN_TEST_TOTAL, OFFICER_FROM, POINT_RULES, seedOrders, seedRewards, TEACHER_AWARDS, testRule } from "@/data/rewards";
import { seedCases, seedCohorts, seedFunding, seedSchoolTasks, seedStudents } from "@/data/mockData";
import { maskRequest, runDone } from "./agent";
import { appendBlock } from "./crypto";
import { assess, dueAfter, issueOf, URGENCY } from "./complaints";
import { MAX_FILES } from "./evidence";
import { pointBalance } from "./eligibility";
import { DESTINATIONS } from "@/data/history";
import { latestOf, signTransfer } from "./history";
import { LEVELS, levelsOf, shareable, STRENGTHS, STRONG } from "./strengths";
import { isOpen, personName } from "./summary";
import { ageAt, DAY, formatNumber, HOUR, maskName } from "./format";
import type {
  GuardianView,
  AccountId, AgentRun, ApplicationStatus, BoardBand, CaseEvent, Cohort, Complaint, ComplaintKind, Course, Employer, EmployerId, EmployerView, Evidence, FundingBlock, FoundationView, GovernmentView, Homework, Job, JobApplication, Mark, Notice, PointEntry, PointRuleId, PointRules, ProofClaim, Portal, Presence,
  QuizCheck, RecordAccess, Reward, RewardOrder, SchoolAspect, SchoolId, SchoolReview, SchoolTask, GuardianMessage, Transfer, StaffView, Student, StudentId, StudentPrefs, StudentView, SubjectId, SupportCase,
  TeacherRating, Urgency, ViewId, WatchEvent,
} from "./types";
import { WARNING_LIMIT, warnings } from "./watch";

export interface Toast {
  id: string;
  title: string;
  detail?: string;
}

export const STUDENT_VIEWS: StudentView[] = ["passport", "pathways", "school", "rewards", "companion", "programmes", "support", "settings"];
export const STAFF_VIEWS: StaffView[] = ["overview", "watch", "classes", "issues", "settings"];
/** A principal sees the whole school and its teachers, and answers complaints and reviews. */
export const PRINCIPAL_VIEWS: StaffView[] = ["principal", "teachers", "concerns", "checks", "feedback", "settings"];
export const isPrincipal = (id: AccountId) => id.startsWith("head-");
export const GOVERNMENT_VIEWS: GovernmentView[] = ["district", "risk", "insights", "complaints", "students", "requests", "rewards-desk", "schools", "jobs-desk", "funding", "settings"];
export const FOUNDATION_VIEWS: FoundationView[] = ["giving", "impact", "groups", "ledger", "settings"];
export const EMPLOYER_VIEWS: EmployerView[] = ["hiring", "applicants", "posts", "settings"];

export const isStudent = (id: AccountId): id is StudentId => id === "hamza" || id === "ayesha";
export const GUARDIAN_VIEWS: GuardianView[] = ["child", "messages", "leave", "settings"];
const VIEWS_BY_PORTAL: Record<Portal, ViewId[]> = { student: STUDENT_VIEWS, guardian: GUARDIAN_VIEWS, school: STAFF_VIEWS, government: GOVERNMENT_VIEWS, foundation: FOUNDATION_VIEWS, employer: EMPLOYER_VIEWS };
/** Each account can open only its own views. */
export const viewsFor = (id: AccountId): ViewId[] => (isPrincipal(id) ? PRINCIPAL_VIEWS : VIEWS_BY_PORTAL[accountById(id).portal]);

/** Decisions that belong to one portal. Anyone else who tries is ignored. */
const ONLY: Partial<Record<Action["type"], Portal>> = {
  "case-approve": "government", "case-visit": "government", "case-reveal": "government", task: "government", access: "government",
  fund: "foundation", "marks-add": "school", register: "school", "notice-add": "school", "homework-add": "school", "check-accept": "school", "check-retake": "school", "unit-finish": "school", "claim-verify": "school", "claim-refuse": "school", award: "school", "order-given": "school",
  "case-decline": "government", "order-approve": "government", "order-decline": "government", "rule-set": "government", "board-result": "government", "band-set": "government", "reward-set": "government", "employer-set": "government", "job-decide": "government",
  "job-post": "employer", "job-close": "employer", "application-set": "employer",
  // A student's own actions. Without these, a signed-in officer or school could spend a student's points or speak in their name.
  redeem: "student", quiz: "student", "quiz-finish": "student", "job-apply": "student", "application-withdraw": "student", "claim-add": "student",
  "complaint-add": "student", "complaint-close": "student", "complaint-reopen": "student", review: "student", "case-withdraw": "student",
  recovery: "student", homework: "student", prefs: "student", "guardian-note": "school", "transfer-out": "school", "transfer-in": "school",
};

/** School decisions only the principal takes: what the school has verified, and how it answers complaints. */
const PRINCIPAL_ONLY = new Set<Action["type"]>(["claim-verify", "claim-refuse", "check-accept", "check-retake", "transfer-out", "transfer-in"]);
/** Class work that belongs to the teacher who takes the class. */
const TEACHER_ONLY = new Set<Action["type"]>(["marks-add", "register", "homework-add", "unit-finish"]);

/** Shared by all six roles. Saved in the browser, so an approval in one tab shows in another. */
export interface World {
  /** When this copy of the demo began. All its dates are relative to that moment. */
  seededAt: number;
  students: Record<StudentId, Student>;
  cases: SupportCase[];
  tasks: SchoolTask[];
  cohorts: Cohort[];
  funding: FundingBlock[];
  /** Best number of correct answers, by student and subject. */
  quizBest: Record<StudentId, Partial<Record<SubjectId, number>>>;
  recovery: Record<StudentId, boolean>;
  prefs: Record<StudentId, StudentPrefs>;
  /** Text messages to guardians, newest first. Simulated: kept here, never sent. */
  outbox: GuardianMessage[];
  /** Moves between schools signed in this demo. */
  transfers: Transfer[];
  /** Programmes already shown in the popup, so each appears once. */
  announced: Record<StudentId, string[]>;
  /** Views that changed while the student was not looking. They get a red dot. */
  news: Record<StudentId, StudentView[]>;
  marks: Mark[];
  /** Today's register, by person. */
  register: Record<string, Presence>;
  /** Units finished in each course since the demo began, with the name of the unit taught now. */
  units: Record<string, { finished: number; name: string }>;
  homework: Homework[];
  homeworkDone: string[];
  notices: Notice[];
  reviews: SchoolReview[];
  teacherRatings: TeacherRating[];
  complaints: Complaint[];
  quizChecks: QuizCheck[];
  claims: ProofClaim[];
  /** Newest first. */
  access: RecordAccess[];
  pointRules: PointRules;
  boardBands: BoardBand[];
  rewards: Reward[];
  orders: RewardOrder[];
  employers: Record<EmployerId, Employer>;
  jobs: Job[];
  applications: JobApplication[];
}

/** Belongs to one tab: who is signed in and what is on screen. */
export interface Session {
  /** Null when signed out. */
  account: AccountId | null;
  view: ViewId;
  studentId: StudentId;
  popup: string[];
  run: AgentRun | null;
  sheets: number;
  toasts: Toast[];
}

export interface AppState extends World, Session {}

export function worldOf(state: AppState): World {
  const { account: _a, view: _v, studentId: _s, popup: _p, run: _r, sheets: _h, toasts: _t, ...world } = state;
  return world;
}
export const sessionOf = ({ account, view, studentId }: AppState) => ({ account, view, studentId });

export type Action =
  | { type: "sync"; world: World }
  | { type: "reset"; now: number }
  | { type: "view"; view: ViewId }
  | { type: "sign-in"; id: AccountId }
  | { type: "sign-out" }
  | { type: "case-decline"; id: string; reason: string; now: number }
  | { type: "unit-finish"; courseId: string; next: string; attended: string[]; finished: string[]; now: number }
  | { type: "claim-add"; title: string; issuer: string; now: number }
  | { type: "claim-verify"; id: string; now: number }
  | { type: "claim-refuse"; id: string; reason: string }
  | { type: "award"; personId: string; rule: (typeof TEACHER_AWARDS)[number]; note: string; now: number }
  | { type: "board-result"; personId: string; level: number; percent: number; now: number }
  | { type: "band-set"; index: number; band: BoardBand }
  | { type: "order-approve"; id: string; now: number }
  | { type: "order-decline"; id: string; reason: string; now: number }
  | { type: "order-given"; id: string; now: number }
  | { type: "rule-set"; rule: PointRuleId; points: number }
  | { type: "reward-set"; id: string; change: Partial<Pick<Reward, "cost" | "stock" | "open">> }
  | { type: "employer-set"; id: EmployerId; status: Employer["status"] }
  | { type: "job-post"; job: Pick<Job, "title" | "place" | "pay" | "hours" | "minClass" | "strength" | "summary">; days: number; now: number }
  | { type: "job-decide"; id: string; open: boolean }
  | { type: "job-close"; id: string }
  | { type: "job-apply"; id: string; now: number }
  | { type: "application-withdraw"; id: string; now: number }
  | { type: "application-set"; id: string; status: Exclude<ApplicationStatus, "sent" | "withdrawn">; note: string; now: number }
  | { type: "homework"; id: string }
  | { type: "marks-add"; courseId: string; title: string; of: number; marks: { personId: string; got: number }[]; now: number }
  | { type: "register"; entries: Record<string, Presence>; now: number }
  | { type: "notice-add"; title: string; body: string; now: number }
  | { type: "homework-add"; courseId: string; title: string; days: number; now: number }
  | { type: "review"; ratings: Record<SchoolAspect, number>; comment: string; teachers: Record<string, { clear: number; respectful: number }>; now: number }
  | { type: "complaint-add"; kind: ComplaintKind; detail: string; hideName: boolean; evidence?: Evidence[]; now: number }
  | { type: "complaint-urgency"; ids: string[]; urgency: Urgency; now: number }
  | { type: "complaint-start"; ids: string[]; now: number }
  | { type: "complaint-answer"; ids: string[]; text: string; now: number }
  | { type: "complaint-close"; id: string; now: number }
  | { type: "complaint-reopen"; id: string; now: number }
  | { type: "quiz-finish"; subject: SubjectId; correct: number; total: number; questions: string[]; events: WatchEvent[]; stopped: boolean; now: number }
  | { type: "check-accept"; id: string; now: number }
  | { type: "check-retake"; id: string }
  | { type: "recovery" }
  | { type: "prefs"; patch: Partial<StudentPrefs> }
  | { type: "guardian-note"; personId: string; text: string; now: number }
  | { type: "transfer-out"; personId: string; to: string; now: number }
  | { type: "transfer-in"; id: string; now: number }
  | { type: "redeem"; rewardId: string; now: number }
  | { type: "quiz"; subject: SubjectId; correct: number; now: number }
  | { type: "run"; run: AgentRun }
  | { type: "run-step" }
  | { type: "run-skip" }
  | { type: "run-close" }
  | { type: "popup"; ids: string[] }
  | { type: "popup-close" }
  | { type: "case-approve"; id: string; now: number }
  | { type: "case-visit"; id: string; now: number }
  | { type: "case-reveal"; id: string; now: number }
  | { type: "case-withdraw"; id: string; now: number }
  | { type: "task"; id: string; status: SchoolTask["status"]; now: number }
  | { type: "fund"; cohortId: string; students: number; now: number }
  | { type: "access"; personId: string; reason: string; now: number }
  | { type: "sheet"; delta: 1 | -1 }
  | { type: "toast-close"; id: string };

/** A complaint with the urgency that its own words call for. */
const rated = (c: ComplaintSeed): Complaint => {
  const { urgency, why } = assess(c.kind, c.detail);
  return { ...c, urgency, urgencyWhy: why, urgencyBy: "ai", evidence: [] };
};

export const NOTE_MAX = 500;
const OUTBOX_MAX = 60;

/** A short alert to the guardian, or to the student's own number if they gave one. It never says why a request was made. */
function alertFor(state: AppState, studentId: StudentId | undefined, text: string, at: number): AppState {
  if (!studentId) return state;
  const s = state.students[studentId];
  const own = state.prefs[studentId].phone;
  const message: GuardianMessage = {
    id: `GM-${state.outbox.length + 1}`, studentId, personId: studentId, name: s.name.split(" ")[0]!,
    to: own ? `${s.name.split(" ")[0]}, ${own}` : `${s.guardian.name}, ${s.guardian.phoneMasked}`,
    text: `EduEase: ${text} Open EduEase for details.`, at, by: "EduEase", kind: "alert",
  };
  return { ...state, outbox: [message, ...state.outbox].slice(0, OUTBOX_MAX) };
}

/** Decisions that reach a family by text, worked out by comparing the state before and after. */
function withAlerts(before: AppState, after: AppState, action: Action): AppState {
  if (after === before) return after;
  const now = "now" in action && typeof action.now === "number" ? action.now : Date.now();
  let next = after;
  const first = (id?: StudentId) => (id ? before.students[id].name.split(" ")[0] : "");
  if (action.type === "case-approve" || action.type === "case-decline" || action.type === "case-visit" || action.type === "fund") {
    for (const c of after.cases) {
      const was = before.cases.find((x) => x.id === c.id);
      if (!c.studentId || !was || was.status === c.status) continue;
      const said = { approved: "was approved", declined: "was not approved; the reason is in the app", visit: "needs a short home visit from an officer", funded: "is funded for one term" }[c.status as "approved" | "declined" | "visit" | "funded"];
      if (said) next = alertFor(next, c.studentId, `${first(c.studentId)}'s request ${c.ticket} ${said}.`, now);
    }
  }
  if (action.type === "order-approve" || action.type === "order-decline") {
    const o = after.orders.find((x) => x.id === action.id);
    if (o?.studentId && o.status !== before.orders.find((x) => x.id === o.id)?.status) next = alertFor(next, o.studentId, `${first(o.studentId)}'s reward "${o.title}" was ${o.status === "declined" ? "not approved, and the points were returned" : "approved"}.`, now);
  }
  if (action.type === "application-set") {
    const a = after.applications.find((x) => x.id === action.id);
    const said = { shortlisted: "was shortlisted", interview: "is invited to an interview", hired: "was offered the job", declined: "was not chosen this time" }[action.status];
    if (a?.studentId && a.status !== before.applications.find((x) => x.id === a.id)?.status) next = alertFor(next, a.studentId, `${first(a.studentId)} ${said} for a job they applied to.`, now);
  }
  return next;
}

export const defaultPrefs = (): StudentPrefs => ({ shareStrengths: true, popups: true, phone: "" });

export function initialState(now: number): AppState {
  const cohorts = seedCohorts();
  return {
    account: null, view: "passport", studentId: "hamza", popup: [], run: null, sheets: 0, toasts: [],
    seededAt: now, students: seedStudents(now),
    cases: seedCases(now), tasks: seedSchoolTasks(now), cohorts, funding: seedFunding(now, cohorts),
    quizBest: { hamza: {}, ayesha: {} }, recovery: { hamza: true, ayesha: true }, prefs: { hamza: defaultPrefs(), ayesha: defaultPrefs() }, outbox: [], transfers: [], announced: { hamza: [], ayesha: [] }, news: { hamza: [], ayesha: [] },
    marks: seedMarks(now), register: seedToday(), units: {}, homework: seedHomework(now), homeworkDone: ["hw-1"], notices: seedNotices(now),
    reviews: seedReviews(now), teacherRatings: seedTeacherRatings(), complaints: seedComplaints(now).map(rated), quizChecks: [], claims: seedClaims(now), access: [],
    pointRules: defaultRules(), boardBands: defaultBands(), rewards: seedRewards(), orders: seedOrders(now),
    employers: seedEmployers(), jobs: seedJobs(now), applications: seedApplications(now),
  };
}

const toast = (state: AppState, id: string, title: string, detail?: string): AppState => ({
  ...state, toasts: [...state.toasts.filter((t) => t.id !== id), { id, title, detail }].slice(-2),
});

const withStudent = (state: AppState, change: Partial<Student>, id = state.studentId): AppState => ({
  ...state,
  students: { ...state.students, [id]: { ...state.students[id], ...change } },
});

/** Puts a red dot on a view of one student's app. Seed people without an account are skipped. */
function ping(state: AppState, id: string | undefined, view: StudentView): AppState {
  if (id !== "hamza" && id !== "ayesha") return state;
  if (state.news[id].includes(view)) return state;
  return { ...state, news: { ...state.news, [id]: [...state.news[id], view] } };
}
const pingSchool = (state: AppState, schoolId: SchoolId) =>
  Object.values(state.students).filter((s) => s.schoolId === schoolId).reduce((next, s) => ping(next, s.id, "school"), state);

/** Adds one line to a student's points. Each id is paid once, and a person without a passport has no points yet. */
function pay(state: AppState, personId: string, entry: PointEntry): AppState {
  if (personId !== "hamza" && personId !== "ayesha") return state;
  const { ledger } = state.students[personId];
  if (entry.points === 0 || ledger.some((e) => e.id === entry.id)) return state;
  return ping(withStudent(state, { ledger: [entry, ...ledger] }, personId), personId, "rewards");
}

const isoDay = (at: number) => new Date(at).toISOString().slice(0, 10);

/** An award given by hand. The id makes sure the same award is never given twice. */
function give(state: AppState, personId: string, rule: PointRuleId, id: string, detail: string, kind: PointEntry["kind"], now: number): AppState {
  const name = personName(personId);
  if (state.students[personId as StudentId]?.ledger.some((e) => e.id === id)) return toast(state, "award", "Already given", `${name} has this award.`);
  const points = state.pointRules[rule];
  return toast(pay(state, personId, { id, label: POINT_RULES[rule].label, detail, kind, points, at: now }), "award", `${formatNumber(points)} points given`, name);
}

export const needsOfficer = (reward: Pick<Reward, "cost">) => reward.cost >= OFFICER_FROM;

const withOrder = (state: AppState, id: string, change: Partial<RewardOrder>, event: CaseEvent): AppState => ({
  ...state, orders: state.orders.map((o) => (o.id === id ? { ...o, ...change, events: [...o.events, event] } : o)),
});

const withCase = (state: AppState, id: string, change: (c: SupportCase) => SupportCase): AppState => ({
  ...state, cases: state.cases.map((c) => (c.id === id ? change(c) : c)),
});

/** The donor cohort an approved hardship case joins. */
export function cohortFor(c: SupportCase, students: Record<StudentId, Student>) {
  if (c.programmeId === "return-to-school") return "LHR-RTS";
  if (c.studentId) return students[c.studentId].cohortId;
  const level = Number(c.classLabel.replace(/\D/g, ""));
  return level >= 11 ? "LHR-11-12" : level >= 9 ? "LHR-09-10" : "KSR-01-08";
}

function commitRun(state: AppState): AppState {
  const { run } = state;
  if (!run || run.committed || !runDone(run)) return state;
  const next = { ...state, run: { ...run, committed: true } };
  return run.newCase ? { ...next, cases: [run.newCase, ...state.cases] } : next;
}

const news = (state: AppState, c: SupportCase): AppState => ping(state, c.studentId, "passport");

const portalOf = (state: AppState): Portal | undefined => (state.account ? accountById(state.account).portal : undefined);
const mySchool = (state: AppState) => accountById(state.account ?? state.studentId).schoolId ?? state.students[state.studentId].schoolId;
const event = (at: number, actor: string, text: string): CaseEvent => ({ at, actor, text });
const holds = (state: AppState, c: Complaint) => (c.handler === "district" ? portalOf(state) === "government" : portalOf(state) === "school" && !!state.account && isPrincipal(state.account) && mySchool(state) === c.schoolId);
/** After a school could not solve it. */
const DISTRICT_HOURS = 48;
const office = (c: Complaint) => (c.handler === "district" ? "District officer" : "School");

function changeComplaint(
  state: AppState, id: string, change: (c: Complaint) => Complaint, note: (c: Complaint) => CaseEvent, allowed: (c: Complaint) => boolean,
): AppState {
  const found = state.complaints.find((c) => c.id === id);
  if (!found || !allowed(found)) return state;
  const next = { ...change(found), events: [...found.events, note(found)] };
  return ping({ ...state, complaints: state.complaints.map((c) => (c.id === id ? next : c)) }, found.studentId, "school");
}

/** When a new report is the one that lifts an issue, every report in it gets the shorter deadline and a line in its history. */
function raiseIssue(next: AppState, before: AppState, added: Complaint, now: number): AppState {
  const issue = issueOf(next.complaints, added);
  if (!issue?.raised) return next;
  const old = issue.reports.filter((c) => c.id !== added.id);
  const already = old.some((c) => issueOf(before.complaints, c)?.raised);
  const dueAt = Math.min(issue.dueAt, dueAfter(issue.urgency, now));
  const ids = new Set(issue.reports.map((c) => c.id));
  const line = event(now, "AI triage", `${issue.students} students report this. Moved up to ${URGENCY[issue.urgency].label}`);
  return {
    ...next,
    complaints: next.complaints.map((c) => (!ids.has(c.id) ? c : { ...c, dueAt, events: already && c.id !== added.id ? c.events : [...c.events, line] })),
  };
}

/** Supervised tries used so far. A retake given by a teacher does not count. */
export const triesUsed = (state: AppState, studentId: StudentId, subject: SubjectId) =>
  state.quizChecks.filter((c) => c.studentId === studentId && c.subject === subject && c.status !== "retake").length;

/** Percent average of a person's marks, in one course or in all. */
export function averageMark(marks: Mark[], personId: string, courseId?: string) {
  const mine = marks.filter((m) => m.personId === personId && (!courseId || m.courseId === courseId));
  return mine.length ? Math.round(mine.reduce((sum, m) => sum + (m.got / m.of) * 100, 0) / mine.length) : undefined;
}

/** Average of every student in the class, in one course or in all. */
export function classAverage(marks: Mark[], roster: { id: string }[], courseId?: string) {
  const each = roster.map((p) => averageMark(marks, p.id, courseId)).filter((n) => n !== undefined);
  return each.length ? Math.round(each.reduce((a, b) => a + b, 0) / each.length) : undefined;
}

/** The unit being taught now, and how many are done. */
export function unitOf(state: Pick<World, "units">, course: Course) {
  const moved = state.units[course.id];
  return { name: moved?.name ?? course.unit, done: course.unitsDone + (moved?.finished ?? 0) };
}

/** Why a student can't take a reward now, or nothing when they can. Points are checked last. */
export function rewardBlock(state: World, student: Student, reward: Reward, now: number): string | undefined {
  const mine = state.orders.filter((o) => o.studentId === student.id && o.rewardId === reward.id && o.status !== "declined");
  const month = (at: number) => new Date(at).toISOString().slice(0, 7);
  if (!reward.open) return "Paused for now";
  if (reward.stock < 1) return "Out of stock";
  if (reward.limit === "once" && mine.length > 0) return "You already have this one";
  if (reward.limit === "month" && mine.some((o) => month(o.at) === month(now))) return "Once a month";
  if (reward.minAge && ageAt(student.dateOfBirth, now) < reward.minAge) return `Opens at age ${reward.minAge}`;
  if (reward.minClass && student.classLevel < reward.minClass) return `Opens in class ${reward.minClass}`;
  if (reward.minAverage && (averageMark(state.marks, student.id) ?? 0) < reward.minAverage) return `Needs a ${reward.minAverage}% average`;
  const missing = reward.cost - pointBalance(student.ledger);
  return missing > 0 ? `${formatNumber(missing)} points to go` : undefined;
}

/** Why a student can't apply for a job, or nothing when they can. Points never decide it; a strength the job names can. */
export function jobBlock(student: Student, job: Job, now: number, marks: Mark[] = []): string | undefined {
  if (job.status !== "open" || job.closesAt < now) return "Closed";
  if (ageAt(student.dateOfBirth, now) < MIN_JOB_AGE) return `Opens at age ${MIN_JOB_AGE}`;
  if (student.classLevel < job.minClass) return `Needs class ${job.minClass}`;
  if (job.strength && levelsOf(student, marks)[job.strength] < STRONG) return `Needs ${STRENGTHS[job.strength].label}: ${LEVELS[STRONG]}`;
  return undefined;
}

export const schoolOf = (state: AppState) => SCHOOLS[mySchool(state)];

/** Pays a quiz score to the student in `state.studentId`. A retake pays only for the improvement. */
function scoreQuiz(state: AppState, subject: SubjectId, correct: number, now: number): AppState {
  const student = state.students[state.studentId];
  const quiz = QUIZZES[subject];
  const best = state.quizBest[student.id][subject];
  // A retake pays only for the improvement, so points cannot be farmed.
  const gained = quizPoints(correct, state.pointRules) - (best === undefined ? 0 : quizPoints(best, state.pointRules));
  if (best !== undefined && gained <= 0) return state;
  const percent = Math.round((correct / QUESTIONS_PER_QUIZ) * 100);
  const recordId = `${student.id}-${quiz.id}`;
  const next = withStudent(state, {
    ledger: gained > 0
      ? [{ id: `Q-${now}`, label: `${quiz.subject} diagnostic quiz`, detail: `${correct} of ${QUESTIONS_PER_QUIZ} correct`, kind: "quiz", points: gained, at: now }, ...student.ledger]
      : student.ledger,
    records: [
      { id: recordId, subject: student.name, kind: "quiz", title: `${quiz.subject} diagnostic quiz`, issuer: "EduEase Learning", result: `${correct} of ${QUESTIONS_PER_QUIZ} correct`, percent, issuedAt: now },
      ...student.records.filter((r) => r.id !== recordId),
    ],
  });
  return { ...next, quizBest: { ...state.quizBest, [student.id]: { ...state.quizBest[student.id], [subject]: correct } } };
}

export function reducer(state: AppState, action: Action): AppState {
  return withAlerts(state, decide(state, action), action);
}

function decide(state: AppState, action: Action): AppState {
  const owner = ONLY[action.type];
  if (owner && portalOf(state) !== owner) return state;
  // Within a school, verifying certificates and quizzes is the principal's. Teachers keep their own classes.
  if (PRINCIPAL_ONLY.has(action.type) && !(state.account && isPrincipal(state.account))) return state;
  if (TEACHER_ONLY.has(action.type) && state.account && isPrincipal(state.account)) return state;
  const student = state.students[state.studentId];
  switch (action.type) {
    case "sync":
      return { ...state, ...action.world };
    case "reset":
      return toast({ ...initialState(action.now), account: state.account, studentId: state.studentId, view: state.view }, "reset", "Demo reset", "Everything is back to the start.");
    case "view":
      if (!state.account || !viewsFor(state.account).includes(action.view)) return state;
      return {
        ...state, view: action.view,
        // Leaving a view also clears its dot, because the student has just seen it.
        news: isStudent(state.account) ? { ...state.news, [state.account]: state.news[state.account].filter((v) => v !== action.view && v !== state.view) } : state.news,
      };
    case "sign-in":
      return {
        ...state, account: action.id, studentId: isStudent(action.id) ? action.id : accountById(action.id).childId ?? state.studentId,
        view: viewsFor(action.id)[0]!, run: null, popup: [], toasts: [],
      };
    case "sign-out":
      return { ...commitRun(reducer(state, { type: "run-skip" })), account: null, run: null, popup: [], toasts: [], sheets: 0 };
    case "recovery": {
      const on = !state.recovery[state.studentId];
      return toast(
        { ...state, recovery: { ...state.recovery, [state.studentId]: on } }, "recovery",
        on ? "Guardian recovery is on" : "Guardian recovery is off",
        on ? `${student.guardian.name} can help restore this profile.` : "Only a visit to a facilitation centre can restore it now.",
      );
    }
    case "prefs": {
      const p = action.patch;
      const phone = p.phone === undefined ? undefined : p.phone.replace(/[\s-]/g, "");
      // Only a Pakistani mobile number is kept, and only its last three digits are shown again.
      if (phone !== undefined && phone !== "" && !/^03\d{9}$/.test(phone)) return state;
      const next: StudentPrefs = {
        ...state.prefs[state.studentId],
        ...(p.shareStrengths === undefined ? {} : { shareStrengths: p.shareStrengths }),
        ...(p.popups === undefined ? {} : { popups: p.popups }),
        ...(phone === undefined ? {} : { phone: phone && `03•• ••••${phone.slice(-3)}`, phoneOwner: phone ? p.phoneOwner : undefined, phoneCheckedAt: phone ? p.phoneCheckedAt : undefined }),
        ...(p.wishCourses === undefined ? {} : { wishCourses: [...new Set(p.wishCourses.map((c) => c.trim().slice(0, 60)).filter(Boolean))].slice(0, 12) }),
      };
      return toast({ ...state, prefs: { ...state.prefs, [state.studentId]: next } }, "prefs", "Settings saved", "Only you can change these.");
    }
    case "guardian-note": {
      const school = schoolOf(state);
      const person = school.roster.find((p) => p.id === action.personId);
      const text = action.text.trim();
      // Only the student's own school, only a finished note: no leftover {name} gap and nothing too long for a text.
      if (!person || !text || text.length > NOTE_MAX || text.includes("{name}")) return state;
      const studentId = isStudent(person.id as AccountId) ? (person.id as StudentId) : undefined;
      const to = studentId ? `${state.students[studentId].guardian.name}, ${state.students[studentId].guardian.phoneMasked}` : "Guardian's number on the school roll";
      const message: GuardianMessage = { id: `GM-${state.outbox.length + 1}`, studentId, personId: person.id, name: person.name.split(" ")[0]!, to, text, at: action.now, by: accountById(state.account!).name, kind: "note" };
      const next = { ...state, outbox: [message, ...state.outbox].slice(0, OUTBOX_MAX) };
      return toast(studentId ? ping(next, studentId, "settings") : next, `note-${message.id}`, "Note sent to the guardian", "Simulated text message. Nothing leaves this demo.");
    }
    case "transfer-out": {
      const school = schoolOf(state);
      const person = school.roster.find((p) => p.id === action.personId);
      const to = DESTINATIONS.find((d) => d.name === action.to && d.schoolId !== school.id);
      // One open move per student, from their own school only.
      if (!person || !to || state.transfers.some((t) => t.personId === person.id && !t.joinedAt)) return state;
      const base = { id: `TR-${state.transfers.length + 1}`, personId: person.id, name: person.name, from: school.id, to: to.name, toId: to.schoolId, toDistrict: to.district, classLabel: school.className, leftAt: action.now };
      const transfer: Transfer = { ...base, ...signTransfer(base) };
      return toast({ ...state, transfers: [transfer, ...state.transfers] }, `tr-${transfer.id}`, "Leaving certificate signed", `${person.name} shows as waiting to join ${to.name}.`);
    }
    case "transfer-in": {
      const school = schoolOf(state);
      const found = state.transfers.find((t) => t.id === action.id);
      if (!found || found.joinedAt || found.toId !== school.id) return state;
      const base = { ...found, joinedAt: action.now };
      const { out: _out, in: _in, ...plain } = base;
      const signed: Transfer = { ...base, ...signTransfer(plain, true) };
      return toast({ ...state, transfers: state.transfers.map((t) => (t.id === found.id ? signed : t)) }, `tr-in-${found.id}`, "Joining signed", `${found.name} is now on record at ${school.name}.`);
    }
    case "redeem": {
      const reward = state.rewards.find((x) => x.id === action.rewardId);
      if (!reward || rewardBlock(state, student, reward, action.now)) return state;
      const officer = needsOfficer(reward);
      const id = `RW-${710 + state.orders.length}`;
      const next = withStudent(state, {
        ledger: [{ id: `R-${id}`, label: reward.title, detail: officer ? "Points held for a reward" : "Points spent on a reward", kind: "redeem", points: -reward.cost, at: action.now }, ...student.ledger],
      });
      const order: RewardOrder = {
        id, rewardId: reward.id, title: reward.title, cost: reward.cost, studentId: student.id, maskedName: maskName(student.name), classLabel: student.classLabel.split(",")[0]!,
        average: averageMark(state.marks, student.id) ?? 0, status: officer ? "review" : "ready", at: action.now, dueAt: action.now + 72 * HOUR,
        events: [event(action.now, "Student", officer ? "Asked for this reward. Points held" : "Points spent. Ready at the school office")],
      };
      return toast({
        ...next, orders: [order, ...state.orders], rewards: state.rewards.map((x) => (x.id === reward.id ? { ...x, stock: x.stock - 1 } : x)),
      }, "redeem", officer ? `${reward.title} requested` : `${reward.title} is yours`, officer ? "An officer decides within 72 hours. If the answer is no, your points come back." : `Show code ${id} at your school office.`);
    }
    case "order-approve": {
      const order = state.orders.find((o) => o.id === action.id);
      if (order?.status !== "review") return state;
      const paid = state.rewards.find((x) => x.id === order.rewardId)?.tier === "fees";
      return toast(ping(withOrder(state, order.id, { status: paid ? "given" : "approved" }, event(action.now, "Government officer", paid ? "Approved. Paid to the school" : "Approved. Ready at the school office soon")), order.studentId, "rewards"), `ok-${order.id}`, `${order.title} approved`, "The student has been told.");
    }
    case "order-decline": {
      const order = state.orders.find((o) => o.id === action.id);
      if (order?.status !== "review") return state;
      let next = withOrder(state, order.id, { status: "declined" }, event(action.now, "Government officer", `Not approved: ${action.reason}. All points returned`));
      next = { ...next, rewards: next.rewards.map((x) => (x.id === order.rewardId ? { ...x, stock: x.stock + 1 } : x)) };
      if (order.studentId) next = pay(next, order.studentId, { id: `F-${order.id}`, label: `${order.title} not approved`, detail: "Points returned", kind: "refund", points: order.cost, at: action.now });
      return toast(next, `no-${order.id}`, "Request declined", `${formatNumber(order.cost)} points went back to the student.`);
    }
    case "order-given": {
      const order = state.orders.find((o) => o.id === action.id);
      if ((order?.status !== "ready" && order?.status !== "approved") || !order.studentId || state.students[order.studentId].schoolId !== schoolOf(state).id) return state;
      return toast(ping(withOrder(state, order.id, { status: "given" }, event(action.now, "School office", "Handed over")), order.studentId, "rewards"), `given-${order.id}`, `${order.title} handed over`);
    }
    case "rule-set":
      if (!(action.points >= 0 && action.points <= 1_000_000)) return state;
      return { ...state, pointRules: { ...state.pointRules, [action.rule]: Math.round(action.points) } };
    case "reward-set":
      if ((action.change.cost ?? 1) < 1 || (action.change.stock ?? 0) < 0) return state;
      return { ...state, rewards: state.rewards.map((x) => (x.id === action.id ? { ...x, ...action.change } : x)) };
    case "unit-finish": {
      const school = schoolOf(state);
      const course = school.courses.find((c) => c.id === action.courseId);
      if (!course) return state;
      const unit = unitOf(state, course);
      if (unit.done >= course.unitsTotal) return state;
      let next: AppState = { ...state, units: { ...state.units, [course.id]: { finished: (state.units[course.id]?.finished ?? 0) + 1, name: action.next.trim() || "Next unit" } } };
      const line = (personId: string, rule: "unitClasses" | "unitDone", label: string) => pay(next, personId, {
        id: `U-${course.id}-${unit.done + 1}-${rule}`, label, detail: `${course.subject}, ${unit.name}`, kind: "unit", points: state.pointRules[rule], at: action.now,
      });
      for (const id of action.attended) next = line(id, "unitClasses", "Every class attended");
      for (const id of action.finished) next = line(id, "unitDone", "Unit finished");
      return toast(pingSchool(next, school.id), "unit", `${course.subject} unit ${unit.done + 1} finished`, "Points are on each student's profile.");
    }
    case "claim-add": {
      if (state.claims.some((c) => c.personId === student.id && c.status !== "refused" && c.title.toLowerCase() === action.title.toLowerCase())) return toast(state, "claim", "Already sent", "Your school has this certificate.");
      const claim: ProofClaim = { id: `PC-${action.now}`, personId: student.id, title: action.title, issuer: action.issuer, at: action.now, status: "waiting" };
      return toast({ ...state, claims: [claim, ...state.claims] }, "claim", "Sent to your school", "Take the original paper to the school office.");
    }
    case "claim-verify":
    case "claim-refuse": {
      const claim = state.claims.find((c) => c.id === action.id);
      if (claim?.status !== "waiting" || !schoolOf(state).roster.some((p) => p.id === claim.personId)) return state;
      const refused = action.type === "claim-refuse";
      let next: AppState = { ...state, claims: state.claims.map((c) => (c.id === claim.id ? { ...c, status: refused ? "refused" : "verified", reason: refused ? action.reason : undefined } : c)) };
      const owner = state.students[claim.personId as StudentId];
      if (!refused && owner) {
        next = withStudent(next, { records: [{ id: claim.id, subject: owner.name, kind: "certificate", title: claim.title, issuer: claim.issuer, result: "Original checked by the school", issuedAt: action.now }, ...owner.records] }, owner.id);
        // The same id as an award given by hand, so one certificate is never paid twice.
        next = pay(next, owner.id, { id: `A-certificate-${claim.title.toLowerCase()}`, label: claim.title, detail: "Certificate verified by your school", kind: "certificate", points: state.pointRules.certificate, at: action.now });
      }
      return toast(ping(next, claim.personId, "passport"), "claim", refused ? "Certificate not verified" : "Certificate verified", personName(claim.personId));
    }
    case "award": {
      const by = schoolOf(state).roster;
      const kind = action.rule === "certificate" ? "certificate" : action.rule === "month" ? "attendance" : "grade";
      // One place a year, first or second.
      const id = action.rule === "certificate" ? `A-certificate-${action.note.trim().toLowerCase()}` : action.rule === "month" ? `A-month-${isoDay(action.now).slice(0, 7)}` : `A-place-${isoDay(action.now).slice(0, 4)}`;
      return by.some((p) => p.id === action.personId) ? give(state, action.personId, action.rule, id, action.note.trim() || "Given by the class teacher", kind, action.now) : state;
    }
    case "board-result": {
      const passport = state.students[action.personId as StudentId];
      if (!passport || !BOARD_CLASSES.some((c) => c === action.level) || action.level > passport.classLevel || !(action.percent >= 0 && action.percent <= 100)) return state;
      const id = `B-${action.level}`;
      if (passport.ledger.some((e) => e.id === id)) return toast(state, "board", "Already recorded", `The class ${action.level} board result was added before.`);
      const points = boardPoints(state.boardBands, action.percent);
      if (points === 0) return toast(state, "board", "No points for this result", `Board points start at ${state.boardBands[0]!.from}%.`);
      return toast(pay(state, passport.id, { id, label: `Class ${action.level} board result`, detail: `${action.percent}%, confirmed by an officer`, kind: "grade", points, at: action.now }), "board", `${formatNumber(points)} points given`, passport.name);
    }
    case "band-set": {
      const { index, band } = action;
      const below = state.boardBands[index - 1]?.from ?? 0;
      const above = state.boardBands[index + 1]?.from ?? 101;
      // Bands must stay in order, or a higher mark could earn less.
      if (!(band.from > below && band.from < above && band.points >= 0 && band.points <= 1_000_000)) return state;
      return { ...state, boardBands: state.boardBands.map((b, i) => (i === index ? band : b)) };
    }
    case "employer-set": {
      const refused = action.status === "refused";
      // A refused employer's jobs close at once, so students stop seeing them.
      const jobs = refused ? state.jobs.map((j) => (j.employerId === action.id && j.status !== "closed" ? { ...j, status: "closed" as const } : j)) : state.jobs;
      return toast({ ...state, jobs, employers: { ...state.employers, [action.id]: { ...state.employers[action.id], status: action.status } } }, "employer", refused ? "Employer refused" : "Employer verified", refused ? `${state.employers[action.id].name}. Its jobs are closed.` : state.employers[action.id].name);
    }
    case "job-post": {
      const employerId = accountById(state.account!).employerId!;
      if (state.employers[employerId].status !== "verified") return state;
      const job: Job = { ...action.job, id: `job-${action.now}`, employerId, status: "review", at: action.now, closesAt: action.now + action.days * DAY };
      return toast({ ...state, jobs: [job, ...state.jobs] }, "job", "Sent for approval", "Students see it once an officer approves.");
    }
    case "job-decide": {
      const job = state.jobs.find((j) => j.id === action.id);
      if (!job || job.status === "closed" || (action.open && state.employers[job.employerId].status !== "verified")) return state;
      return toast({ ...state, jobs: state.jobs.map((j) => (j.id === job.id ? { ...j, status: action.open ? "open" : "refused" } : j)) }, "job", action.open ? "Job is live" : "Job taken down", job.title);
    }
    case "job-close": {
      const job = state.jobs.find((j) => j.id === action.id);
      if (job?.employerId !== accountById(state.account!).employerId) return state;
      return toast({ ...state, jobs: state.jobs.map((j) => (j.id === action.id ? { ...j, status: "closed" } : j)) }, "job", "Job closed", "Students can't apply any more.");
    }
    case "job-apply": {
      const job = state.jobs.find((j) => j.id === action.id);
      if (!job || jobBlock(student, job, action.now, state.marks) || state.applications.some((a) => a.jobId === job.id && a.studentId === student.id && a.status !== "withdrawn")) return state;
      const application: JobApplication = {
        id: `JA-${310 + state.applications.length}`, jobId: job.id, studentId: student.id, name: student.name, classLabel: student.classLabel,
        average: averageMark(state.marks, student.id) ?? 0,
        strengths: state.prefs[student.id].shareStrengths ? shareable(student, state.marks) : [], strengthsHidden: !state.prefs[student.id].shareStrengths,
        latestSchool: `${latestOf(student.id)?.classLabel ?? student.classLabel}, ${latestOf(student.id)?.school ?? student.school}`,
        records: student.records.filter((x) => x.kind !== "attendance").map((x) => (x.percent === undefined ? x.title : `${x.title}, ${x.percent}%`)),
        status: "sent", at: action.now, events: [event(action.now, "Student", "Applied with the Verified CV")],
      };
      return toast({ ...state, popup: [], applications: [application, ...state.applications] }, "apply", "Application sent", `${state.employers[job.employerId].name} sees your name and Verified CV, not your ID or family details.`);
    }
    case "application-withdraw":
      return toast({ ...state, applications: state.applications.map((a) => (a.id === action.id && a.studentId === student.id && a.status !== "hired" && a.status !== "withdrawn" ? { ...a, status: "withdrawn", events: [...a.events, event(action.now, "Student", "Withdrawn")] } : a)) }, "apply", "Application withdrawn");
    case "application-set": {
      const found = state.applications.find((a) => a.id === action.id);
      const job = state.jobs.find((j) => j.id === found?.jobId);
      if (!found || job?.employerId !== accountById(state.account!).employerId || ["withdrawn", "declined", "hired"].includes(found.status)) return state;
      const said = { shortlisted: "Shortlisted", interview: "Invited to an interview", hired: "Offered the job", declined: "Not chosen this time" }[action.status];
      const next: AppState = { ...state, applications: state.applications.map((a) => (a.id === found.id ? { ...a, status: action.status, events: [...a.events, event(action.now, accountById(state.account!).org!, action.note.trim() ? `${said}. ${action.note.trim()}` : said)] } : a)) };
      return toast(ping(next, found.studentId, "pathways"), "application", said, `${found.name} has been told.`);
    }
    case "quiz":
      return scoreQuiz(state, action.subject, action.correct, action.now);
    case "run":
      return { ...state, run: action.run, popup: [] };
    case "run-step":
      return state.run && !runDone(state.run) ? commitRun({ ...state, run: { ...state.run, cursor: state.run.cursor + 1 } }) : state;
    case "run-skip":
      return state.run ? commitRun({ ...state, run: { ...state.run, cursor: Number.MAX_SAFE_INTEGER } }) : state;
    case "run-close":
      return { ...reducer(state, { type: "run-skip" }), run: null };
    case "popup":
      return {
        ...state, popup: action.ids,
        announced: { ...state.announced, [student.id]: [...new Set([...state.announced[student.id], ...action.ids])] },
      };
    case "popup-close":
      return { ...state, popup: [] };
    case "case-approve": {
      const found = state.cases.find((c) => c.id === action.id);
      if (!found || (found.status !== "review" && found.status !== "visit")) return state;
      const hardship = found.kind === "hardship";
      let next = withCase(state, found.id, (c) => ({
        ...c, status: "approved",
        events: [...c.events, { at: action.now, actor: "Government reviewer", text: hardship ? "Approved. Now visible to foundations as part of a masked group" : "Approved. Award letter added to the profile" }],
      }));
      if (hardship) {
        const cohortId = cohortFor(found, state.students);
        next = { ...next, cohorts: next.cohorts.map((k) => (k.id === cohortId ? { ...k, students: k.students + 1 } : k)) };
      }
      return news(toast(next, `ok-${found.id}`, `${found.ticket} approved`, found.studentId ? `${state.students[found.studentId].name.split(" ")[0]}'s profile is updated.` : hardship ? "The student joins a masked donor group." : "The student has been told."), found);
    }
    case "case-visit": {
      const found = state.cases.find((c) => c.id === action.id);
      if (found?.status !== "review") return state;
      const next = withCase(state, found.id, (c) => ({
        ...c, status: "visit", dueAt: action.now + 72 * HOUR,
        events: [...c.events, { at: action.now, actor: "Government reviewer", text: "Field visit requested. An officer will come within 72 hours" }],
      }));
      return news(toast(next, `visit-${found.id}`, `Field visit requested for ${found.ticket}`, "The timer now runs for 72 hours."), found);
    }
    case "case-decline": {
      const found = state.cases.find((c) => c.id === action.id);
      if (!found || (found.status !== "review" && found.status !== "visit")) return state;
      return news(toast(withCase(state, found.id, (c) => ({
        ...c, status: "declined", events: [...c.events, { at: action.now, actor: "Government reviewer", text: `Not approved: ${action.reason}` }],
      })), `no-${found.id}`, `${found.ticket} declined`, "The student sees the reason and can ask again."), found);
    }
    case "case-reveal":
      return withCase(state, action.id, (c) => c.revealed ? c : ({
        ...c, revealed: true,
        events: [...c.events, { at: action.now, actor: "Government reviewer", text: "Opened the sealed reason" }],
      }));
    case "case-withdraw": {
      const found = state.cases.find((c) => c.id === action.id);
      if (!found || (found.status !== "review" && found.status !== "visit")) return state;
      return toast(withCase(state, found.id, (c) => ({
        ...c, status: "withdrawn", events: [...c.events, { at: action.now, actor: "Student", text: "Request withdrawn" }],
      })), "withdraw", "Request withdrawn", "You can send it again at any time.");
    }
    case "task": {
      const task = state.tasks.find((t) => t.id === action.id);
      if (!task) return state;
      return toast(
        { ...state, tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, status: action.status, dueAt: action.status === "escalated" ? action.now + 4 * HOUR : t.dueAt } : t)) },
        `task-${task.id}`,
        action.status === "escalated" ? "Sent to the district officer" : task.kind === "verification" ? "School verified" : "Grievance resolved",
        task.school,
      );
    }
    case "access": {
      const entry: RecordAccess = { id: `ac-${action.now}`, personId: action.personId, actor: accountById(state.account!).role, reason: action.reason, at: action.now };
      return ping({ ...state, access: [entry, ...state.access] }, action.personId, "passport");
    }
    case "fund": {
      const foundation = accountById(state.account!).org!;
      const cohort = state.cohorts.find((c) => c.id === action.cohortId);
      if (!cohort) return state;
      const count = Math.min(Math.floor(action.students), cohort.students - cohort.funded);
      if (!(count > 0)) return state;
      const hits = (c: SupportCase) => c.status === "approved" && c.kind === "hardship" && cohortFor(c, state.students) === cohort.id;
      // Newly approved cases are paid first, up to the number of students funded.
      const paid = new Set(state.cases.filter(hits).sort((a, b) => Number(!!b.studentId) - Number(!!a.studentId)).slice(0, count).map((c) => c.id));
      const next: AppState = {
        ...state,
        cohorts: state.cohorts.map((c) => (c.id === cohort.id ? { ...c, funded: c.funded + count } : c)),
        funding: appendBlock(state.funding, {
          at: action.now, foundation, cohortId: cohort.id, students: count,
          tuition: cohort.tuitionPerTerm * count, stipend: cohort.stipendPerTerm * count,
        }),
        cases: state.cases.map((c) => paid.has(c.id)
          ? { ...c, status: "funded", events: [...c.events, { at: action.now, actor: foundation, text: "Funded for one term. Fees go to the school and the stipend to the guardian" }] }
          : c),
      };
      const said = toast(next, `fund-${state.funding.length}`, `${count} ${count === 1 ? "student" : "students"} funded for a term`, "Added to the public ledger.");
      return next.cases.filter((c) => paid.has(c.id)).reduce(news, said);
    }
    case "homework":
      return { ...state, homeworkDone: state.homeworkDone.includes(action.id) ? state.homeworkDone.filter((id) => id !== action.id) : [...state.homeworkDone, action.id] };
    case "marks-add": {
      const good = action.marks.filter((m) => m.got >= 0 && m.got <= action.of);
      if (!good.length || !(action.of > 0)) return state;
      const added = good.map((m): Mark => ({ id: `${m.personId}-${action.courseId}-${action.now}`, personId: m.personId, courseId: action.courseId, title: action.title, got: m.got, of: action.of, at: action.now }));
      let next = toast({ ...state, marks: [...state.marks, ...added] }, "marks", "Marks published", `${added.length} ${added.length === 1 ? "student" : "students"} can see them now.`);
      const subject = schoolOf(state).courses.find((c) => c.id === action.courseId)?.subject ?? "";
      for (const m of added) {
        const percent = (m.got / m.of) * 100;
        const rule = m.of >= MIN_TEST_TOTAL ? testRule(percent) : undefined;
        if (rule) next = pay(next, m.personId, { id: `T-${action.courseId}-${action.title.toLowerCase()}`, label: action.title, detail: `${subject}, ${Math.round(percent)}%`, kind: "grade", points: state.pointRules[rule], at: action.now });
        next = ping(next, m.personId, "school");
      }
      return next;
    }
    case "register": {
      let next = toast({ ...state, register: { ...state.register, ...action.entries } }, "register", "Register saved", "Each student sees their own entry.");
      const day = isoDay(action.now);
      for (const [id, presence] of Object.entries(action.entries)) {
        // A corrected register replaces the day's points, so they are never paid twice.
        const known = next.students[id as StudentId];
        if (known) next = withStudent(next, { ledger: known.ledger.filter((e) => e.id !== `D-${day}`) }, known.id);
        if (presence === "present") next = pay(next, id, { id: `D-${day}`, label: "At school on time", detail: "Today's register", kind: "attendance", points: state.pointRules.onTime, at: action.now });
        next = ping(next, id, "school");
      }
      return next;
    }
    case "notice-add": {
      const schoolId = mySchool(state);
      return pingSchool(toast({ ...state, notices: [{ id: `nt-${action.now}`, schoolId, title: action.title, body: action.body, at: action.now }, ...state.notices] }, "notice", "Notice posted"), schoolId);
    }
    case "homework-add": {
      const schoolId = mySchool(state);
      return pingSchool(toast({ ...state, homework: [...state.homework, { id: `hw-${action.now}`, schoolId, courseId: action.courseId, title: action.title, dueAt: action.now + action.days * DAY }] }, "homework", "Homework set"), schoolId);
    }
    case "review": {
      const others = state.reviews.filter((r) => r.author !== student.id);
      const mine: SchoolReview = { id: `rv-${student.id}`, schoolId: student.schoolId, author: student.id, ratings: action.ratings, comment: maskRequest(action.comment.trim(), [], ""), at: action.now };
      const teacherIds = Object.keys(action.teachers);
      const rated = state.teacherRatings.filter((r) => !(r.author === student.id && teacherIds.includes(r.teacherId)));
      return toast({
        ...state, reviews: [mine, ...others],
        teacherRatings: [...rated, ...teacherIds.map((teacherId) => ({ teacherId, author: student.id, ...action.teachers[teacherId]! }))],
      }, "review", "Review saved", "The school sees it without your name.");
    }
    case "complaint-add": {
      const direct = !!COMPLAINT_KINDS[action.kind].direct;
      const detail = maskRequest(action.detail.trim(), [], "");
      const seed = rated({
        id: `CP-LHR-${512 + state.complaints.length}`, schoolId: student.schoolId, studentId: student.id, kind: action.kind, detail,
        hideName: action.hideName, authorName: action.hideName ? "A student" : student.name, handler: direct ? "district" : "school", status: "sent", dueAt: 0,
        events: [{ at: action.now, actor: "Student", text: direct ? "Complaint sent straight to the district officer" : "Complaint sent" }],
      });
      const complaint: Complaint = { ...seed, dueAt: dueAfter(seed.urgency, action.now), evidence: (action.evidence ?? []).slice(0, MAX_FILES) };
      const next = raiseIssue({ ...state, complaints: [complaint, ...state.complaints] }, state, complaint, action.now);
      // Reports about safety or staff are private, so the student is told only about their own.
      const { urgency, students } = direct ? { urgency: seed.urgency, students: 1 } : issueOf(next.complaints, complaint)!;
      return toast(next, "complaint", `Complaint ${complaint.id} sent`, `${direct ? "Your school can't see it. " : students > 1 ? `Added to ${students - 1} other ${students === 2 ? "report" : "reports"} of this issue. ` : ""}Urgency: ${URGENCY[urgency].label}. Answer within ${URGENCY[urgency].hours} hours.`);
    }
    case "complaint-urgency":
      return action.ids.reduce((next, id) => changeComplaint(next, id,
        (c) => ({ ...c, urgency: action.urgency, urgencyBy: "person", dueAt: dueAfter(action.urgency, action.now) }),
        (c) => event(action.now, office(c), `Set the urgency to ${URGENCY[action.urgency].label}`), (c) => isOpen(c) && holds(state, c)), state);
    case "complaint-start":
      return action.ids.reduce((next, id) => changeComplaint(next, id, (c) => ({ ...c, status: "working" }), (c) => event(action.now, office(c), "Started work"), (c) => c.status === "sent" && holds(state, c)), state);
    case "complaint-answer": {
      const text = action.text.trim();
      if (!text) return state;
      return action.ids.reduce((next, id) => changeComplaint(next, id, (c) => ({ ...c, status: "answered" }), (c) => event(action.now, office(c), text), (c) => isOpen(c) && holds(state, c)), state);
    }
    case "complaint-close":
      return toast(changeComplaint(state, action.id, (c) => ({ ...c, status: "closed" }), () => event(action.now, "Student", "Confirmed as solved"), (c) => c.status === "answered"), "complaint", "Complaint closed", "Thank you for telling us.");
    case "complaint-reopen":
      return toast(changeComplaint(
        state, action.id,
        (c) => ({ ...c, status: "sent", handler: "district", dueAt: action.now + Math.min(DISTRICT_HOURS, URGENCY[c.urgency].hours) * HOUR }),
        () => event(action.now, "Student", "Said it is not solved. Sent to the district officer"), (c) => c.status === "answered",
      ), "complaint", "Sent to the district officer", "They answer within 48 hours, or sooner if it is urgent.");
    case "quiz-finish": {
      const held = action.stopped || warnings(action.events) >= WARNING_LIMIT;
      const check: QuizCheck = {
        id: `qc-${action.now}`, studentId: student.id, subject: action.subject, correct: action.correct, total: action.total,
        questions: action.questions, events: action.events, stopped: action.stopped, status: held ? "held" : "clear", points: 0, at: action.now,
      };
      if (held) return { ...state, quizChecks: [check, ...state.quizChecks] };
      const next = scoreQuiz(state, action.subject, action.correct, action.now);
      const points = pointBalance(next.students[student.id].ledger) - pointBalance(student.ledger);
      return { ...next, quizChecks: [{ ...check, points }, ...state.quizChecks] };
    }
    case "check-accept": {
      const check = state.quizChecks.find((c) => c.id === action.id);
      // Only the student's own school can accept the score.
      if (check?.status !== "held" || state.students[check.studentId].schoolId !== schoolOf(state).id) return state;
      const theirs = { ...state, studentId: check.studentId };
      const next = { ...scoreQuiz(theirs, check.subject, check.correct, action.now), studentId: state.studentId };
      const points = pointBalance(next.students[check.studentId].ledger) - pointBalance(state.students[check.studentId].ledger);
      return toast(ping({
        ...next, quizChecks: state.quizChecks.map((c) => (c.id === check.id ? { ...c, status: "accepted", points } : c)),
      }, check.studentId, "rewards"), "check", "Score accepted", `${points} points added.`);
    }
    case "check-retake": {
      const check = state.quizChecks.find((c) => c.id === action.id);
      if (check?.status !== "held" || state.students[check.studentId].schoolId !== schoolOf(state).id) return state;
      return toast({ ...state, quizChecks: state.quizChecks.map((c) => (c.id === check.id ? { ...c, status: "retake" } : c)) }, "check", "Retake given", "This attempt no longer counts as a try.");
    }
    case "sheet":
      return { ...state, sheets: Math.max(0, state.sheets + action.delta) };
    case "toast-close":
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };
  }
}
