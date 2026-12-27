import "server-only";
import path from "node:path";
import { SCHEMA_SQL } from "./schema";
import { seedDatabase } from "./seed";
import {
  createD1Adapter,
  createNodeAdapter,
  type DbAdapter,
  type DbParam,
  type DbRow,
  type DbStatement,
} from "./db-adapter";

const globalForDb = globalThis as unknown as { __aioDbPromise?: Promise<DbAdapter> };

type CloudflareContext = { env?: { DB?: unknown; FILES?: unknown } };

/** True when running on Cloudflare Workers (Sites hosting). */
export async function cloudflareEnv(): Promise<CloudflareContext["env"] | null> {
  try {
    const mod = await import("@opennextjs/cloudflare");
    const ctx = await mod.getCloudflareContext({ async: true });
    return (ctx as { env?: CloudflareContext["env"] }).env ?? null;
  } catch {
    return null;
  }
}

function schemaStatements(): DbStatement[] {
  return SCHEMA_SQL.split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((sql) => ({ sql, params: [] }));
}

async function init(): Promise<DbAdapter> {
  const env = await cloudflareEnv();
  let adapter: DbAdapter;
  if (env?.DB) {
    adapter = createD1Adapter(env.DB);
  } else {
    const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "store.db");
    adapter = createNodeAdapter(file);
  }
  await adapter.batch(schemaStatements());
  await seedDatabase(adapter);
  return adapter;
}

export async function getAdapter(): Promise<DbAdapter> {
  if (!globalForDb.__aioDbPromise) {
    globalForDb.__aioDbPromise = init().catch((err) => {
      globalForDb.__aioDbPromise = undefined;
      throw err;
    });
  }
  return globalForDb.__aioDbPromise;
}

export async function dbAll<T = DbRow>(sql: string, ...params: DbParam[]): Promise<T[]> {
  return (await getAdapter()).all<T>(sql, params);
}

export async function dbGet<T = DbRow>(sql: string, ...params: DbParam[]): Promise<T | undefined> {
  return (await getAdapter()).get<T>(sql, params);
}

export async function dbRun(sql: string, ...params: DbParam[]): Promise<{ lastInsertRowid: number; changes: number }> {
  return (await getAdapter()).run(sql, params);
}

export async function dbBatch(statements: DbStatement[]): Promise<void> {
  return (await getAdapter()).batch(statements);
}
