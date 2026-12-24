import { QUIZZES, quizPoints } from "@/data/quizzes";
import { REWARDS, seedCases, seedCohorts, seedFunding, seedSchoolTasks, seedStudents } from "@/data/mockData";
import { runDone } from "./agent";
import { appendBlock } from "./crypto";
import { pointBalance } from "./eligibility";
import { HOUR } from "./format";
import type {
  AgentRun, Cohort, FundingBlock, PortalTab, SchoolTask, Student, StudentId, SubjectId, SupportCase, ViewId,
} from "./types";

export interface Toast {
  id: string;
  title: string;
  detail?: string;
}

export interface AppState {
  view: ViewId;
  portalTab: PortalTab;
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
  toasts: Toast[];
}

export type Action =
  | { type: "restore"; state: AppState }
  | { type: "reset"; now: number }
  | { type: "view"; view: ViewId; tab?: PortalTab }
  | { type: "student"; id: StudentId }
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
  | { type: "fund"; cohortId: string; students: number; foundation: string; now: number }
  | { type: "sheet"; delta: 1 | -1 }
  | { type: "toast-close"; id: string };

export function initialState(now: number): AppState {
  const cohorts = seedCohorts();
  return {
    view: "passport", portalTab: "request", studentId: "hamza", students: seedStudents(now),
    cases: seedCases(now), tasks: seedSchoolTasks(now), cohorts, funding: seedFunding(now, cohorts),
    quizBest: { hamza: {}, ayesha: {} }, redeemed: { hamza: [], ayesha: [] },
    recovery: { hamza: true, ayesha: true }, announced: { hamza: [], ayesha: [] },
    popup: [], run: null, sheets: 0, passportNews: false, toasts: [],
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

export function reducer(state: AppState, action: Action): AppState {
  const student = state.students[state.studentId];
  switch (action.type) {
    case "restore":
      return { ...action.state, sheets: 0 };
    case "reset":
      return toast(initialState(action.now), "reset", "Demo reset", "Everything is back to the start.");
    case "view":
      return {
        ...state, view: action.view, portalTab: action.tab ?? state.portalTab,
        passportNews: action.view === "passport" ? false : state.passportNews,
      };
    case "student":
      return { ...state, studentId: action.id, run: null, popup: [], passportNews: false };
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
      const percent = Math.round((action.correct / quiz.questions.length) * 100);
      const recordId = `${student.id}-${quiz.id}`;
      const next = withStudent(state, {
        ledger: gained > 0
          ? [{ id: `Q-${action.now}`, label: `${quiz.subject} diagnostic quiz`, detail: `${action.correct} of ${quiz.questions.length} correct`, kind: "quiz", points: gained, at: action.now }, ...student.ledger]
          : student.ledger,
        records: [
          { id: recordId, subject: student.name, kind: "quiz", title: `${quiz.subject} diagnostic quiz`, issuer: "EduEase Learning", result: `${action.correct} of ${quiz.questions.length} correct`, percent, issuedAt: action.now },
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
    case "fund": {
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
          at: action.now, foundation: action.foundation, cohortId: cohort.id, students: count,
          tuition: cohort.tuitionPerTerm * count, stipend: cohort.stipendPerTerm * count,
        }),
        cases: state.cases.map((c) => paid.has(c.id)
          ? { ...c, status: "funded", events: [...c.events, { at: action.now, actor: action.foundation, text: "Funded for one term. Fees go to the school and the stipend to the guardian" }] }
          : c),
      };
      const mine = next.cases.find((c) => paid.has(c.id) && c.studentId === state.studentId);
      const said = toast(next, `fund-${state.funding.length}`, `${count} ${count === 1 ? "student" : "students"} funded for a term`, "Added to the public ledger.");
      return mine ? news(said, mine) : said;
    }
    case "sheet":
      return { ...state, sheets: Math.max(0, state.sheets + action.delta) };
    case "toast-close":
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };
  }
}
