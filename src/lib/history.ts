import { SCHOOLS } from "@/data/schools";
import { DISTRICT_ROLL, HISTORY, type HistoryLine } from "@/data/history";
import { signHistory, verifyHistory } from "./crypto";
import type { StudentId, Transfer } from "./types";

export type SignedLine = HistoryLine & { signature: string };

/** The student's whole history, each line signed by its school. Only the student, their guardian and their school see all of it. */
export const historyOf = (id: StudentId, transfers: Transfer[] = []): SignedLine[] => [
  ...HISTORY[id].map(signHistory),
  ...transfers.filter((t) => t.personId === id).flatMap((t) => transferLines(t)),
];

const sessionOf = (at: number) => { const d = new Date(at); const y = d.getUTCMonth() >= 3 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; return `${y}-${String(y + 1).slice(-2)}`; };

/** The leaving line, and the joining line once the new school signs. Rebuilt from the transfer, then checked against its saved signatures. */
export function transferLines(t: Transfer): SignedLine[] {
  const from = SCHOOLS[t.from];
  const out: SignedLine = { id: t.out.id, subject: t.name, kind: "transfer-out", classLevel: 0, session: sessionOf(t.leftAt), classLabel: t.classLabel, school: from.name, district: "Lahore", result: `Left for ${t.to}`, signature: t.out.signature };
  if (!t.in || !t.joinedAt) return [out];
  const joined: SignedLine = { id: t.in.id, subject: t.name, kind: "transfer-in", classLevel: 0, session: sessionOf(t.joinedAt), classLabel: t.classLabel, school: t.to, district: t.toDistrict, result: `Joined from ${from.name}`, signature: t.in.signature };
  return [out, joined];
}

/** Signs a new move's lines. Kept here so the reducer and the check use the very same fields. */
export function signTransfer(t: Omit<Transfer, "out" | "in">, joined = false): Pick<Transfer, "out" | "in"> {
  const draft = { ...t, out: { id: `${t.id}-out`, signature: "" }, in: joined ? { id: `${t.id}-in`, signature: "" } : undefined } as Transfer;
  const [out, inn] = transferLines(draft).map(({ signature: _, ...line }) => signHistory(line));
  return { out: { id: out!.id, signature: out!.signature }, in: inn ? { id: inn.id, signature: inn.signature } : undefined };
}

/** Students who left a school and have not been signed in anywhere yet: the first sign that a child may have dropped out. */
export const notJoined = (transfers: Transfer[]) => transfers.filter((t) => !t.joinedAt);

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
