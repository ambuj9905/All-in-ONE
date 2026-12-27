// Small async database adapter used by both local Node (node:sqlite)
// and Cloudflare D1 (Sites hosting).
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

export type DbParam = string | number | null | undefined | boolean;
export type DbRow = Record<string, unknown>;

export interface DbStatement {
  sql: string;
  params?: DbParam[];
}

export interface DbAdapter {
  all<T = DbRow>(sql: string, params?: DbParam[]): Promise<T[]>;
  get<T = DbRow>(sql: string, params?: DbParam[]): Promise<T | undefined>;
  run(sql: string, params?: DbParam[]): Promise<{ lastInsertRowid: number; changes: number }>;
  batch(statements: DbStatement[]): Promise<void>;
}

function normalize(params: DbParam[] = []): (string | number | null)[] {
  return params.map((p) => {
    if (p === undefined) return null;
    if (typeof p === "boolean") return p ? 1 : 0;
    return p;
  });
}

// Minimal shape of the Cloudflare D1 binding we use.
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = DbRow>(): Promise<{ results?: T[] }>;
  first<T = DbRow>(): Promise<T | null>;
  run(): Promise<{ meta?: { last_row_id?: number; changes?: number } }>;
}
interface D1DatabaseLike {
  prepare(sql: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>;
}

export function createD1Adapter(d1: unknown): DbAdapter {
  const db = d1 as D1DatabaseLike;
  return {
    async all<T = DbRow>(sql: string, params: DbParam[] = []): Promise<T[]> {
      const res = await db.prepare(sql).bind(...normalize(params)).all<T>();
      return res.results ?? [];
    },
    async get<T = DbRow>(sql: string, params: DbParam[] = []): Promise<T | undefined> {
      const row = await db.prepare(sql).bind(...normalize(params)).first<T>();
      return row ?? undefined;
    },
    async run(sql: string, params: DbParam[] = []) {
      const res = await db.prepare(sql).bind(...normalize(params)).run();
      return {
        lastInsertRowid: Number(res.meta?.last_row_id ?? 0),
        changes: Number(res.meta?.changes ?? 0),
      };
    },
    async batch(statements: DbStatement[]) {
      if (statements.length === 0) return;
      const prepared = statements.map((s) => db.prepare(s.sql).bind(...normalize(s.params)));
      // D1 batch statements run in one atomic transaction and count as one query.
      await db.batch(prepared);
    },
  };
}

/** Local Node adapter. Used by `npm run dev`, `npm start`, scripts and the VPS package. */
export function createNodeAdapter(file: string): DbAdapter {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON;");
  if (file !== ":memory:") db.exec("PRAGMA journal_mode = WAL;");

  return {
    async all<T = DbRow>(sql: string, params: DbParam[] = []): Promise<T[]> {
      return db.prepare(sql).all(...normalize(params)) as T[];
    },
    async get<T = DbRow>(sql: string, params: DbParam[] = []): Promise<T | undefined> {
      return db.prepare(sql).get(...normalize(params)) as T | undefined;
    },
    async run(sql: string, params: DbParam[] = []) {
      const res = db.prepare(sql).run(...normalize(params));
      return { lastInsertRowid: Number(res.lastInsertRowid), changes: Number(res.changes) };
    },
    async batch(statements: DbStatement[]) {
      if (statements.length === 0) return;
      db.exec("BEGIN");
      try {
        for (const s of statements) db.prepare(s.sql).run(...normalize(s.params));
        db.exec("COMMIT");
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
    },
  };
}
