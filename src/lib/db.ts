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
  await migrate(adapter);
  await seedDatabase(adapter);
  return adapter;
}

/** Adds new columns to tables that already exist in older databases. */
async function migrate(adapter: DbAdapter): Promise<void> {
  const alters = [
    "ALTER TABLE products ADD COLUMN stock INTEGER",
    "ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN phone_verified INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT ''",
  ];
  for (const sql of alters) {
    try {
      await adapter.run(sql, []);
    } catch {
      // Column already exists.
    }
  }
  const triggers = [
    `CREATE TRIGGER IF NOT EXISTS stock_take AFTER INSERT ON order_items BEGIN UPDATE products SET stock = stock - NEW.quantity WHERE id = NEW.product_id; END`,
    `CREATE TRIGGER IF NOT EXISTS stock_guard BEFORE INSERT ON order_items WHEN (SELECT stock FROM products WHERE id = NEW.product_id) < NEW.quantity BEGIN SELECT RAISE(ABORT, 'out of stock'); END`,
    `CREATE TRIGGER IF NOT EXISTS stock_cancel AFTER UPDATE OF status ON orders WHEN NEW.status = 'cancelled' AND OLD.status != 'cancelled' BEGIN UPDATE products SET stock = stock + (SELECT SUM(quantity) FROM order_items WHERE order_id = NEW.id AND product_id = products.id) WHERE id IN (SELECT product_id FROM order_items WHERE order_id = NEW.id); END`,
    `CREATE TRIGGER IF NOT EXISTS stock_uncancel AFTER UPDATE OF status ON orders WHEN OLD.status = 'cancelled' AND NEW.status != 'cancelled' BEGIN UPDATE products SET stock = stock - (SELECT SUM(quantity) FROM order_items WHERE order_id = NEW.id AND product_id = products.id) WHERE id IN (SELECT product_id FROM order_items WHERE order_id = NEW.id); END`,
    `CREATE TRIGGER IF NOT EXISTS stock_delete BEFORE DELETE ON orders WHEN OLD.status != 'cancelled' BEGIN UPDATE products SET stock = stock + (SELECT SUM(quantity) FROM order_items WHERE order_id = OLD.id AND product_id = products.id) WHERE id IN (SELECT product_id FROM order_items WHERE order_id = OLD.id); END`,
  ];
  for (const sql of triggers) await adapter.run(sql, []);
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
