import "server-only";
import { dbGet, dbRun } from "./db";

const WINDOW_MS = 15 * 60 * 1000;

async function hit(key: string, max: number): Promise<boolean> {
  const now = Date.now();
  await dbRun("DELETE FROM rate_limits WHERE at < ?", now - WINDOW_MS);
  await dbRun("INSERT INTO rate_limits (key, at) VALUES (?, ?)", key, now);
  const row = await dbGet<{ c: number }>("SELECT COUNT(*) AS c FROM rate_limits WHERE key = ?", key);
  return Number(row?.c ?? 0) > max;
}

/** True when this account or IP address made too many attempts in 15 minutes. */
export async function tooMany(req: Request, action: string, identifier: string): Promise<boolean> {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
  const id = identifier.includes("@") ? identifier.toLowerCase() : identifier.replace(/\D/g, "").slice(-10);
  const byId = await hit(`${action}:id:${id}`, 10);
  const byIp = await hit(`${action}:ip:${ip}`, 40);
  return byId || byIp;
}
