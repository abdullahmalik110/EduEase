import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema";

export type DB = BetterSQLite3Database<typeof schema>;

export function databaseFile() {
  return process.env.DATABASE_FILE || path.join(process.cwd(), "data", "eduease.db");
}

/** Opens a database and brings its tables up to date. */
export function openDb(file: string): DB {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  return db;
}

// Kept on globalThis so hot reload in development does not open a new file handle each time.
const store = globalThis as unknown as { eduEaseDb?: DB };

export function getDb(): DB {
  return (store.eduEaseDb ??= openDb(databaseFile()));
}
