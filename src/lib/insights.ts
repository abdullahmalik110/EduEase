import { SCHOOLS } from "@/data/schools";
import { issuesOf } from "./complaints";
import { averageMark, classAverage } from "./reducer";
import { isOpen, isPending, schoolRating } from "./summary";
import type { Cohort, Complaint, Mark, Presence, SchoolId, SchoolTask, SupportCase } from "./types";

export interface Watch {
  id: string;
  name: string;
  average?: number;
  weakest?: { subject: string; average: number };
  /** How far the latest mark is below the student's own average. */
  drop?: number;
  presence?: Presence;
  reasons: string[];
  action?: string;
  /** Higher means look first. Zero means nothing to worry about. */
  score: number;
}

/** Early warning for one class, from marks and today's register only. A teacher decides what to do. */
export function watchList(schoolId: SchoolId, marks: Mark[], register: Record<string, Presence>): Watch[] {
  const school = SCHOOLS[schoolId];
  return school.roster.map((p) => {
    const average = averageMark(marks, p.id);
    const subjects = school.courses.map((c) => ({ subject: c.subject, average: averageMark(marks, p.id, c.id) })).filter((s): s is { subject: string; average: number } => s.average !== undefined);
    const weakest = subjects.sort((a, b) => a.average - b.average)[0];
    const mine = marks.filter((m) => m.personId === p.id).sort((a, b) => a.at - b.at);
    const last = mine.at(-1);
    const lastPct = last ? Math.round((last.got / last.of) * 100) : undefined;
    const drop = average !== undefined && lastPct !== undefined && mine.length > 1 && average - lastPct >= 10 ? average - lastPct : undefined;
    const presence = register[p.id];
    const reasons: string[] = [];
    let score = 0;
    if (average !== undefined && average < 60) { reasons.push(`Average ${average}%`); score += 3; }
    else if (average !== undefined && average < 70) { reasons.push(`Average ${average}%`); score += 1; }
    if (weakest && weakest.average < 50) { reasons.push(`${weakest.subject} ${weakest.average}%`); score += 2; }
    if (drop) { reasons.push(`Last test ${drop} below their average`); score += 2; }
    if (presence === "absent") { reasons.push("Absent today"); score += 2; }
    if (presence === "late") { reasons.push("Late today"); score += 1; }
    const action = presence === "absent" && score >= 3 ? "Call the guardian today"
      : weakest && weakest.average < 60 ? `Extra help in ${weakest.subject}`
      : drop ? "A word after class"
      : score > 0 ? "Keep an eye on it" : undefined;
    return { id: p.id, name: p.name, average, weakest, drop, presence, reasons, action, score };
  }).sort((a, b) => b.score - a.score || (a.average ?? 100) - (b.average ?? 100));
}

export interface SchoolRow {
  id: SchoolId;
  name: string;
  average?: number;
  rating?: string;
  complaints: number;
  urgent: number;
  checks: number;
  lateChecks: number;
  needHelp: number;
}

/** Every school side by side, with the number that most needs an officer first. */
export function compareSchools(state: { marks: Mark[]; register: Record<string, Presence>; complaints: Complaint[]; tasks: SchoolTask[]; reviews: Parameters<typeof schoolRating>[0] }, now: number): SchoolRow[] {
  return Object.values(SCHOOLS).map((s) => {
    const open = state.complaints.filter((c) => c.schoolId === s.id && isOpen(c));
    const checks = state.tasks.filter((t) => t.status !== "done" && t.school === s.name);
    return {
      id: s.id, name: s.name, average: classAverage(state.marks, s.roster), rating: schoolRating(state.reviews, s.id) ?? undefined,
      complaints: open.length, urgent: issuesOf(open).filter((i) => i.urgency === "emergency" || i.urgency === "high").length,
      checks: checks.length, lateChecks: checks.filter((t) => t.dueAt < now).length,
      needHelp: watchList(s.id, state.marks, state.register).filter((w) => w.score >= 3).length,
    };
  }).sort((a, b) => b.urgent - a.urgent || b.needHelp - a.needHelp || (a.average ?? 100) - (b.average ?? 100));
}

export const perStudent = (c: Cohort) => c.tuitionPerTerm + c.stipendPerTerm;
export const waiting = (c: Cohort) => Math.max(0, c.students - c.funded);

/** What it would cost to fund every student still waiting, by group. */
export function fundingGap(cohorts: Cohort[]) {
  const rows = cohorts.map((c) => ({ id: c.id, title: c.title, waiting: waiting(c), cost: waiting(c) * perStudent(c), share: c.students ? c.funded / c.students : 1 }));
  return { rows, students: rows.reduce((s, r) => s + r.waiting, 0), cost: rows.reduce((s, r) => s + r.cost, 0) };
}

/**
 * Splits a budget across groups, one student at a time, always to the group with the smallest share funded.
 * It only suggests: nothing is paid until a person funds each group.
 */
export function planBudget(cohorts: Cohort[], budget: number) {
  const left = new Map(cohorts.map((c) => [c.id, waiting(c)]));
  const funded = new Map(cohorts.map((c) => [c.id, c.funded]));
  const plan = new Map<string, number>();
  let money = Math.max(0, Math.floor(budget));
  for (;;) {
    const next = cohorts
      .filter((c) => (left.get(c.id) ?? 0) > 0 && perStudent(c) <= money)
      .sort((a, b) => funded.get(a.id)! / a.students - funded.get(b.id)! / b.students || perStudent(a) - perStudent(b))[0];
    if (!next) break;
    money -= perStudent(next);
    left.set(next.id, left.get(next.id)! - 1);
    funded.set(next.id, funded.get(next.id)! + 1);
    plan.set(next.id, (plan.get(next.id) ?? 0) + 1);
  }
  const rows = cohorts.filter((c) => plan.has(c.id)).map((c) => ({ id: c.id, title: c.title, students: plan.get(c.id)!, cost: plan.get(c.id)! * perStudent(c) }));
  return { rows, students: rows.reduce((s, r) => s + r.students, 0), spent: rows.reduce((s, r) => s + r.cost, 0), left: money };
}

/** Requests and complaints past their deadline, the oldest first. */
export function overdue(cases: SupportCase[], complaints: Complaint[], now: number) {
  return [
    ...cases.filter((c) => isPending(c) && c.dueAt < now).map((c) => ({ id: c.id, kind: "Request" as const, title: c.programmeTitle, dueAt: c.dueAt })),
    ...issuesOf(complaints.filter(isOpen)).filter((i) => i.dueAt < now).map((i) => ({ id: i.lead.id, kind: "Complaint" as const, title: i.lead.detail, dueAt: i.dueAt })),
  ].sort((a, b) => a.dueAt - b.dueAt);
}
