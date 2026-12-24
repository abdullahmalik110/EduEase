import { and, asc, eq } from "drizzle-orm";
import type { DB } from "@/db";
import {
  certificates, regions, results, schools, students, subjects, teachers, users, verificationRequests, type L10n, type VerifyKind,
} from "@/db/schema";
import { AppError } from "@/lib/errors";
import { audit } from "./audit";
import type { AdminActor } from "./auth";
import { checkReason, type Decision } from "./funding";

/** What the admin needs to check one request, and nothing more about the child or teacher. */
export type CheckDetails =
  | { kind: "school"; name: string; registrationNo: string; district: L10n }
  | { kind: "teacher"; name: string; email: string; school: string; schoolApproved: boolean }
  | { kind: "result"; student: string; school: string; subject: L10n; classLevel: number; year: number; term: number; marks: number; total: number }
  | { kind: "certificate"; student: string; school: string; title: string; issuer: string; issuedOn: string };

function details(db: DB, kind: VerifyKind, targetId: number): CheckDetails | null {
  switch (kind) {
    case "school": {
      const row = db.select({ s: schools, district: regions.name }).from(schools).innerJoin(regions, eq(regions.id, schools.regionId)).where(eq(schools.id, targetId)).get();
      return row ? { kind, name: row.s.name, registrationNo: row.s.registrationNo, district: row.district } : null;
    }
    case "teacher": {
      const row = db
        .select({ name: users.name, email: users.email, school: schools.name, status: schools.status })
        .from(teachers)
        .innerJoin(users, eq(users.id, teachers.userId))
        .innerJoin(schools, eq(schools.id, teachers.schoolId))
        .where(eq(teachers.id, targetId))
        .get();
      return row ? { kind, name: row.name, email: row.email, school: row.school, schoolApproved: row.status === "approved" } : null;
    }
    case "result": {
      const row = db
        .select({ r: results, student: users.name, school: schools.name, subject: subjects.name })
        .from(results)
        .innerJoin(subjects, eq(subjects.id, results.subjectId))
        .innerJoin(students, eq(students.id, results.studentId))
        .innerJoin(users, eq(users.id, students.userId))
        .innerJoin(schools, eq(schools.id, students.schoolId))
        .where(eq(results.id, targetId))
        .get();
      if (!row) return null;
      const { classLevel, year, term, marks, total } = row.r;
      return { kind, student: row.student, school: row.school, subject: row.subject, classLevel, year, term, marks, total };
    }
    case "certificate": {
      const row = db
        .select({ c: certificates, student: users.name, school: schools.name })
        .from(certificates)
        .innerJoin(students, eq(students.id, certificates.studentId))
        .innerJoin(users, eq(users.id, students.userId))
        .innerJoin(schools, eq(schools.id, students.schoolId))
        .where(eq(certificates.id, targetId))
        .get();
      return row ? { kind, student: row.student, school: row.school, title: row.c.title, issuer: row.c.issuer, issuedOn: row.c.issuedOn } : null;
    }
  }
}

export function pendingChecks(db: DB, _admin: AdminActor) {
  return db
    .select({ request: verificationRequests, sentBy: users.name })
    .from(verificationRequests)
    .innerJoin(users, eq(users.id, verificationRequests.requestedBy))
    .where(eq(verificationRequests.status, "pending"))
    .orderBy(asc(verificationRequests.id))
    .all()
    .flatMap(({ request, sentBy }) => {
      const found = details(db, request.kind, request.targetId);
      return found ? [{ id: request.id, createdAt: request.createdAt, sentBy, details: found }] : [];
    });
}

const TARGET = { school: schools, teacher: teachers, result: results, certificate: certificates } as const;

export function decideVerification(db: DB, admin: AdminActor, id: number, decision: Decision, reasonText: string) {
  const reason = checkReason(reasonText);
  db.transaction((tx) => {
    const request = tx.select().from(verificationRequests).where(eq(verificationRequests.id, id)).get();
    if (!request) throw new AppError("notFound");
    const changed = tx
      .update(verificationRequests)
      .set({ status: decision, decidedBy: admin.id, reason, decidedAt: new Date() })
      .where(and(eq(verificationRequests.id, id), eq(verificationRequests.status, "pending")))
      .run();
    if (changed.changes === 0) throw new AppError("alreadyDecided");
    const table = TARGET[request.kind];
    tx.update(table).set({ status: decision }).where(eq(table.id, request.targetId)).run();
    audit(tx, { actor: admin, action: `verification.${decision}`, entity: request.kind, entityId: request.targetId, reason });
  });
}
