import type { SchoolId } from "@/lib/types";

/**
 * What a principal sees beyond one class: every section of the school and every teacher. All invented.
 * The section marked live is the one the rest of the demo uses, so its numbers come from the real register and marks.
 */

export interface Section { id: string; name: string; students: number; attendance: number; average: number; classTeacher: string; subjects: string[]; live?: boolean }
export interface Teacher { id: string; name: string; subjects: string[] }

const LOWER = ["Mathematics", "English", "Urdu", "General Science", "Islamiyat", "Social Studies", "Computer"];
const UPPER = ["Physics", "Chemistry", "Biology", "Mathematics", "English", "Urdu", "Islamiyat"];
const PREMED = ["Biology", "Chemistry", "Physics", "English", "Urdu", "Pakistan Studies"];
const PREENG = ["Mathematics", "Chemistry", "Physics", "English", "Urdu", "Pakistan Studies"];
const ICS = ["Computer Science", "Mathematics", "Physics", "English", "Urdu", "Pakistan Studies"];

const s = (id: string, name: string, students: number, attendance: number, average: number, classTeacher: string, subjects: string[], live = false): Section =>
  ({ id, name, students, attendance, average, classTeacher, subjects, live });

export const SECTIONS: Record<SchoolId, Section[]> = {
  township: [
    s("6a", "Class 6, A", 48, 94, 71, "t-imtiaz", LOWER), s("6b", "Class 6, B", 46, 91, 68, "t-waqas", LOWER),
    s("7a", "Class 7, A", 50, 89, 66, "t-zubair", LOWER), s("7b", "Class 7, B", 47, 81, 58, "t-rizwan", LOWER),
    s("8a", "Class 8, A", 52, 93, 70, "t-farhan", LOWER), s("8b", "Class 8, B", 49, 87, 63, "t-adeel", LOWER),
    s("9a", "Class 9, A", 6, 0, 0, "t-mat9", UPPER, true), s("9b", "Class 9, B", 51, 90, 64, "t-eng9", UPPER),
    s("10a", "Class 10, A", 45, 92, 69, "t-phy9", UPPER), s("10b", "Class 10, B", 44, 79, 54, "t-che9", UPPER),
  ],
  samanabad: [
    s("11pm-a", "FSc first year, Pre-Medical A", 62, 93, 72, "t-nadia", PREMED), s("11pm-b", "FSc first year, Pre-Medical B", 60, 88, 66, "t-che12", PREMED),
    s("11pe-a", "FSc first year, Pre-Engineering A", 55, 90, 68, "t-amna", PREENG), s("11ics", "ICS first year", 41, 84, 61, "t-saba", ICS),
    s("12pm-a", "FSc second year, Pre-Medical A", 6, 0, 0, "t-bio12", PREMED, true), s("12pm-b", "FSc second year, Pre-Medical B", 58, 91, 70, "t-phy12", PREMED),
    s("12pe-a", "FSc second year, Pre-Engineering A", 52, 80, 57, "t-eng12", PREENG),
  ],
};

export const TEACHERS: Record<SchoolId, Teacher[]> = {
  township: [
    { id: "t-mat9", name: "Naveed Akhtar", subjects: ["Mathematics"] }, { id: "t-phy9", name: "Asif Mehmood", subjects: ["Physics", "General Science"] },
    { id: "t-che9", name: "Kamran Ali", subjects: ["Chemistry", "General Science"] }, { id: "t-bio9", name: "Bilal Anwar", subjects: ["Biology", "General Science"] },
    { id: "t-eng9", name: "Shahid Iqbal", subjects: ["English"] }, { id: "t-urd9", name: "Tahir Abbas", subjects: ["Urdu"] },
    { id: "t-isl9", name: "Usman Ghani", subjects: ["Islamiyat"] }, { id: "t-zubair", name: "Zubair Hassan", subjects: ["General Science"] },
    { id: "t-rizwan", name: "Rizwan Haider", subjects: ["Social Studies", "Islamiyat"] }, { id: "t-adeel", name: "Adeel Ashraf", subjects: ["Computer"] },
    { id: "t-farhan", name: "Farhan Saeed", subjects: ["Mathematics"] }, { id: "t-imtiaz", name: "Imtiaz Ahmed", subjects: ["English"] },
    { id: "t-waqas", name: "Waqas Javed", subjects: ["Urdu", "Social Studies"] },
  ],
  samanabad: [
    { id: "t-bio12", name: "Rabia Aslam", subjects: ["Biology"] }, { id: "t-che12", name: "Farah Naz", subjects: ["Chemistry"] },
    { id: "t-phy12", name: "Hina Javed", subjects: ["Physics"] }, { id: "t-eng12", name: "Sadaf Malik", subjects: ["English"] },
    { id: "t-urd12", name: "Nasreen Akhtar", subjects: ["Urdu"] }, { id: "t-pak12", name: "Uzma Khalid", subjects: ["Pakistan Studies"] },
    { id: "t-nadia", name: "Nadia Perveen", subjects: ["Biology", "Chemistry"] }, { id: "t-amna", name: "Amna Rauf", subjects: ["Mathematics"] },
    { id: "t-saba", name: "Saba Kiran", subjects: ["Computer Science", "Mathematics"] },
  ],
};

/** Who teaches what at the start of the demo. Two slots are left open, so the principal has something to fill. */
export function defaultAssignments(school: SchoolId): Record<string, string> {
  const teachers = TEACHERS[school];
  const out: Record<string, string> = {};
  const load = new Map<string, number>();
  for (const sec of SECTIONS[school]) {
    for (const subject of sec.subjects) {
      // The least busy teacher of that subject.
      const can = teachers.filter((t) => t.subjects.includes(subject)).sort((a, b) => (load.get(a.id) ?? 0) - (load.get(b.id) ?? 0));
      if (can[0]) { out[`${sec.id}:${subject}`] = can[0].id; load.set(can[0].id, (load.get(can[0].id) ?? 0) + 1); }
    }
  }
  const open = school === "township" ? ["10b:Chemistry", "7b:Computer"] : ["11ics:Computer Science", "12pe-a:Mathematics"];
  for (const k of open) delete out[k];
  // The live class keeps the teachers the rest of the demo shows.
  if (school === "township") Object.assign(out, { "9a:Physics": "t-phy9", "9a:Chemistry": "t-che9", "9a:Biology": "t-bio9", "9a:Mathematics": "t-mat9", "9a:English": "t-eng9", "9a:Urdu": "t-urd9", "9a:Islamiyat": "t-isl9" });
  else Object.assign(out, { "12pm-a:Biology": "t-bio12", "12pm-a:Chemistry": "t-che12", "12pm-a:Physics": "t-phy12", "12pm-a:English": "t-eng12", "12pm-a:Urdu": "t-urd12", "12pm-a:Pakistan Studies": "t-pak12" });
  return out;
}

/** About six periods a week for each subject a teacher takes in one section. */
export const PERIODS_PER_SUBJECT = 6;
export const FULL_LOAD = 36;
