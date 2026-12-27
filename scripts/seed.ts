import fs from "node:fs";
import path from "node:path";
import { createNodeAdapter } from "../src/lib/db-adapter";
import { SCHEMA_SQL } from "../src/lib/schema";
import { seedDatabase } from "../src/lib/seed";

const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "store.db");
fs.mkdirSync(path.dirname(file), { recursive: true });
const db = createNodeAdapter(file);

const schema = SCHEMA_SQL.split(";")
  .map((s) => s.trim())
  .filter((s) => s.length > 0)
  .map((sql) => ({ sql, params: [] }));
await db.batch(schema);
await seedDatabase(db);
console.log("Database ready at", file);
