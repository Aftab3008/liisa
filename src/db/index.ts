import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { Database } from "bun:sqlite";
import { getDbPath, ensureLiisaDir } from "../utils/paths";
import { log } from "../utils/logger";
import * as schema from "./schema";

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;

/**
 * Returns the singleton Drizzle database instance.
 * On first call it automatically runs `drizzle-kit push`-equivalent logic
 * (createTable DDL via migrate) so no manual CLI step is needed.
 */
export function getDb(): ReturnType<typeof drizzle<typeof schema>> {
  if (_db) return _db;

  ensureLiisaDir();
  const sqlite = new Database(getDbPath());
  sqlite.run("PRAGMA journal_mode = WAL");
  sqlite.run("PRAGMA foreign_keys = ON");

  _db = drizzle(sqlite, { schema });

  // Auto-push schema on first boot using embedded DDL.
  // This replicates drizzle-kit push without requiring a CLI call.
  autoMigrateSchema(sqlite);
  log("info", "Database initialized with Drizzle ORM");

  return _db;
}

/**
 * Runs CREATE TABLE IF NOT EXISTS for all schema tables inline.
 * Equivalent to drizzle-kit push for embedded/local SQLite use.
 */
function autoMigrateSchema(sqlite: Database): void {
  sqlite.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      provider    TEXT NOT NULL,
      model       TEXT NOT NULL,
      created_at  INTEGER NOT NULL,
      updated_at  INTEGER NOT NULL
    )
  `);

  sqlite.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id            TEXT PRIMARY KEY,
      session_id    TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      role          TEXT NOT NULL,
      content       TEXT,
      tool_calls    TEXT,
      tool_call_id  TEXT,
      created_at    INTEGER NOT NULL
    )
  `);

  sqlite.run(`
    CREATE INDEX IF NOT EXISTS idx_messages_session
    ON messages(session_id, created_at)
  `);
}

export function closeDb(): void {
  _db = null;
}

export { schema };
