import { desc } from "drizzle-orm";
import type { DB } from "@/db";
import { auditLog } from "@/db/schema";
import type { Actor } from "./auth";

export const AUDIT_ACTIONS = [
  "teacher.registered",
  "school.registered",
  "consent.requested",
  "consent.granted",
  "consent.refused",
  "result.uploaded",
  "certificate.uploaded",
  "verification.approved",
  "verification.rejected",
  "application.submitted",
  "application.approved",
  "application.rejected",
  "help.answered",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

type Entry = {
  actor: Pick<Actor, "id" | "name" | "role"> | { id: null; name: string; role: "guardian" };
  action: AuditAction;
  entity: string;
  entityId: number;
  reason?: string;
};

/** Call inside the same transaction as the change, so neither can happen without the other. */
export function audit(db: Pick<DB, "insert">, { actor, ...entry }: Entry) {
  db.insert(auditLog)
    .values({ ...entry, actorId: actor.id, actor: `${actor.name} (${actor.role})` })
    .run();
}

export function listAudit(db: DB, page: number, size = 30) {
  const rows = db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(size + 1).offset((page - 1) * size).all();
  return { rows: rows.slice(0, size), hasMore: rows.length > size };
}
