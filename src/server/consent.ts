import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import type { DB } from "@/db";
import { applications, consents, guardians, students, users } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { audit } from "./audit";
import { newToken, sha256, type StudentActor } from "./auth";

const LINK_DAYS = 7;
export type ConsentState = "none" | "granted" | "refused";

/** The guardian's latest answer decides. A request with no answer changes nothing. */
export function consentState(db: DB, studentId: number): { state: ConsentState; waiting: boolean; guardian: string | null } {
  const guardian = db.select().from(guardians).where(eq(guardians.studentId, studentId)).get();
  const latest = db
    .select()
    .from(consents)
    .where(and(eq(consents.studentId, studentId), inArray(consents.status, ["granted", "refused"])))
    .orderBy(desc(consents.decidedAt), desc(consents.id))
    .get();
  const waiting = db
    .select()
    .from(consents)
    .where(and(eq(consents.studentId, studentId), eq(consents.status, "requested")))
    .all()
    .some((c) => c.expiresAt > new Date());
  return { state: latest ? (latest.status as "granted" | "refused") : "none", waiting, guardian: guardian?.name ?? null };
}

/**
 * Makes a one-time link. In a real service this goes to the guardian's phone by SMS
 * and the student never sees it; the demo shows it on screen instead.
 */
export function requestConsent(db: DB, actor: StudentActor): string {
  const guardian = db.select().from(guardians).where(eq(guardians.studentId, actor.studentId)).get();
  if (!guardian) throw new AppError("notFound");
  const token = newToken();
  db.transaction((tx) => {
    // A new link cancels any older one still waiting.
    tx.delete(consents).where(and(eq(consents.studentId, actor.studentId), isNull(consents.decidedAt))).run();
    const row = tx
      .insert(consents)
      .values({
        studentId: actor.studentId,
        guardianId: guardian.id,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + LINK_DAYS * 86_400_000),
      })
      .returning()
      .get();
    audit(tx, { actor, action: "consent.requested", entity: "consent", entityId: row.id });
  });
  return token;
}

export function consentByToken(db: DB, token: string) {
  const row = db
    .select({ consent: consents, guardian: guardians, studentName: users.name })
    .from(consents)
    .innerJoin(guardians, eq(guardians.id, consents.guardianId))
    .innerJoin(students, eq(students.id, consents.studentId))
    .innerJoin(users, eq(users.id, students.userId))
    .where(eq(consents.tokenHash, sha256(token)))
    .get();
  if (!row || row.consent.status !== "requested" || row.consent.expiresAt < new Date()) return null;
  return row;
}

/** Removes the income everywhere, including the copies kept with past applications. */
function forgetIncome(db: DB, studentId: number) {
  db.update(students).set({ familyIncome: null }).where(eq(students.id, studentId)).run();
  for (const a of db.select().from(applications).where(eq(applications.studentId, studentId)).all()) {
    const snapshot = a.snapshot.map((r) => (r.field === "familyIncome" ? { ...r, actual: null } : r));
    db.update(applications).set({ snapshot }).where(eq(applications.id, a.id)).run();
  }
}

/** Income is optional and only stored when the guardian agrees. */
export function answerConsent(db: DB, token: string, agree: boolean, familyIncome: number | null) {
  if (familyIncome !== null && (!Number.isInteger(familyIncome) || familyIncome < 0 || familyIncome > 100_000_000))
    throw new AppError("missingFields");
  db.transaction((tx) => {
    const row = consentByToken(tx as unknown as DB, token);
    if (!row) throw new AppError("linkInvalid");
    tx.update(consents)
      .set({ status: agree ? "granted" : "refused", decidedAt: new Date(), tokenHash: null })
      .where(eq(consents.id, row.consent.id))
      .run();
    if (!agree) forgetIncome(tx as unknown as DB, row.consent.studentId);
    else if (familyIncome !== null)
      tx.update(students).set({ familyIncome }).where(eq(students.id, row.consent.studentId)).run();
    audit(tx, {
      actor: { id: null, name: row.guardian.name, role: "guardian" },
      action: agree ? "consent.granted" : "consent.refused",
      entity: "consent",
      entityId: row.consent.id,
    });
  });
}
