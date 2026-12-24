import { accountById, COMPLAINT_KINDS, HOURS_TO_ANSWER, SCHOOLS, seedComplaints, seedHomework, seedMarks, seedNotices, seedReviews, seedTeacherRatings, seedToday } from "@/data/schools";
import { QUESTIONS_PER_QUIZ, QUIZZES, quizPoints } from "@/data/quizzes";
import { REWARDS, seedCases, seedCohorts, seedFunding, seedSchoolTasks, seedStudents } from "@/data/mockData";
import { maskRequest, runDone } from "./agent";
import { appendBlock } from "./crypto";
import { pointBalance } from "./eligibility";
import { DAY, HOUR } from "./format";
import type {
  AccountId, AgentRun, CaseEvent, Cohort, Complaint, ComplaintKind, FundingBlock, FoundationView, GovernmentView, Homework, Mark, Notice, Portal, Presence,
  QuizCheck, RecordAccess, SchoolAspect, SchoolReview, SchoolTask, StaffView, Student, StudentId, StudentView, SubjectId, SupportCase,
  TeacherRating, ViewId, WatchEvent,
} from "./types";
import { WARNING_LIMIT, warnings } from "./watch";

export interface Toast {
  id: string;
  title: string;
  detail?: string;
}

export const STUDENT_VIEWS: StudentView[] = ["passport", "pathways", "school", "companion", "support"];
export const STAFF_VIEWS: StaffView[] = ["overview", "classes", "concerns", "feedback", "checks"];
export const GOVERNMENT_VIEWS: GovernmentView[] = ["district", "requests", "schools", "complaints", "funding"];
export const FOUNDATION_VIEWS: FoundationView[] = ["giving", "groups", "ledger"];

export const isStudent = (id: AccountId): id is StudentId => id === "hamza" || id === "ayesha";
const VIEWS_BY_PORTAL: Record<Portal, ViewId[]> = { student: STUDENT_VIEWS, school: STAFF_VIEWS, government: GOVERNMENT_VIEWS, foundation: FOUNDATION_VIEWS };
/** Each account can open only its own views. */
export const viewsFor = (id: AccountId): ViewId[] => VIEWS_BY_PORTAL[accountById(id).portal];

/** Decisions that belong to one portal. Anyone else who tries is ignored. */
const ONLY: Partial<Record<Action["type"], Portal>> = {
  "case-approve": "government", "case-visit": "government", "case-reveal": "government", task: "government", access: "government",
  fund: "foundation", "marks-add": "school", register: "school", "notice-add": "school", "homework-add": "school", "check-accept": "school", "check-retake": "school",
};

export interface AppState {
  /** Null when signed out. */
  account: AccountId | null;
  view: ViewId;
  studentId: StudentId;
  students: Record<StudentId, Student>;
  cases: SupportCase[];
  tasks: SchoolTask[];
  cohorts: Cohort[];
  funding: FundingBlock[];
  /** Best number of correct answers, by student and subject. */
  quizBest: Record<StudentId, Partial<Record<SubjectId, number>>>;
  redeemed: Record<StudentId, string[]>;
  recovery: Record<StudentId, boolean>;
  /** Programmes already shown in the popup, so each appears once. */
  announced: Record<StudentId, string[]>;
  popup: string[];
  run: AgentRun | null;
  sheets: number;
  /** Set when a reviewer changes something on the passport the student has not opened yet. */
  passportNews: boolean;
  schoolNews: boolean;
  marks: Mark[];
  /** Today's register, by person. */
  register: Record<string, Presence>;
  homework: Homework[];
  homeworkDone: string[];
  notices: Notice[];
  reviews: SchoolReview[];
  teacherRatings: TeacherRating[];
  complaints: Complaint[];
  quizChecks: QuizCheck[];
  /** Newest first. */
  access: RecordAccess[];
  toasts: Toast[];
}

export type Action =
  | { type: "restore"; state: AppState }
  | { type: "reset"; now: number }
  | { type: "view"; view: ViewId }
  | { type: "sign-in"; id: AccountId }
  | { type: "sign-out" }
  | { type: "homework"; id: string }
  | { type: "marks-add"; courseId: string; title: string; of: number; marks: { personId: string; got: number }[]; now: number }
  | { type: "register"; entries: Record<string, Presence> }
  | { type: "notice-add"; title: string; body: string; now: number }
  | { type: "homework-add"; courseId: string; title: string; days: number; now: number }
  | { type: "review"; ratings: Record<SchoolAspect, number>; comment: string; teachers: Record<string, { clear: number; respectful: number }>; now: number }
  | { type: "complaint-add"; kind: ComplaintKind; detail: string; hideName: boolean; now: number }
  | { type: "complaint-start"; id: string; now: number }
  | { type: "complaint-answer"; id: string; text: string; now: number }
  | { type: "complaint-close"; id: string; now: number }
  | { type: "complaint-reopen"; id: string; now: number }
  | { type: "quiz-finish"; subject: SubjectId; correct: number; total: number; questions: string[]; events: WatchEvent[]; stopped: boolean; now: number }
  | { type: "check-accept"; id: string; now: number }
  | { type: "check-retake"; id: string }
  | { type: "recovery" }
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

export function initialState(now: number): AppState {
  const cohorts = seedCohorts();
  return {
    account: null, view: "passport", studentId: "hamza", students: seedStudents(now),
    cases: seedCases(now), tasks: seedSchoolTasks(now), cohorts, funding: seedFunding(now, cohorts),
    quizBest: { hamza: {}, ayesha: {} }, redeemed: { hamza: [], ayesha: [] },
    recovery: { hamza: true, ayesha: true }, announced: { hamza: [], ayesha: [] },
    popup: [], run: null, sheets: 0, passportNews: false, schoolNews: false, toasts: [],
    marks: seedMarks(now), register: seedToday(), homework: seedHomework(now), homeworkDone: ["hw-1"], notices: seedNotices(now),
    reviews: seedReviews(now), teacherRatings: seedTeacherRatings(), complaints: seedComplaints(now), quizChecks: [], access: [],
  };
}

const toast = (state: AppState, id: string, title: string, detail?: string): AppState => ({
  ...state, toasts: [...state.toasts.filter((t) => t.id !== id), { id, title, detail }].slice(-2),
});

const withStudent = (state: AppState, change: Partial<Student>): AppState => ({
  ...state,
  students: { ...state.students, [state.studentId]: { ...state.students[state.studentId], ...change } },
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

const news = (state: AppState, c: SupportCase): AppState =>
  c.studentId === state.studentId && state.view !== "passport" ? { ...state, passportNews: true } : state;

const portalOf = (state: AppState): Portal | undefined => (state.account ? accountById(state.account).portal : undefined);
const mySchool = (state: AppState) => accountById(state.account ?? state.studentId).schoolId ?? state.students[state.studentId].schoolId;
const schoolNews = (state: AppState, mine: boolean): AppState => (mine && state.view !== "school" ? { ...state, schoolNews: true } : state);
const event = (at: number, actor: string, text: string): CaseEvent => ({ at, actor, text });
const holds = (state: AppState, c: Complaint) => (c.handler === "district" ? portalOf(state) === "government" : portalOf(state) === "school" && mySchool(state) === c.schoolId);
const office = (c: Complaint) => (c.handler === "district" ? "District officer" : "School");

function changeComplaint(
  state: AppState, id: string, change: (c: Complaint) => Complaint, note: (c: Complaint) => CaseEvent, allowed: (c: Complaint) => boolean,
): AppState {
  const found = state.complaints.find((c) => c.id === id);
  if (!found || !allowed(found)) return state;
  const next = { ...change(found), events: [...found.events, note(found)] };
  return schoolNews({ ...state, complaints: state.complaints.map((c) => (c.id === id ? next : c)) }, found.studentId === state.studentId);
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

export const schoolOf = (state: AppState) => SCHOOLS[mySchool(state)];

export function reducer(state: AppState, action: Action): AppState {
  const owner = ONLY[action.type];
  if (owner && portalOf(state) !== owner) return state;
  const student = state.students[state.studentId];
  switch (action.type) {
    case "restore":
      return { ...action.state, sheets: 0 };
    case "reset":
      return toast({ ...initialState(action.now), account: state.account, studentId: state.studentId, view: state.view }, "reset", "Demo reset", "Everything is back to the start.");
    case "view":
      if (!state.account || !viewsFor(state.account).includes(action.view)) return state;
      return {
        ...state, view: action.view,
        passportNews: action.view === "passport" ? false : state.passportNews,
        schoolNews: action.view === "school" ? false : state.schoolNews,
      };
    case "sign-in":
      return {
        ...state, account: action.id, studentId: isStudent(action.id) ? action.id : state.studentId,
        view: viewsFor(action.id)[0]!, run: null, popup: [], toasts: [],
        // Officers and donors change things while the student is away, so the red dots wait for that student.
        passportNews: (!isStudent(action.id) || action.id === state.studentId) && state.passportNews,
        schoolNews: (!isStudent(action.id) || action.id === state.studentId) && state.schoolNews,
      };
    case "sign-out":
      return { ...commitRun(reducer(state, { type: "run-skip" })), account: null, run: null, popup: [], toasts: [], sheets: 0 };
    case "recovery": {
      const on = !state.recovery[state.studentId];
      return toast(
        { ...state, recovery: { ...state.recovery, [state.studentId]: on } }, "recovery",
        on ? "Guardian recovery is on" : "Guardian recovery is off",
        on ? `${student.guardian.name} can help restore this passport.` : "Only a visit to a facilitation centre can restore it now.",
      );
    }
    case "redeem": {
      const reward = REWARDS.find((r) => r.id === action.rewardId);
      const done = state.redeemed[student.id];
      if (!reward || done.includes(reward.id) || pointBalance(student.ledger) < reward.cost) return state;
      const next = withStudent(state, {
        ledger: [{ id: `R-${action.now}`, label: reward.title, detail: "Points redeemed", kind: "redeem", points: -reward.cost, at: action.now }, ...student.ledger],
      });
      return toast({ ...next, redeemed: { ...state.redeemed, [student.id]: [...done, reward.id] } }, "redeem", `${reward.title} reserved`, "Collect it from your school office with your passport.");
    }
    case "quiz": {
      const quiz = QUIZZES[action.subject];
      const best = state.quizBest[student.id][action.subject];
      // A retake pays only for the improvement, so points cannot be farmed.
      const gained = quizPoints(action.correct) - (best === undefined ? 0 : quizPoints(best));
      if (best !== undefined && gained <= 0) return state;
      const percent = Math.round((action.correct / QUESTIONS_PER_QUIZ) * 100);
      const recordId = `${student.id}-${quiz.id}`;
      const next = withStudent(state, {
        ledger: gained > 0
          ? [{ id: `Q-${action.now}`, label: `${quiz.subject} diagnostic quiz`, detail: `${action.correct} of ${QUESTIONS_PER_QUIZ} correct`, kind: "quiz", points: gained, at: action.now }, ...student.ledger]
          : student.ledger,
        records: [
          { id: recordId, subject: student.name, kind: "quiz", title: `${quiz.subject} diagnostic quiz`, issuer: "EduEase Learning", result: `${action.correct} of ${QUESTIONS_PER_QUIZ} correct`, percent, issuedAt: action.now },
          ...student.records.filter((r) => r.id !== recordId),
        ],
      });
      return { ...next, quizBest: { ...state.quizBest, [student.id]: { ...state.quizBest[student.id], [action.subject]: action.correct } } };
    }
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
        events: [...c.events, { at: action.now, actor: "Government reviewer", text: hardship ? "Approved. Now visible to foundations as part of a masked group" : "Approved. Award letter added to the passport" }],
      }));
      if (hardship) {
        const cohortId = cohortFor(found, state.students);
        next = { ...next, cohorts: next.cohorts.map((k) => (k.id === cohortId ? { ...k, students: k.students + 1 } : k)) };
      }
      return news(toast(next, `ok-${found.id}`, `${found.ticket} approved`, found.studentId ? `${state.students[found.studentId].name.split(" ")[0]}'s passport is updated.` : hardship ? "The student joins a masked donor group." : "The student has been told."), found);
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
      return { ...state, access: [entry, ...state.access], passportNews: state.passportNews || action.personId === state.studentId };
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
      const mine = next.cases.find((c) => paid.has(c.id) && c.studentId === state.studentId);
      const said = toast(next, `fund-${state.funding.length}`, `${count} ${count === 1 ? "student" : "students"} funded for a term`, "Added to the public ledger.");
      return mine ? news(said, mine) : said;
    }
    case "homework":
      return { ...state, homeworkDone: state.homeworkDone.includes(action.id) ? state.homeworkDone.filter((id) => id !== action.id) : [...state.homeworkDone, action.id] };
    case "marks-add": {
      const good = action.marks.filter((m) => m.got >= 0 && m.got <= action.of);
      if (!good.length || !(action.of > 0)) return state;
      const added = good.map((m): Mark => ({ id: `${m.personId}-${action.courseId}-${action.now}`, personId: m.personId, courseId: action.courseId, title: action.title, got: m.got, of: action.of, at: action.now }));
      return schoolNews(toast({ ...state, marks: [...state.marks, ...added] }, "marks", "Marks published", `${added.length} ${added.length === 1 ? "student" : "students"} can see them now.`), added.some((m) => m.personId === state.studentId));
    }
    case "register":
      return schoolNews(toast({ ...state, register: { ...state.register, ...action.entries } }, "register", "Register saved", "Each student sees their own entry."), state.studentId in action.entries);
    case "notice-add": {
      const schoolId = mySchool(state);
      return schoolNews(toast({ ...state, notices: [{ id: `nt-${action.now}`, schoolId, title: action.title, body: action.body, at: action.now }, ...state.notices] }, "notice", "Notice posted"), schoolId === student.schoolId);
    }
    case "homework-add": {
      const schoolId = mySchool(state);
      return schoolNews(toast({ ...state, homework: [...state.homework, { id: `hw-${action.now}`, schoolId, courseId: action.courseId, title: action.title, dueAt: action.now + action.days * DAY }] }, "homework", "Homework set"), schoolId === student.schoolId);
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
      const complaint: Complaint = {
        id: `CP-LHR-${512 + state.complaints.length}`, schoolId: student.schoolId, studentId: student.id, kind: action.kind,
        detail: maskRequest(action.detail.trim(), [], ""), hideName: action.hideName, authorName: action.hideName ? "A student" : student.name,
        handler: direct ? "district" : "school", status: "sent",
        dueAt: action.now + (direct ? HOURS_TO_ANSWER.urgent : HOURS_TO_ANSWER.school) * HOUR,
        events: [{ at: action.now, actor: "Student", text: direct ? "Complaint sent straight to the district officer" : "Complaint sent" }],
      };
      return toast({ ...state, complaints: [complaint, ...state.complaints] }, "complaint", `Complaint ${complaint.id} sent`, direct ? "Your school can't see it. The district officer has 24 hours." : "Your school has 72 hours to answer.");
    }
    case "complaint-start":
      return changeComplaint(state, action.id, (c) => ({ ...c, status: "working" }), (c) => event(action.now, office(c), "Started work"), (c) => c.status === "sent" && holds(state, c));
    case "complaint-answer":
      return action.text.trim()
        ? changeComplaint(state, action.id, (c) => ({ ...c, status: "answered" }), (c) => event(action.now, office(c), action.text.trim()), (c) => (c.status === "sent" || c.status === "working") && holds(state, c))
        : state;
    case "complaint-close":
      return toast(changeComplaint(state, action.id, (c) => ({ ...c, status: "closed" }), () => event(action.now, "Student", "Confirmed as solved"), (c) => c.status === "answered"), "complaint", "Complaint closed", "Thank you for telling us.");
    case "complaint-reopen":
      return toast(changeComplaint(
        state, action.id,
        (c) => ({ ...c, status: "sent", handler: "district", dueAt: action.now + HOURS_TO_ANSWER.district * HOUR }),
        () => event(action.now, "Student", "Said it is not solved. Sent to the district officer"), (c) => c.status === "answered",
      ), "complaint", "Sent to the district officer", "They have 48 hours to answer.");
    case "quiz-finish": {
      const held = action.stopped || warnings(action.events) >= WARNING_LIMIT;
      const check: QuizCheck = {
        id: `qc-${action.now}`, studentId: student.id, subject: action.subject, correct: action.correct, total: action.total,
        questions: action.questions, events: action.events, stopped: action.stopped, status: held ? "held" : "clear", points: 0, at: action.now,
      };
      if (held) return { ...state, quizChecks: [check, ...state.quizChecks] };
      const next = reducer(state, { type: "quiz", subject: action.subject, correct: action.correct, now: action.now });
      const points = pointBalance(next.students[student.id].ledger) - pointBalance(student.ledger);
      return { ...next, quizChecks: [{ ...check, points }, ...state.quizChecks] };
    }
    case "check-accept": {
      const check = state.quizChecks.find((c) => c.id === action.id);
      if (check?.status !== "held") return state;
      const theirs = { ...state, studentId: check.studentId };
      const next = { ...reducer(theirs, { type: "quiz", subject: check.subject, correct: check.correct, now: action.now }), studentId: state.studentId };
      const points = pointBalance(next.students[check.studentId].ledger) - pointBalance(state.students[check.studentId].ledger);
      return toast({
        ...next, passportNews: state.passportNews || check.studentId === state.studentId,
        quizChecks: state.quizChecks.map((c) => (c.id === check.id ? { ...c, status: "accepted", points } : c)),
      }, "check", "Score accepted", `${points} points added.`);
    }
    case "check-retake":
      return toast({ ...state, quizChecks: state.quizChecks.map((c) => (c.id === action.id && c.status === "held" ? { ...c, status: "retake" } : c)) }, "check", "Retake given", "This attempt no longer counts as a try.");
    case "sheet":
      return { ...state, sheets: Math.max(0, state.sheets + action.delta) };
    case "toast-close":
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };
  }
}
