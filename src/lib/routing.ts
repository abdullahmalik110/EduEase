"use client";

import { localStore } from "./localStore";

/** A complaint the principal passed to a teacher, and what the teacher wrote back. */
export interface Routed { teacherId: string; at: number; note?: string; reply?: string; repliedAt?: number }

export const routing = localStore<Record<string, Routed>>("eduease-routing-v1", () => ({}));

export const sendToTeacher = (complaintId: string, teacherId: string, note: string) =>
  routing.update((all) => ({ ...all, [complaintId]: { teacherId, at: Date.now(), note: note.trim() || undefined } }));

export const takeBack = (complaintId: string) => routing.update((all) => { const next = { ...all }; delete next[complaintId]; return next; });

export const replyToPrincipal = (complaintId: string, reply: string) =>
  routing.update((all) => (all[complaintId] ? { ...all, [complaintId]: { ...all[complaintId]!, reply: reply.trim(), repliedAt: Date.now() } } : all));
