import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { openDb, type DB } from "@/db";
import { users } from "@/db/schema";
import { seed } from "@/db/seed";
import { AppError } from "@/lib/errors";
import { actorFromToken, startSession, type ActorOf } from "@/server/auth";
import type { Role } from "@/db/schema";

export function demoDb(): DB {
  const db = openDb(":memory:");
  seed(db);
  return db;
}

/** Logs in the way the app does, so tests use real sessions. */
export function actor<R extends Role>(db: DB, email: string, role: R): ActorOf<R> {
  const user = db.select().from(users).where(eq(users.email, `${email}@demo.eduease.pk`)).get()!;
  const found = actorFromToken(db, startSession(db, user.id).token)!;
  if (found.role !== role) throw new Error(`${email} is a ${found.role}`);
  return found as ActorOf<R>;
}

export function errorCode(work: () => unknown): string {
  try {
    work();
  } catch (error) {
    if (error instanceof AppError) return error.code;
    throw error;
  }
  return "no error";
}

export const uuid = () => randomUUID();
