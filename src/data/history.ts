import type { HistoryClaim } from "@/lib/crypto";
import type { StudentId } from "@/lib/types";

/** Everything here is invented. No real child or school record is described. */

export interface HistoryLine extends HistoryClaim {
  classLevel: number;
  /** A reason only the student sees. Never shown to a school, officer or employer. */
  privateReason?: string;
}

const KASUR_PRIMARY = "Govt. Primary School No. 2, Kasur";
const TOWNSHIP = "Govt. Boys High School, Township";
const GIRLS_PRIMARY = "Govt. Girls Primary School, Samanabad";
const GIRLS_HIGH = "Govt. Girls High School, Samanabad";
const COLLEGE = "Govt. Graduate College for Women, Samanabad";

const year = (subject: string, id: string, classLevel: number, session: string, school: string, district: string, result: string): HistoryLine =>
  ({ id, subject, kind: "year", classLevel, session, classLabel: `Class ${classLevel}`, school, district, result });

/** Oldest first. The current year is in progress, so it has no result yet. */
export const HISTORY: Record<StudentId, HistoryLine[]> = {
  hamza: [
    ...[1, 2, 3, 4, 5].map((c, i) => year("Hamza Tariq", `HH-${c}`, c, `${2018 + i}-${String(19 + i).slice(-2)}`, KASUR_PRIMARY, "Kasur", ["Passed, 74%", "Passed, 77%", "Passed, 79%", "Passed, 76%", "Passed, 80%"][i]!)),
    { id: "HH-T1", subject: "Hamza Tariq", kind: "transfer-out", classLevel: 5, session: "2022-23", classLabel: "After class 5", school: KASUR_PRIMARY, district: "Kasur", result: "Left with a school leaving certificate" },
    { id: "HH-T2", subject: "Hamza Tariq", kind: "transfer-in", classLevel: 6, session: "2023-24", classLabel: "Class 6", school: TOWNSHIP, district: "Lahore", result: "Admitted from Kasur" },
    ...[6, 7, 8].map((c, i) => year("Hamza Tariq", `HH-${c}`, c, `${2023 + i}-${String(24 + i).slice(-2)}`, TOWNSHIP, "Lahore", ["Passed, 78%", "Passed, 80%", "Passed, 81%"][i]!)),
    year("Hamza Tariq", "HH-9", 9, "2026-27", TOWNSHIP, "Lahore", "In progress"),
  ],
  ayesha: [
    ...[1, 2, 3, 4, 5].map((c, i) => year("Ayesha Siddiqui", `AH-${c}`, c, `${2014 + i}-${String(15 + i).slice(-2)}`, GIRLS_PRIMARY, "Lahore", ["Passed, 82%", "Passed, 85%", "Passed, 84%", "Passed, 88%", "Passed, 87%"][i]!)),
    { id: "AH-G", subject: "Ayesha Siddiqui", kind: "gap", classLevel: 5, session: "2019-20", classLabel: "No class this year", school: "", district: "Lahore", result: "No record for this year", privateReason: "Our family moved for a year while my father was ill." },
    ...[6, 7, 8, 9, 10].map((c, i) => year("Ayesha Siddiqui", `AH-${c}`, c, `${2020 + i}-${String(21 + i).slice(-2)}`, GIRLS_HIGH, "Lahore", ["Passed, 84%", "Passed, 86%", "Passed, 88%", "Passed, 89%", "Matric, Grade A+ (91%)"][i]!)),
    { id: "AH-T1", subject: "Ayesha Siddiqui", kind: "transfer-out", classLevel: 10, session: "2024-25", classLabel: "After matric", school: GIRLS_HIGH, district: "Lahore", result: "Left with a school leaving certificate" },
    { id: "AH-T2", subject: "Ayesha Siddiqui", kind: "transfer-in", classLevel: 11, session: "2025-26", classLabel: "FSc Part I", school: COLLEGE, district: "Lahore", result: "Admitted on the matric result" },
    { id: "AH-11", subject: "Ayesha Siddiqui", kind: "year", classLevel: 11, session: "2025-26", classLabel: "FSc Part I", school: COLLEGE, district: "Lahore", result: "Grade A+ (85%)" },
    { id: "AH-12", subject: "Ayesha Siddiqui", kind: "year", classLevel: 12, session: "2026-27", classLabel: "FSc Part II", school: COLLEGE, district: "Lahore", result: "In progress" },
  ],
};

/**
 * Students on the roll in each class across Lahore district, for one group that started class 1 together.
 * Invented for the demo. A pilot would count these from the signed year and transfer lines,
 * so a student who leaves one school and never joins another shows up as having left.
 */
export const DISTRICT_ROLL: { classLevel: number; students: number }[] = [
  { classLevel: 1, students: 1000 }, { classLevel: 2, students: 962 }, { classLevel: 3, students: 941 }, { classLevel: 4, students: 918 },
  { classLevel: 5, students: 890 }, { classLevel: 6, students: 731 }, { classLevel: 7, students: 702 }, { classLevel: 8, students: 676 },
  { classLevel: 9, students: 552 }, { classLevel: 10, students: 519 }, { classLevel: 11, students: 388 }, { classLevel: 12, students: 361 },
];

/** Schools a student can move to. The two demo schools can sign a student in; the others are invented and stand for the rest of the district. */
export const DESTINATIONS: { name: string; district: string; schoolId?: "township" | "samanabad" }[] = [
  { name: TOWNSHIP, district: "Lahore", schoolId: "township" },
  { name: COLLEGE, district: "Lahore", schoolId: "samanabad" },
  { name: "Govt. Boys High School, Model Town", district: "Lahore" },
  { name: "Govt. Girls High School, Shadbagh", district: "Lahore" },
  { name: "Govt. High School No. 1, Kasur", district: "Kasur" },
];
