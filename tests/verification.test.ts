import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { DB } from "@/db";
import { auditLog, results } from "@/db/schema";
import { AUDIT_ACTIONS } from "@/server/audit";
import { rejectionsFor, studentProfile, verifiedScores } from "@/server/results";
import { decideVerification, pendingChecks } from "@/server/verification";
import en from "../messages/en.json";
import { actor, demoDb, errorCode } from "./helpers";

let db: DB;
beforeEach(() => {
  db = demoDb();
});
const find = (kind: string) => pendingChecks(db, actor(db, "admin", "admin")).find((c) => c.details.kind === kind)!;

describe("verification", () => {
  it("opens student access to a teacher only when both teacher and school are approved", () => {
    const admin = actor(db, "admin", "admin");
    decideVerification(db, admin, find("teacher").id, "approved", "Papers checked");
    expect(actor(db, "new.teacher", "teacher").verified).toBe(false);
    decideVerification(db, admin, find("school").id, "approved", "Registration checked");
    expect(actor(db, "new.teacher", "teacher").verified).toBe(true);
  });
  it("counts a result only after approval", () => {
    const bilal = actor(db, "student2", "student");
    const before = verifiedScores(db, bilal.studentId).terms.length;
    const check = find("result");
    decideVerification(db, actor(db, "admin", "admin"), check.id, "approved", "Matches marksheet");
    expect(verifiedScores(db, bilal.studentId).terms.length).toBe(before + 1);
  });
  it("keeps a rejected result out of the averages", () => {
    const bilal = actor(db, "student2", "student");
    const before = verifiedScores(db, bilal.studentId);
    decideVerification(db, actor(db, "admin", "admin"), find("result").id, "rejected", "Marks do not match");
    expect(verifiedScores(db, bilal.studentId)).toEqual(before);
    expect(db.select().from(results).where(eq(results.status, "rejected")).all().length).toBe(1);
    // The student is told why.
    expect(studentProfile(db, bilal, bilal.studentId).results.map((r) => r.reason).filter(Boolean)).toEqual(["Marks do not match"]);
  });
  it("tells a teacher why they were rejected", () => {
    const farhan = actor(db, "new.teacher", "teacher");
    expect(rejectionsFor(db, farhan)).toEqual([]);
    decideVerification(db, actor(db, "admin", "admin"), find("teacher").id, "rejected", "Name does not match");
    expect(rejectionsFor(db, farhan)).toEqual(["Name does not match"]);
  });
  it("writes exactly one log entry with the reason, and decides only once", () => {
    const admin = actor(db, "admin", "admin");
    const count = () => db.select().from(auditLog).all().length;
    const before = count();
    const { id } = find("school");
    expect(errorCode(() => decideVerification(db, admin, id, "approved", ""))).toBe("reasonNeeded");
    expect(count()).toBe(before);
    decideVerification(db, admin, id, "rejected", "Number not found");
    expect(errorCode(() => decideVerification(db, admin, id, "approved", "Second try"))).toBe("alreadyDecided");
    expect(count()).toBe(before + 1);
  });
  it("has a label for every logged action", () => {
    const labels = en.audit.action as Record<string, Record<string, string>>;
    for (const action of AUDIT_ACTIONS) {
      const [group, name] = action.split(".") as [string, string];
      expect(labels[group]?.[name], action).toBeTruthy();
    }
  });
});
