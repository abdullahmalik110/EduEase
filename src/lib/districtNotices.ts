"use client";

import { localStore } from "./localStore";
import type { SchoolId } from "./types";

/** A notice from the district office to every principal, with who has read it. */
export interface DistrictNotice { id: string; title: string; body: string; by: string; at: number; readBy: Partial<Record<SchoolId, { name: string; at: number }>> }

export const districtNotices = localStore<DistrictNotice[]>("eduease-district-notices-v1", () => [
  { id: "dn-1", title: "Winter timing from January 1", body: "Schools open at 8:30 AM and close at 1:30 PM until February 15. Please tell parents.", by: "Nadia Rehman", at: Date.now() - 26 * 3_600_000, readBy: { township: { name: "Rashid Mahmood", at: Date.now() - 20 * 3_600_000 } } },
]);
export const sendDistrictNotice = (title: string, body: string, by: string) =>
  districtNotices.update((all) => [{ id: `dn-${Date.now()}`, title: title.trim(), body: body.trim(), by, at: Date.now(), readBy: {} }, ...all]);
export const markNoticeRead = (id: string, school: SchoolId, name: string) =>
  districtNotices.update((all) => all.map((n) => (n.id === id && !n.readBy[school] ? { ...n, readBy: { ...n.readBy, [school]: { name, at: Date.now() } } } : n)));
