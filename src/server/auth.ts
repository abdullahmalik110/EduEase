import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import type { DB } from "@/db";
import { regions, schools, sessions, students, teachers, users, verificationRequests, type Role } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/password";
import { audit } from "./audit";

export const SESSION_DAYS = 7;

type Base = { id: number; name: string; email: string };
export type StudentActor = Base & { role: "student"; studentId: number; schoolId: number; classLevel: number };
export type TeacherActor = Base & { role: "teacher"; teacherId: number; schoolId: number; verified: boolean };
export type AdminActor = Base & { role: "admin" };
export type Actor = StudentActor | TeacherActor | AdminActor;
export type ActorOf<R extends Role> = Extract<Actor, { role: R }>;

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; until: number }>();
// Checked when the email is unknown, so both cases take the same time.
const DUMMY_HASH = hashPassword("not a real password");

export function login(db: DB, email: string, password: string) {
  const key = email.trim().toLowerCase();
  const recent = failures.get(key);
  if (recent && recent.until > Date.now() && recent.count >= MAX_FAILURES) throw new AppError("tooManyTries");

  const user = db.select().from(users).where(eq(users.email, key)).get();
  const ok = verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    const count = recent && recent.until > Date.now() ? recent.count + 1 : 1;
    failures.set(key, { count, until: Date.now() + WINDOW_MS });
    throw new AppError("badLogin");
  }
  failures.delete(key);
  return startSession(db, user.id);
}

export function startSession(db: DB, userId: number) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  db.delete(sessions).where(lt(sessions.expiresAt, new Date())).run();
  db.insert(sessions).values({ tokenHash: sha256(token), userId, expiresAt }).run();
  return { token, expiresAt };
}

export function endSession(db: DB, token: string) {
  db.delete(sessions).where(eq(sessions.tokenHash, sha256(token))).run();
}

export function actorFromToken(db: DB, token: string): Actor | null {
  const row = db
    .select({ user: users, student: students, teacher: teachers, schoolStatus: schools.status })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .leftJoin(students, eq(students.userId, users.id))
    .leftJoin(teachers, eq(teachers.userId, users.id))
    .leftJoin(schools, eq(schools.id, teachers.schoolId))
    .where(and(eq(sessions.tokenHash, sha256(token)), gt(sessions.expiresAt, new Date())))
    .get();
  if (!row) return null;
  const base = { id: row.user.id, name: row.user.name, email: row.user.email };
  if (row.student) {
    const { id, schoolId, classLevel } = row.student;
    return { ...base, role: "student", studentId: id, schoolId, classLevel };
  }
  if (row.teacher) {
    const { id, schoolId, status } = row.teacher;
    const verified = status === "approved" && row.schoolStatus === "approved";
    return { ...base, role: "teacher", teacherId: id, schoolId, verified };
  }
  return row.user.role === "admin" ? { ...base, role: "admin" } : null;
}

export type TeacherSignup = {
  name: string;
  email: string;
  password: string;
  /** Either an existing school, or the details of a new one. */
  schoolId: number | null;
  newSchool: { name: string; registrationNo: string; regionId: number } | null;
};

/** The account works straight away, but can do nothing with student data until an admin verifies it. */
export function registerTeacher(db: DB, input: TeacherSignup): number {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) throw new AppError("missingFields");
  if (name.length > 80 || email.length > 120) throw new AppError("tooLong");
  if (input.password.length < 8) throw new AppError("weakPassword");

  return db.transaction((tx) => {
    if (tx.select().from(users).where(eq(users.email, email)).get()) throw new AppError("emailTaken");
    const { id: userId } = tx
      .insert(users)
      .values({ email, name, role: "teacher", passwordHash: hashPassword(input.password) })
      .returning()
      .get();
    const actor = { id: userId, name, role: "teacher" as const };

    let schoolId = input.schoolId;
    if (input.newSchool) {
      const { regionId } = input.newSchool;
      const schoolName = input.newSchool.name.trim();
      const registrationNo = input.newSchool.registrationNo.trim();
      const region = tx.select().from(regions).where(eq(regions.id, regionId)).get();
      if (!schoolName || !registrationNo || region?.kind !== "district") throw new AppError("missingFields");
      if (schoolName.length > 120 || registrationNo.length > 40) throw new AppError("tooLong");
      if (tx.select().from(schools).where(eq(schools.registrationNo, registrationNo)).get())
        throw new AppError("registrationTaken");
      schoolId = tx.insert(schools).values({ name: schoolName, registrationNo, regionId }).returning().get().id;
      tx.insert(verificationRequests).values({ kind: "school", targetId: schoolId, requestedBy: userId }).run();
      audit(tx, { actor, action: "school.registered", entity: "school", entityId: schoolId });
    } else if (!schoolId || !tx.select().from(schools).where(eq(schools.id, schoolId)).get()) {
      throw new AppError("missingFields");
    }

    const teacher = tx.insert(teachers).values({ userId, schoolId: schoolId! }).returning().get();
    tx.insert(verificationRequests).values({ kind: "teacher", targetId: teacher.id, requestedBy: userId }).run();
    audit(tx, { actor, action: "teacher.registered", entity: "teacher", entityId: teacher.id });
    return userId;
  });
}
