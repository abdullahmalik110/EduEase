"use client";

import { SECTIONS, TEACHERS, type Section } from "@/data/principal";
import { classAverage, schoolOf } from "@/lib/reducer";
import { useApp } from "@/lib/store";

/** The school's sections, with the live class filled in from today's register and the real marks. */
export function useSections(): Section[] {
  const { state } = useApp();
  const school = schoolOf(state);
  const marked = school.roster.filter((p) => state.register[p.id]);
  const here = marked.filter((p) => state.register[p.id] !== "absent").length;
  return SECTIONS[school.id].map((s) => (s.live ? {
    ...s, students: school.roster.length,
    attendance: marked.length ? Math.round((here / marked.length) * 100) : 0,
    average: classAverage(state.marks, school.roster) ?? 0,
  } : s));
}

export const teacherName = (schoolId: keyof typeof TEACHERS, id?: string) => TEACHERS[schoolId].find((t) => t.id === id)?.name ?? "Not assigned";
