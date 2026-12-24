import { and, asc, desc, eq, ne } from "drizzle-orm";
import type { DB } from "@/db";
import { certificates, results, schools, students, subjects, teachers, users, verificationRequests, type L10n, type VerifyKind } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { audit } from "./audit";
import type { Actor, TeacherActor } from "./auth";

export type SubjectScore = { subject: L10n; code: string; percent: number };
export type TermScore = { classLevel: number; year: number; term: number; percent: number };

const percent = (marks: number, total: number) => Math.round((marks / total) * 100);

/** Students see themselves. Verified teachers see students at their own school. No one else gets a profile. */
export function assertCanSeeStudent(db: DB, actor: Actor, studentId: number) {
  const student = db.select().from(students).where(eq(students.id, studentId)).get();
  const allowed =
    student &&
    ((actor.role === "student" && actor.studentId === studentId) ||
      (actor.role === "teacher" && actor.verified && actor.schoolId === student.schoolId));
  // The same answer for "not yours" and "does not exist", so record numbers reveal nothing.
  if (!allowed) throw new AppError("notFound");
}

const inOrder = [asc(results.year), asc(results.term)] as const;

/** Averages use only results an admin has approved. */
export function verifiedScores(db: DB, studentId: number): { terms: TermScore[]; latest: SubjectScore[]; average: number | null } {
  const rows = db
    .select({ result: results, subject: subjects })
    .from(results)
    .innerJoin(subjects, eq(subjects.id, results.subjectId))
    .where(and(eq(results.studentId, studentId), eq(results.status, "approved")))
    .orderBy(...inOrder, asc(subjects.id))
    .all();
  const byTerm = Map.groupBy(rows, (r) => `${r.result.year}-${r.result.term}`);
  const terms = [...byTerm.values()].map((group) => {
    const { classLevel, year, term } = group[0]!.result;
    const marks = group.reduce((sum, r) => sum + r.result.marks, 0);
    const total = group.reduce((sum, r) => sum + r.result.total, 0);
    return { classLevel, year, term, percent: percent(marks, total) };
  });
  // The newest approved mark in each subject. Using the newest term alone would let
  // one early subject stand in for the whole average.
  const newest = new Map(rows.map((r) => [r.subject.id, r]));
  const latest = [...newest.values()]
    .sort((a, b) => a.subject.id - b.subject.id)
    .map((r) => ({ subject: r.subject.name, code: r.subject.code, exact: (r.result.marks / r.result.total) * 100 }));
  return {
    terms,
    latest: latest.map(({ exact, ...s }) => ({ ...s, percent: Math.round(exact) })),
    average: latest.length ? Math.round(latest.reduce((sum, s) => sum + s.exact, 0) / latest.length) : null,
  };
}

/** Why an admin approved or rejected something, for the people it affects. */
function decisionReason(db: DB, kind: VerifyKind, targetId: number): string | null {
  const request = db
    .select({ reason: verificationRequests.reason })
    .from(verificationRequests)
    .where(and(eq(verificationRequests.kind, kind), eq(verificationRequests.targetId, targetId)))
    .orderBy(desc(verificationRequests.id))
    .get();
  return request?.reason ?? null;
}

/** For a teacher who cannot work yet: what was rejected and why. Empty while checks are still open. */
export function rejectionsFor(db: DB, actor: TeacherActor): string[] {
  const teacher = db.select().from(teachers).where(eq(teachers.id, actor.teacherId)).get();
  const school = db.select().from(schools).where(eq(schools.id, actor.schoolId)).get();
  return [
    teacher?.status === "rejected" ? decisionReason(db, "teacher", actor.teacherId) : null,
    school?.status === "rejected" ? decisionReason(db, "school", actor.schoolId) : null,
  ].filter((reason) => reason !== null);
}

export function studentProfile(db: DB, actor: Actor, studentId: number) {
  assertCanSeeStudent(db, actor, studentId);
  const student = db
    .select({ name: users.name, classLevel: students.classLevel, school: schools.name })
    .from(students)
    .innerJoin(users, eq(users.id, students.userId))
    .innerJoin(schools, eq(schools.id, students.schoolId))
    .where(eq(students.id, studentId))
    .get()!;
  const all = db
    .select({ result: results, subject: subjects.name })
    .from(results)
    .innerJoin(subjects, eq(subjects.id, results.subjectId))
    .where(eq(results.studentId, studentId))
    .orderBy(desc(results.year), desc(results.term), asc(subjects.id), asc(results.id))
    .all();
  const awards = db.select().from(certificates).where(eq(certificates.studentId, studentId)).orderBy(desc(certificates.issuedOn)).all();
  return {
    ...student,
    ...verifiedScores(db, studentId),
    results: all.map((r) => ({ ...r, reason: r.result.status === "rejected" ? decisionReason(db, "result", r.result.id) : null })),
    certificates: awards.map((c) => ({ ...c, reason: c.status === "rejected" ? decisionReason(db, "certificate", c.id) : null })),
  };
}

export function studentsForTeacher(db: DB, actor: TeacherActor) {
  if (!actor.verified) return [];
  return db
    .select({ id: students.id, name: users.name, classLevel: students.classLevel })
    .from(students)
    .innerJoin(users, eq(users.id, students.userId))
    .where(eq(students.schoolId, actor.schoolId))
    .orderBy(asc(students.classLevel), asc(users.name))
    .all()
    .map((s) => ({ ...s, average: verifiedScores(db, s.id).average }));
}

const whole = (n: number | null, min: number, max: number): n is number => n !== null && Number.isInteger(n) && n >= min && n <= max;

function assertCanUpload(db: DB, actor: TeacherActor, studentId: number) {
  if (!actor.verified) throw new AppError("teacherNotVerified");
  assertCanSeeStudent(db, actor, studentId);
}

export type ResultInput = {
  studentId: number;
  subjectId: number | null;
  classLevel: number | null;
  year: number | null;
  term: number | null;
  marks: number | null;
  total: number | null;
};

export function uploadResult(db: DB, actor: TeacherActor, input: ResultInput) {
  assertCanUpload(db, actor, input.studentId);
  const { studentId, subjectId, classLevel, year, term, marks, total } = input;
  if (subjectId === null || !whole(classLevel, 1, 12) || !whole(year, 2000, new Date().getFullYear()) || !whole(term, 1, 3))
    throw new AppError("missingFields");
  if (marks === null || total === null || total <= 0 || total > 1000 || marks < 0 || marks > total) throw new AppError("badMarks");

  db.transaction((tx) => {
    if (!tx.select().from(subjects).where(eq(subjects.id, subjectId)).get()) throw new AppError("missingFields");
    // A rejected result may be corrected and sent again; anything else counts as already there.
    const same = and(
      eq(results.studentId, studentId),
      eq(results.subjectId, subjectId),
      eq(results.year, year),
      eq(results.term, term),
      ne(results.status, "rejected"),
    );
    if (tx.select().from(results).where(same).get()) throw new AppError("duplicateResult");
    const row = tx
      .insert(results)
      .values({ studentId, subjectId, classLevel, year, term, marks, total, uploadedBy: actor.id })
      .returning()
      .get();
    tx.insert(verificationRequests).values({ kind: "result", targetId: row.id, requestedBy: actor.id }).run();
    audit(tx, { actor, action: "result.uploaded", entity: "result", entityId: row.id });
  });
}

export function uploadCertificate(db: DB, actor: TeacherActor, input: { studentId: number; title: string; issuer: string; issuedOn: string }) {
  assertCanUpload(db, actor, input.studentId);
  const { studentId, title, issuer, issuedOn } = input;
  if (!title || !issuer) throw new AppError("missingFields");
  if (title.length > 120 || issuer.length > 120) throw new AppError("tooLong");
  const date = /^\d{4}-\d{2}-\d{2}$/.test(issuedOn) ? new Date(issuedOn) : null;
  if (!date || Number.isNaN(date.getTime()) || date > new Date()) throw new AppError("badDate");
  db.transaction((tx) => {
    const row = tx.insert(certificates).values({ studentId, title, issuer, issuedOn, uploadedBy: actor.id }).returning().get();
    tx.insert(verificationRequests).values({ kind: "certificate", targetId: row.id, requestedBy: actor.id }).run();
    audit(tx, { actor, action: "certificate.uploaded", entity: "certificate", entityId: row.id });
  });
}
