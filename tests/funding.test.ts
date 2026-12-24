import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { DB } from "@/db";
import { applications, auditLog, schemes, students } from "@/db/schema";
import { checkRules, type Facts, type Rule } from "@/lib/eligibility";
import { answerConsent, requestConsent } from "@/server/consent";
import { applicationForAdmin, apply, decideApplication, schemesFor } from "@/server/funding";
import { actor, demoDb, errorCode } from "./helpers";

const label = { en: "x" };
const facts: Facts = { average: 75, classLevel: 6, familyIncome: 50_000, gender: "girl", province: "PK-PB", schoolVerified: true };

describe("rules at their limits", () => {
  const outcome = (rule: Omit<Rule, "label">, change: Partial<Facts> = {}) => checkRules([{ ...rule, label }], { ...facts, ...change }).checks[0]!.outcome;
  it("includes the limit itself", () => {
    const average = { field: "average", op: "gte", value: 75 } as const;
    expect([74, 75, 76].map((n) => outcome(average, { average: n }))).toEqual(["not_met", "met", "met"]);
    const income = { field: "familyIncome", op: "lte", value: 50_000 } as const;
    expect([49_999, 50_000, 50_001].map((n) => outcome(income, { familyIncome: n }))).toEqual(["met", "met", "not_met"]);
  });
  it("tells unknown apart from no, and counts zero income as known", () => {
    const income = { field: "familyIncome", op: "lte", value: 50_000 } as const;
    expect(outcome(income, { familyIncome: null })).toBe("missing");
    expect(outcome(income, { familyIncome: 0 })).toBe("met");
    expect(outcome({ field: "schoolVerified", op: "eq", value: true }, { schoolVerified: false })).toBe("not_met");
    expect(outcome({ field: "province", op: "in", value: ["PK-SD"] })).toBe("not_met");
  });
  it("reports every rule, and one clear no outweighs missing details", () => {
    const rules: Rule[] = [
      { field: "average", op: "gte", value: 90, label },
      { field: "familyIncome", op: "lte", value: 1, label },
    ];
    const result = checkRules(rules, { ...facts, familyIncome: null });
    expect(result.verdict).toBe("not_eligible");
    expect(result.checks.map((c) => c.outcome)).toEqual(["not_met", "missing"]);
  });
});

describe("applying and deciding", () => {
  let db: DB;
  beforeEach(() => {
    db = demoDb();
  });
  const schemeId = (code: string) => db.select().from(schemes).where(eq(schemes.code, code)).get()!.id;
  const verdicts = (who: string) => Object.fromEntries(schemesFor(db, actor(db, who, "student")).map((s) => [s.scheme.code, s.verdict]));

  it("matches the demo students as intended", () => {
    expect(verdicts("student")).toMatchObject({ "demo-merit": "eligible", "demo-support": "eligible", "demo-girls-science": "not_eligible", "demo-sindh": "not_eligible" });
    expect(verdicts("student2")).toMatchObject({ "demo-diploma-loan": "eligible", "demo-laptop-loan": "missing" });
  });
  it("needs consent, eligibility, an open date and a first application", () => {
    const bilal = actor(db, "student2", "student");
    expect(errorCode(() => apply(db, bilal, schemeId("demo-diploma-loan"), "Please"))).toBe("consentNeeded");
    answerConsent(db, requestConsent(db, bilal), true, null);
    expect(errorCode(() => apply(db, bilal, schemeId("demo-laptop-loan"), "Please"))).toBe("notEligible");
    db.update(schemes).set({ deadline: "2020-01-01" }).where(eq(schemes.code, "demo-diploma-loan")).run();
    expect(errorCode(() => apply(db, bilal, schemeId("demo-diploma-loan"), "Please"))).toBe("closed");
    const ayesha = actor(db, "student", "student");
    apply(db, ayesha, schemeId("demo-merit"), "Please");
    expect(errorCode(() => apply(db, ayesha, schemeId("demo-merit"), "Please"))).toBe("alreadyApplied");
  });
  it("lets an admin decide once, with a reason, and logs it", () => {
    const admin = actor(db, "admin", "admin");
    apply(db, actor(db, "student", "student"), schemeId("demo-merit"), "Please");
    const { id } = db.select().from(applications).get()!;
    expect(errorCode(() => decideApplication(db, admin, id, "approved", " ok "))).toBe("reasonNeeded");
    decideApplication(db, admin, id, "approved", "Strong results");
    expect(errorCode(() => decideApplication(db, admin, id, "rejected", "Changed my mind"))).toBe("alreadyDecided");
    const entries = db.select().from(auditLog).where(eq(auditLog.action, "application.approved")).all();
    expect(entries).toMatchObject([{ entityId: id, reason: "Strong results", actor: "Imran Qureshi (admin)" }]);
  });
  it("hides details and blocks approval once the guardian takes consent back", () => {
    const ayesha = actor(db, "student", "student");
    const admin = actor(db, "admin", "admin");
    apply(db, ayesha, schemeId("demo-support"), "Please");
    const { id } = db.select().from(applications).get()!;
    expect(applicationForAdmin(db, admin, id)).toMatchObject({ consent: true, stillEligible: true });
    answerConsent(db, requestConsent(db, ayesha), false, null);
    const after = applicationForAdmin(db, admin, id)!;
    expect(after).toMatchObject({ consent: false, scores: [] });
    expect(after.application.snapshot.find((r) => r.field === "familyIncome")!.actual).toBeNull();
    expect(db.select().from(students).where(eq(students.id, ayesha.studentId)).get()!.familyIncome).toBeNull();
    expect(errorCode(() => decideApplication(db, admin, id, "approved", "Looks fine"))).toBe("consentNeeded");
    expect(errorCode(() => decideApplication(db, admin, id, "rejected", "Consent withdrawn"))).toBe("no error");
  });
});
