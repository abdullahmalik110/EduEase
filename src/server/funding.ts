import { and, asc, desc, eq } from "drizzle-orm";
import type { DB } from "@/db";
import { applications, eligibilityRules, regions, schemes, schools, students, users } from "@/db/schema";
import { checkRules, type Facts } from "@/lib/eligibility";
import { AppError } from "@/lib/errors";
import { audit } from "./audit";
import type { AdminActor, StudentActor } from "./auth";
import { consentState } from "./consent";
import { verifiedScores } from "./results";

export const REASON_MIN = 5;
export const TEXT_MAX = 1000;

/** Deadlines are whole days in Pakistan time. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());

export function factsFor(db: DB, studentId: number): Facts {
  const row = db
    .select({ student: students, school: schools, district: regions })
    .from(students)
    .innerJoin(schools, eq(schools.id, students.schoolId))
    .innerJoin(regions, eq(regions.id, schools.regionId))
    .where(eq(students.id, studentId))
    .get()!;
  const province = db.select().from(regions).where(eq(regions.id, row.district.parentId!)).get()!;
  return {
    average: verifiedScores(db, studentId).average,
    classLevel: row.student.classLevel,
    familyIncome: row.student.familyIncome,
    gender: row.student.gender,
    province: province.code,
    schoolVerified: row.school.status === "approved",
  };
}

const rulesFor = (db: DB, schemeId: number) =>
  db.select().from(eligibilityRules).where(eq(eligibilityRules.schemeId, schemeId)).orderBy(asc(eligibilityRules.id)).all();

const ORDER = { eligible: 0, missing: 1, not_eligible: 2 } as const;

export function schemesFor(db: DB, actor: StudentActor) {
  const facts = factsFor(db, actor.studentId);
  const mine = db.select().from(applications).where(eq(applications.studentId, actor.studentId)).all();
  return db
    .select()
    .from(schemes)
    .orderBy(asc(schemes.deadline))
    .all()
    .map((scheme) => ({
      scheme,
      ...checkRules(rulesFor(db, scheme.id), facts),
      closed: scheme.deadline < today(),
      application: mine.find((a) => a.schemeId === scheme.id) ?? null,
    }))
    .sort((a, b) => ORDER[a.verdict] - ORDER[b.verdict]);
}

export function apply(db: DB, actor: StudentActor, schemeId: number, statement: string) {
  if (!statement.trim()) throw new AppError("missingFields");
  if (statement.length > TEXT_MAX) throw new AppError("tooLong");
  db.transaction((tx) => {
    const found = schemesFor(tx as unknown as DB, actor).find((s) => s.scheme.id === schemeId);
    if (!found) throw new AppError("notFound");
    if (found.application) throw new AppError("alreadyApplied");
    if (found.closed) throw new AppError("closed");
    if (consentState(tx as unknown as DB, actor.studentId).state !== "granted") throw new AppError("consentNeeded");
    if (found.verdict !== "eligible") throw new AppError("notEligible");
    const row = tx
      .insert(applications)
      .values({ schemeId, studentId: actor.studentId, statement: statement.trim(), snapshot: found.checks })
      .returning()
      .get();
    audit(tx, { actor, action: "application.submitted", entity: "application", entityId: row.id });
  });
}

/** `_admin` is unused on purpose: asking for one makes it impossible to call this for anyone else. */
export function listApplications(db: DB, _admin: AdminActor) {
  const rows = db
    .select({ application: applications, scheme: schemes, studentName: users.name })
    .from(applications)
    .innerJoin(schemes, eq(schemes.id, applications.schemeId))
    .innerJoin(students, eq(students.id, applications.studentId))
    .innerJoin(users, eq(users.id, students.userId))
    .orderBy(desc(applications.id))
    .all();
  return {
    pending: rows.filter((r) => r.application.status === "pending").reverse(), // oldest first
    decided: rows.filter((r) => r.application.status !== "pending"),
  };
}

export function applicationForAdmin(db: DB, admin: AdminActor, id: number) {
  const { pending, decided } = listApplications(db, admin);
  const row = [...pending, ...decided].find((r) => r.application.id === id);
  if (!row) return null;
  const { studentId, schemeId } = row.application;
  const consent = consentState(db, studentId).state === "granted";
  const student = db
    .select({ classLevel: students.classLevel, school: schools.name })
    .from(students)
    .innerJoin(schools, eq(schools.id, students.schoolId))
    .where(eq(students.id, studentId))
    .get()!;
  return {
    ...row,
    student,
    consent,
    // Without consent in force, the admin sees that there is an application but none of the child's details.
    scores: consent ? verifiedScores(db, studentId).latest : [],
    stillEligible: checkRules(rulesFor(db, schemeId), factsFor(db, studentId)).verdict === "eligible",
  };
}

export type Decision = "approved" | "rejected";
export function parseDecision(value: string): Decision {
  if (value !== "approved" && value !== "rejected") throw new AppError("missingFields");
  return value;
}
export function checkReason(reason: string) {
  const text = reason.trim();
  if (text.length < REASON_MIN) throw new AppError("reasonNeeded");
  if (text.length > TEXT_MAX) throw new AppError("tooLong");
  return text;
}

export function decideApplication(db: DB, admin: AdminActor, id: number, decision: Decision, reason: string) {
  const decisionReason = checkReason(reason);
  db.transaction((tx) => {
    const row = tx.select().from(applications).where(eq(applications.id, id)).get();
    if (!row) throw new AppError("notFound");
    if (decision === "approved" && consentState(tx as unknown as DB, row.studentId).state !== "granted")
      throw new AppError("consentNeeded");
    const changed = tx
      .update(applications)
      .set({ status: decision, decidedBy: admin.id, decisionReason, decidedAt: new Date() })
      .where(and(eq(applications.id, id), eq(applications.status, "pending")))
      .run();
    if (changed.changes === 0) throw new AppError("alreadyDecided");
    audit(tx, { actor: admin, action: `application.${decision}`, entity: "application", entityId: id, reason: decisionReason });
  });
}
