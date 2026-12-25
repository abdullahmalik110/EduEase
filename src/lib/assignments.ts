"use client";

import { useSyncExternalStore } from "react";
import { defaultAssignments } from "@/data/principal";
import type { SchoolId } from "./types";

/**
 * Who teaches which subject in which section, as the principal sets it. Kept on this device, like the rest of the demo,
 * so a teacher who signs in on the same browser sees what the principal gave them.
 */
const KEY = "eduease-assignments-v1";
const listeners = new Set<() => void>();
let cache: Record<string, Record<string, string>> | undefined;

function read(): Record<string, Record<string, string>> {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, Record<string, string>>; } catch { cache = {}; }
  return cache;
}

export function assignmentsOf(school: SchoolId): Record<string, string> {
  if (typeof window === "undefined") return defaultAssignments(school);
  return read()[school] ?? defaultAssignments(school);
}

export function assign(school: SchoolId, slot: string, teacherId: string | null) {
  const next = { ...assignmentsOf(school) };
  if (teacherId) next[slot] = teacherId; else delete next[slot];
  cache = { ...read(), [school]: next };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage full or off: the change lasts until reload */ }
  listeners.forEach((l) => l());
}

export function resetAssignments(school: SchoolId) {
  const all = { ...read() };
  delete all[school];
  cache = all;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* as above */ }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = undefined; l(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
};

/** The current assignments of one school, updated when the principal changes one. */
export function useAssignments(school: SchoolId) {
  const json = useSyncExternalStore(subscribe, () => JSON.stringify(assignmentsOf(school)), () => JSON.stringify(defaultAssignments(school)));
  return JSON.parse(json) as Record<string, string>;
}
