"use client";

import { SCHOOLS } from "@/data/schools";
import { localStore } from "./localStore";
import { averageMark } from "./reducer";
import type { AppState } from "./reducer";
import type { SchoolId, StudentId } from "./types";

/** A parent's reply to the school, or a request to be called. The class teacher answers it under Issues. */
export interface ParentNote { id: string; studentId: StudentId; school: SchoolId; from: string; text: string; callMe: boolean; at: number; answer?: string; answeredAt?: number; called?: boolean }

/** A report a parent attached: a photo or a PDF, kept on this device as a data address. */
export interface LeaveFile { name: string; type: string; size: number; data: string }

/**
 * A request to excuse days off. The teacher checks the attached report, calls the parent to confirm the request is
 * really theirs, and only then can approve it.
 */
export interface LeaveRequest {
  id: string; studentId: StudentId; school: SchoolId; from: string; reason: string; first: string; last: string; files: LeaveFile[]; at: number;
  report?: { ok: boolean; at: number; by: string };
  call?: { confirmed: boolean; note: string; at: number; by: string };
  decision?: { approved: boolean; at: number; by: string; note: string };
}

export interface Family { notes: ParentNote[]; leaves: LeaveRequest[] }
export const family = localStore<Family>("eduease-family-v1", () => ({ notes: [], leaves: [] }));

export const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const MAX_FILE = 900_000;
export const MAX_FILES = 3;

const id = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
export const addNote = (n: Omit<ParentNote, "id" | "at">) => family.update((f) => ({ ...f, notes: [{ ...n, id: id("pn"), at: Date.now() }, ...f.notes] }));
export const answerNote = (noteId: string, answer: string, called: boolean) =>
  family.update((f) => ({ ...f, notes: f.notes.map((n) => (n.id === noteId ? { ...n, answer: answer.trim() || undefined, called, answeredAt: Date.now() } : n)) }));

/** False when the browser could not keep it, usually because the files are too big. Nothing is saved then. */
export function addLeave(l: Omit<LeaveRequest, "id" | "at">): boolean {
  const before = family.read();
  const ok = family.write({ ...before, leaves: [{ ...l, id: id("lv"), at: Date.now() }, ...before.leaves] });
  if (!ok) family.write(before);
  return ok;
}
const patchLeave = (leaveId: string, fn: (l: LeaveRequest) => LeaveRequest) => family.update((f) => ({ ...f, leaves: f.leaves.map((l) => (l.id === leaveId ? fn(l) : l)) }));
export const checkReport = (leaveId: string, ok: boolean, by: string) => patchLeave(leaveId, (l) => ({ ...l, report: { ok, at: Date.now(), by } }));
export const logCall = (leaveId: string, confirmed: boolean, note: string, by: string) => patchLeave(leaveId, (l) => ({ ...l, call: { confirmed, note: note.trim(), at: Date.now(), by } }));
/** Approval needs a confirming call, and a checked report when one was attached. A refusal can come at any step. */
export const canApprove = (l: LeaveRequest) => !!l.call?.confirmed && (l.files.length === 0 || !!l.report?.ok);
export function decideLeave(leaveId: string, approved: boolean, by: string, note: string) {
  patchLeave(leaveId, (l) => (approved && !canApprove(l) ? l : { ...l, decision: { approved, at: Date.now(), by, note: note.trim() } }));
}
export const leaveStage = (l: LeaveRequest) =>
  l.decision ? (l.decision.approved ? "Approved" : "Refused") : l.call ? (l.call.confirmed ? "Confirmed on a call" : "Not confirmed on the call") : l.report ? (l.report.ok ? "Report checked" : "Report doubtful") : "Waiting for the teacher";

/** Is this day (YYYY-MM-DD) inside an approved leave for the person? */
export const onLeave = (leaves: LeaveRequest[], personId: string, day: string) => leaves.some((l) => l.studentId === personId && l.decision?.approved && l.first <= day && day <= l.last);
export const dayOf = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** The average of all subjects in each monthly test, oldest first. */
export function testTrend(state: AppState, personId: string) {
  const mine = state.marks.filter((m) => m.personId === personId);
  const titles = [...new Set(mine.sort((a, b) => a.at - b.at).map((m) => m.title))];
  return titles.map((title) => {
    const ms = mine.filter((m) => m.title === title);
    return { title, percent: Math.round(ms.reduce((t, m) => t + (m.got / m.of) * 100, 0) / ms.length) };
  });
}

/** Each alert in English and in Urdu, since parents read it more than anyone. */
export interface FamilyAlert { tone: "rose" | "amber"; text: string; ur: string }

/** What a parent should look at: absence today, low attendance, falling or failing marks, late homework. */
export function alertsFor(state: AppState, personId: StudentId, now: number): FamilyAlert[] {
  const student = state.students[personId];
  const school = SCHOOLS[student.schoolId];
  const out: FamilyAlert[] = [];
  const today = state.register[personId];
  if (today === "absent" && !onLeave(family.read().leaves, personId, dayOf(now))) out.push({ tone: "rose", text: "Absent from school today, with no approved leave.", ur: "آج اسکول سے غیر حاضر، کوئی منظور شدہ چھٹی نہیں۔" });
  if (today === "late") out.push({ tone: "amber", text: "Came late to school today.", ur: "آج اسکول دیر سے آیا۔" });
  if (student.attendance < 90) out.push({ tone: "rose", text: `Attendance this term is ${student.attendance}%, under the 90% the school expects.`, ur: `اس ٹرم کی حاضری ${student.attendance}٪ ہے، جو اسکول کے 90٪ کے معیار سے کم ہے۔` });
  for (const c of school.courses) {
    const ms = state.marks.filter((m) => m.personId === personId && m.courseId === c.id).sort((a, b) => a.at - b.at);
    const pc = ms.map((m) => Math.round((m.got / m.of) * 100));
    const last = pc.at(-1), before = pc.at(-2);
    if (last !== undefined && last < 50) out.push({ tone: "rose", text: `${c.subject}: ${last}% in the ${ms.at(-1)!.title}, under the pass mark.`, ur: `${c.subject}: آخری ٹیسٹ میں ${last}٪، پاس نمبر سے کم۔` });
    else if (last !== undefined && before !== undefined && last < before) out.push({ tone: "amber", text: `${c.subject} went down from ${before}% to ${last}% in the ${ms.at(-1)!.title}.`, ur: `${c.subject} میں نمبر ${before}٪ سے کم ہو کر ${last}٪ ہو گئے۔` });
  }
  const late = state.homework.filter((h) => h.schoolId === school.id && h.dueAt < now && !state.homeworkDone.includes(h.id));
  if (late.length) out.push({ tone: "amber", text: `${late.length} homework ${late.length === 1 ? "task is" : "tasks are"} past the due date and not marked done.`, ur: `${late.length} ہوم ورک کی آخری تاریخ گزر گئی ہے اور ابھی مکمل نہیں ہوا۔` });
  if (averageMark(state.marks, personId) === undefined) out.push({ tone: "amber", text: "No marks have been entered yet.", ur: "ابھی کوئی نمبر درج نہیں ہوئے۔" });
  return out;
}
