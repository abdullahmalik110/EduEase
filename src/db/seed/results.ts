import type { DB } from "../index";
import { auditLog, certificates, results, subjects, verificationRequests } from "../schema";
import type { People } from "./people";

const SUBJECTS = [
  { code: "english", name: { en: "English", ur: "انگریزی" } },
  { code: "urdu", name: { en: "Urdu", ur: "اردو" } },
  { code: "maths", name: { en: "Maths", ur: "ریاضی" } },
  { code: "science", name: { en: "Science", ur: "سائنس" } },
  { code: "social", name: { en: "Social Studies", ur: "معاشرتی علوم" } },
] as const;
export type SubjectCode = (typeof SUBJECTS)[number]["code"];
export type SubjectIds = Record<SubjectCode, number>;

export function seedSubjects(db: DB): SubjectIds {
  return Object.fromEntries(SUBJECTS.map((s) => [s.code, db.insert(subjects).values(s).returning().get().id])) as SubjectIds;
}

export function seedResults(db: DB, people: People, subject: SubjectIds) {
  const teacher = people.users.teacher;
  const term = (studentId: number, classLevel: number, year: number, termNo: number, marks: Partial<Record<SubjectCode, number>>) => {
    for (const [code, value] of Object.entries(marks))
      db.insert(results)
        .values({
          studentId, classLevel, year, term: termNo, marks: value, total: 100,
          subjectId: subject[code as SubjectCode], status: "approved", uploadedBy: teacher,
        })
        .run();
  };
  term(people.ayesha, 5, 2025, 1, { english: 68, urdu: 78, maths: 61, science: 72, social: 74 });
  term(people.ayesha, 5, 2025, 2, { english: 72, urdu: 81, maths: 58, science: 77, social: 76 });
  term(people.ayesha, 6, 2026, 1, { english: 76, urdu: 84, maths: 55, science: 81, social: 79 });
  term(people.ayesha, 6, 2026, 2, { english: 79, urdu: 86, maths: 57, science: 84, social: 82 });
  term(people.bilal, 9, 2025, 1, { english: 62, urdu: 70, maths: 74, science: 71 });
  term(people.bilal, 9, 2025, 2, { english: 60, urdu: 69, maths: 78, science: 73 });
  term(people.bilal, 10, 2026, 1, { english: 64, urdu: 72, maths: 81, science: 76 });
  term(people.zara, 5, 2026, 1, { english: 58, urdu: 66, maths: 71, science: 60 });

  const award = (studentId: number, title: string, issuer: string, issuedOn: string) =>
    db.insert(certificates).values({ studentId, title, issuer, issuedOn, status: "approved", uploadedBy: teacher }).run();
  award(people.ayesha, "Science Fair, second place", "Demo Sunrise Public School", "2026-03-14");
  award(people.ayesha, "Full attendance, class 5", "Demo Sunrise Public School", "2025-12-05");
  award(people.bilal, "Basic computer skills", "Demo City Library", "2026-05-20");

  // One result still waiting, so the admin has something to check from the start.
  const waiting = db
    .insert(results)
    .values({ studentId: people.bilal, classLevel: 10, year: 2026, term: 2, subjectId: subject.maths, marks: 85, total: 100, uploadedBy: teacher })
    .returning()
    .get();
  db.insert(verificationRequests).values({ kind: "result", targetId: waiting.id, requestedBy: teacher }).run();
  db.insert(auditLog)
    .values({ actorId: teacher, actor: "Sana Malik (teacher)", action: "result.uploaded", entity: "result", entityId: waiting.id })
    .run();
}
