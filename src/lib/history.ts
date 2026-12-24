import { DISTRICT_ROLL, HISTORY, type HistoryLine } from "@/data/history";
import { signHistory, verifyHistory } from "./crypto";
import type { StudentId } from "./types";

export type SignedLine = HistoryLine & { signature: string };

/** The student's whole history, each line signed by its school. Only the student, their guardian and their school see all of it. */
export const historyOf = (id: StudentId): SignedLine[] => HISTORY[id].map(signHistory);

export const checkLine = (line: SignedLine) => verifyHistory(line);

/** What an employer sees: the latest class and school, nothing older and no gaps. */
export function latestOf(id: StudentId) {
  const last = [...HISTORY[id]].reverse().find((l) => l.kind === "year");
  return last ? { classLabel: last.classLabel, school: last.school, session: last.session } : undefined;
}

/** Every school the student has been on the roll of, in order. */
export const schoolsOf = (id: StudentId) => [...new Set(HISTORY[id].filter((l) => l.school).map((l) => l.school))];

/** Where students leave school: the drop from each class to the next, the biggest first. */
export function leavingPoints(roll = DISTRICT_ROLL) {
  return roll.slice(1).map((r, i) => {
    const before = roll[i]!;
    return { from: before.classLevel, to: r.classLevel, left: before.students - r.students, share: (before.students - r.students) / before.students };
  }).sort((a, b) => b.left - a.left);
}
