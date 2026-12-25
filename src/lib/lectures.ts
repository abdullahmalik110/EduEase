"use client";

import { localStore } from "./localStore";
import type { SchoolId } from "./types";

/** A lesson a teacher shares with the class: a short note, and a YouTube video if they have one. */
/** A short check after a lecture: one right option out of the ones given. */
export interface LectureQuestion { q: string; options: string[]; answer: number }
export interface Lecture { id: string; school: SchoolId; courseId: string; title: string; note: string; video?: string; by: string; at: number; questions?: LectureQuestion[] }

const DAY = 86_400_000;
const seed = (): Lecture[] => {
  const now = Date.now();
  return [
    { id: "lec-1", school: "township", courseId: "phy9", title: "Work and energy: the main formulas", note: "Work = force × distance. Power = work ÷ time. Learn the units: joule and watt. Try the exercise questions 1 to 6 before Thursday.", by: "Asif Mehmood", at: now - 2 * DAY,
      questions: [
        { q: "What is the unit of work?", options: ["Watt", "Joule", "Newton"], answer: 1 },
        { q: "Power is work divided by…", options: ["time", "distance", "force"], answer: 0 },
        { q: "A 10 N force moves a box 3 m. How much work is done?", options: ["13 J", "30 J", "3.3 J"], answer: 1 },
      ] },
    { id: "lec-2", school: "township", courseId: "mat9", title: "Coordinate geometry: distance formula", note: "Distance between two points = √((x2 − x1)² + (y2 − y1)²). Draw the points first, then use the formula.", by: "Naveed Akhtar", at: now - DAY },
    { id: "lec-3", school: "samanabad", courseId: "bio12", title: "Inheritance: Mendel's laws", note: "Law of segregation and law of independent assortment. Practise the 3:1 and 9:3:3:1 crosses.", by: "Rabia Aslam", at: now - DAY },
  ];
};

export const lectures = localStore<Lecture[]>("eduease-lectures-v1", seed);

/** Only a YouTube address is turned into a video, by its 11-character id. */
export function youTubeId(link: string): string | undefined {
  const m = link.trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})(?:[?&#].*)?$/);
  return m?.[1];
}

export const addLecture = (l: Omit<Lecture, "id" | "at">) => lectures.update((all) => [{ ...l, id: `lec-${Date.now()}`, at: Date.now() }, ...all]);
export const removeLecture = (id: string) => lectures.update((all) => all.filter((l) => l.id !== id));

/** Best quiz score by lecture, then by student. */
export const lectureScores = localStore<Record<string, Record<string, { got: number; of: number; at: number }>>>("eduease-lecture-scores-v1", () => ({}));
export function scoreLecture(l: Lecture, studentId: string, picks: number[]) {
  const qs = l.questions ?? [];
  const got = qs.filter((q, i) => picks[i] === q.answer).length;
  lectureScores.update((all) => {
    const before = all[l.id]?.[studentId];
    if (before && before.got >= got) return all;
    return { ...all, [l.id]: { ...all[l.id], [studentId]: { got, of: qs.length, at: Date.now() } } };
  });
  return got;
}
