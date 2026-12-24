import { and, eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { DB } from "@/db";
import { results, students, subjects, users } from "@/db/schema";
import { studentProfile, studentsForTeacher, uploadCertificate, uploadResult, verifiedScores } from "@/server/results";
import { actor, demoDb, errorCode } from "./helpers";

let db: DB;
beforeEach(() => {
  db = demoDb();
});
const idOf = (name: string) =>
  db.select({ id: students.id }).from(students).innerJoin(users, eq(users.id, students.userId)).where(eq(users.name, name)).get()!.id;
const input = (studentId: number) => ({
  studentId, subjectId: db.select().from(subjects).get()!.id, classLevel: 6, year: 2026, term: 3, marks: 100, total: 100,
});

describe("who can see a student", () => {
  it("lets students see only themselves", () => {
    const ayesha = actor(db, "student", "student");
    expect(studentProfile(db, ayesha, ayesha.studentId).name).toBe("Ayesha Khan");
    expect(errorCode(() => studentProfile(db, ayesha, idOf("Bilal Ahmed")))).toBe("notFound");
  });
  it("limits teachers to their own school, and unverified teachers to nobody", () => {
    const sana = actor(db, "teacher", "teacher");
    expect(studentsForTeacher(db, sana).map((s) => s.name)).not.toContain("Omar Siddiqui");
    expect(errorCode(() => studentProfile(db, sana, idOf("Omar Siddiqui")))).toBe("notFound");
    const farhan = actor(db, "new.teacher", "teacher");
    expect(studentsForTeacher(db, farhan)).toEqual([]);
    expect(errorCode(() => uploadResult(db, farhan, input(idOf("Ayesha Khan"))))).toBe("teacherNotVerified");
  });
  it("does not open profiles to an admin", () => {
    expect(errorCode(() => studentProfile(db, actor(db, "admin", "admin"), idOf("Ayesha Khan")))).toBe("notFound");
  });
});

describe("uploading", () => {
  it("keeps a new result out of the average until it is approved", () => {
    const id = idOf("Ayesha Khan");
    const before = verifiedScores(db, id);
    expect(before.average).toBe(78); // (79+86+57+84+82)/5 = 77.6
    uploadResult(db, actor(db, "teacher", "teacher"), input(id));
    expect(verifiedScores(db, id)).toEqual(before);
    db.update(results).set({ status: "approved" }).where(eq(results.studentId, id)).run();
    // Only English changes, from 79 to 100. The other four subjects still count.
    expect(verifiedScores(db, id).average).toBe(82);
  });
  it("refuses impossible marks, future years and duplicates", () => {
    const sana = actor(db, "teacher", "teacher");
    const good = input(idOf("Ayesha Khan"));
    expect(errorCode(() => uploadResult(db, sana, { ...good, marks: 101 }))).toBe("badMarks");
    expect(errorCode(() => uploadResult(db, sana, { ...good, marks: -1 }))).toBe("badMarks");
    expect(errorCode(() => uploadResult(db, sana, { ...good, year: 2999 }))).toBe("missingFields");
    uploadResult(db, sana, good);
    expect(errorCode(() => uploadResult(db, sana, good))).toBe("duplicateResult");
    db.update(results).set({ status: "rejected" }).where(and(eq(results.studentId, good.studentId), eq(results.term, 3))).run();
    expect(errorCode(() => uploadResult(db, sana, good))).toBe("no error");
  });
  it("refuses a certificate dated in the future", () => {
    const sana = actor(db, "teacher", "teacher");
    const cert = { studentId: idOf("Ayesha Khan"), title: "A", issuer: "B" };
    expect(errorCode(() => uploadCertificate(db, sana, { ...cert, issuedOn: "2999-01-01" }))).toBe("badDate");
    expect(errorCode(() => uploadCertificate(db, sana, { ...cert, issuedOn: "2026-02-01" }))).toBe("no error");
  });
});
