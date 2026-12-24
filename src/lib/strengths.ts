import { SCHOOLS } from "@/data/schools";
import type { Mark, Student, StrengthArea } from "./types";

/**
 * What a student is good at, read only from verified records: marks, results, supervised quizzes, certificates and attendance.
 * It is not a test score or an intelligence level. There is no single number and no ranking between children:
 * each area says what the records show, with the proof beside it, and an area with little proof simply says so.
 */
export const STRENGTHS: Record<StrengthArea, { label: string; subjects: RegExp; proof: RegExp }> = {
  science: { label: "Science and Maths", subjects: /physics|chemistry|biology|math|science|computer/i, proof: /science|math|olympiad|stem|physics|chemistry|biology/i },
  language: { label: "Languages and speaking", subjects: /english|urdu|punjabi|arabic|language/i, proof: /debate|essay|speech|poetry|writing|urdu|english|quran recitation/i },
  digital: { label: "Digital skills", subjects: /computer|\bict\b/i, proof: /digital|computer|coding|python|\bict\b|software|\bapps?\b|\bweb\b/i },
  service: { label: "Helping and leading", subjects: /^$/, proof: /volunteer|tutor|lead|prefect|captain|scout|community|mentor|monitor|helper/i },
  steady: { label: "Steady effort", subjects: /^$/, proof: /^$/ },
};
export const STRENGTH_AREAS = Object.keys(STRENGTHS) as StrengthArea[];

/** 0 means the records don't show it yet, which is never shown to anyone but the student. */
export const LEVELS = ["Not shown yet", "Growing", "Strong", "Standout"] as const;
/** The level a scholarship or job can ask for. */
export const STRONG = 2;

export interface Strength { area: StrengthArea; label: string; level: number; proof: string[] }

const fromPercent = (p: number) => (p >= 88 ? 3 : p >= 75 ? 2 : p >= 55 ? 1 : 0);
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

function subjectOf(courseId: string) {
  for (const school of Object.values(SCHOOLS)) {
    const course = school.courses.find((c) => c.id === courseId);
    if (course) return course.subject;
  }
  return "";
}

/** Every area for one student, with the records that show it. Pass the published marks so class tests count too. */
export function strengthsOf(student: Student, marks: Mark[] = []): Strength[] {
  const mine = marks.filter((m) => m.personId === student.id);
  return STRENGTH_AREAS.map((area): Strength => {
    const { label, subjects, proof } = STRENGTHS[area];
    if (area === "steady") {
      return { area, label, level: student.attendance >= 95 ? 3 : student.attendance >= 85 ? 2 : student.attendance >= 70 ? 1 : 0, proof: [`${student.attendance}% attendance this session`] };
    }
    const evidence: string[] = [];
    const percents: number[] = [];
    // Class tests, by subject.
    const bySubject = new Map<string, number[]>();
    for (const m of mine) {
      const subject = subjectOf(m.courseId);
      if (subjects.test(subject)) bySubject.set(subject, [...(bySubject.get(subject) ?? []), (m.got / m.of) * 100]);
    }
    for (const [subject, list] of bySubject) {
      const average = Math.round(mean(list));
      percents.push(average);
      evidence.push(`${subject} tests, ${average}% average`);
    }
    if (area === "science" && student.sciencePercent > 0) {
      percents.push(student.sciencePercent);
      evidence.push(`Science marks, ${student.sciencePercent}%`);
    }
    // Results and supervised quizzes whose title names a subject of this area.
    for (const r of student.records) {
      if ((r.kind === "exam" || r.kind === "quiz") && r.percent !== undefined && subjects.test(r.title)) {
        percents.push(r.percent);
        evidence.push(`${r.title}, ${r.percent}%`);
      }
    }
    const certificates = student.records.filter((r) => r.kind === "certificate" && proof.test(`${r.title} ${r.result}`));
    // Certificates first: they are the proof a student is proudest of, and the list is cut at four.
    evidence.unshift(...certificates.map((r) => r.title));
    const base = percents.length ? fromPercent(mean(percents)) : 0;
    // Each certificate in the area lifts it one step. A certificate alone already shows the area is strong.
    const level = Math.min(3, base === 0 && certificates.length ? 1 + certificates.length : base + certificates.length);
    return { area, label, level, proof: evidence.slice(0, 4) };
  });
}

export const levelsOf = (student: Student, marks: Mark[] = []) =>
  Object.fromEntries(strengthsOf(student, marks).map((s) => [s.area, s.level])) as Record<StrengthArea, number>;

/** The strengths an employer may see: Strong or above only, so a weak area never follows a student into a job application. */
export const shareable = (student: Student, marks: Mark[] = []) =>
  strengthsOf(student, marks).filter((s) => s.level >= STRONG).map((s) => `${s.label}: ${LEVELS[s.level]}`);
