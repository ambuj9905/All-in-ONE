// Daily backup: SQLite database + uploaded images.
// Run with `npm run backup`. Safe to run while the website is live.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";

const appDir = process.cwd();
const backupDir = process.env.BACKUP_DIR || path.join(appDir, "backups");
const keepDays = Number(process.env.BACKUP_KEEP_DAYS || 14);
const stamp = new Date().toISOString().slice(0, 10);
const dbFile = process.env.DATABASE_PATH || path.join(appDir, "data", "store.db");

fs.mkdirSync(backupDir, { recursive: true });

if (fs.existsSync(dbFile)) {
  const out = path.join(backupDir, `store-${stamp}.db`);
  fs.rmSync(out, { force: true });
  const db = new DatabaseSync(dbFile);
  db.exec(`VACUUM INTO '${out.replace(/'/g, "''")}'`);
  db.close();
  console.log("Database backup:", out);
} else {
  console.log("No database file found at", dbFile);
}

const publicDir = path.join(appDir, "public");
if (fs.existsSync(path.join(publicDir, "uploads"))) {
  const out = path.join(backupDir, `uploads-${stamp}.tgz`);
  execFileSync("tar", ["-czf", out, "-C", publicDir, "uploads"]);
  console.log("Uploads backup:", out);
}

const cutoff = Date.now() - keepDays * 24 * 60 * 60 * 1000;
for (const f of fs.readdirSync(backupDir)) {
  if (!/^(store-\d{4}-\d{2}-\d{2}\.db|uploads-\d{4}-\d{2}-\d{2}\.tgz)$/.test(f)) continue;
  const p = path.join(backupDir, f);
  if (fs.statSync(p).mtimeMs < cutoff) fs.rmSync(p, { force: true });
}
console.log("Backup complete in", backupDir, `(kept ${keepDays} days)`);
