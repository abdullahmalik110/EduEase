import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { DB } from "@/db";
import { auditLog, regions, schools, students, verificationRequests } from "@/db/schema";
import { ERROR_CODES } from "@/lib/errors";
import { actorFromToken, endSession, login, registerTeacher, startSession } from "@/server/auth";
import { answerConsent, consentByToken, consentState, requestConsent } from "@/server/consent";
import en from "../messages/en.json";
import ur from "../messages/ur.json";
import { actor, demoDb, errorCode } from "./helpers";

let db: DB;
beforeEach(() => {
  db = demoDb();
});

const keys = (value: object, prefix = ""): string[] =>
  Object.entries(value).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
const placeholders = (value: object): string[] =>
  Object.values(value).flatMap((v) => (typeof v === "object" ? placeholders(v) : [(v.match(/\{\w+/g) ?? []).sort().join()]));

describe("translations", () => {
  it("has the same keys and placeholders in Urdu and English", () => {
    expect(keys(ur)).toEqual(keys(en));
    expect(placeholders(ur)).toEqual(placeholders(en));
  });
  it("has a message for every error", () => {
    expect(Object.keys(en.errors).sort()).toEqual([...ERROR_CODES].sort());
  });
});

describe("login", () => {
  it("opens and closes a session", () => {
    const { token } = login(db, " Student@demo.eduease.pk ", "demo1234");
    expect(actorFromToken(db, token)).toMatchObject({ role: "student", name: "Ayesha Khan" });
    endSession(db, token);
    expect(actorFromToken(db, token)).toBeNull();
  });
  it("gives the same error for a wrong password and an unknown email", () => {
    expect(errorCode(() => login(db, "student@demo.eduease.pk", "nope"))).toBe("badLogin");
    expect(errorCode(() => login(db, "nobody@demo.eduease.pk", "nope"))).toBe("badLogin");
  });
  it("blocks guessing after ten wrong tries, even with the right password", () => {
    for (let i = 0; i < 10; i++) errorCode(() => login(db, "admin@demo.eduease.pk", "nope"));
    expect(errorCode(() => login(db, "admin@demo.eduease.pk", "demo1234"))).toBe("tooManyTries");
  });
});

describe("teacher registration", () => {
  const base = { name: "New Person", email: "new@example.com", password: "longenough" };
  it("starts unverified, with a new school also waiting", () => {
    const district = db.select().from(regions).where(eq(regions.kind, "district")).get()!;
    const before = db.select().from(verificationRequests).all().length;
    const id = registerTeacher(db, { ...base, schoolId: null, newSchool: { name: "A", registrationNo: "B", regionId: district.id } });
    expect(actorFromToken(db, startSession(db, id).token)).toMatchObject({ role: "teacher", verified: false });
    expect(db.select().from(verificationRequests).all().length).toBe(before + 2);
  });
  it("leaves nothing behind when the school details are wrong", () => {
    const country = db.select().from(regions).where(eq(regions.kind, "country")).get()!;
    const input = { ...base, schoolId: null, newSchool: { name: "A", registrationNo: "B", regionId: country.id } };
    expect(errorCode(() => registerTeacher(db, input))).toBe("missingFields");
    const school = db.select().from(schools).where(eq(schools.status, "approved")).get()!;
    expect(errorCode(() => registerTeacher(db, { ...base, schoolId: school.id, newSchool: null }))).toBe("no error");
  });
});

describe("guardian consent", () => {
  it("moves from none to granted, once per link", () => {
    const bilal = actor(db, "student2", "student");
    expect(consentState(db, bilal.studentId).state).toBe("none");
    const token = requestConsent(db, bilal);
    expect(consentState(db, bilal.studentId)).toMatchObject({ state: "none", waiting: true });
    answerConsent(db, token, true, 30_000);
    expect(consentState(db, bilal.studentId)).toMatchObject({ state: "granted", waiting: false });
    expect(errorCode(() => answerConsent(db, token, false, null))).toBe("linkInvalid");
    expect(db.select().from(students).where(eq(students.id, bilal.studentId)).get()!.familyIncome).toBe(30_000);
  });
  it("can be taken back, which deletes the family income", () => {
    const ayesha = actor(db, "student", "student");
    const token = requestConsent(db, ayesha);
    expect(consentState(db, ayesha.studentId).state).toBe("granted");
    answerConsent(db, token, false, null);
    expect(consentState(db, ayesha.studentId).state).toBe("refused");
    expect(db.select().from(students).where(eq(students.id, ayesha.studentId)).get()!.familyIncome).toBeNull();
  });
  it("cancels an older link when a new one is made", () => {
    const bilal = actor(db, "student2", "student");
    const old = requestConsent(db, bilal);
    requestConsent(db, bilal);
    expect(consentByToken(db, old)).toBeNull();
  });
});

describe("audit log", () => {
  it("cannot be changed or deleted, even by the app's own code", () => {
    expect(db.select().from(auditLog).all().length).toBeGreaterThan(0);
    expect(() => db.update(auditLog).set({ actor: "x" }).run()).toThrow();
    expect(() => db.delete(auditLog).run()).toThrow();
  });
});
