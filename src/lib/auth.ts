import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { dbGet, dbRun } from "./db";
import { mapUser } from "./queries";
import type { User } from "./types";

export const SESSION_COOKIE = "aio_session";
const SESSION_DAYS = 30;

// Cookies are Secure in production (HTTPS). For local testing over plain HTTP
// (e.g. `next start` on http://localhost), set COOKIE_SECURE=false.
function useSecureCookies(): boolean {
  if (process.env.COOKIE_SECURE === "false") return false;
  if (process.env.COOKIE_SECURE === "true") return true;
  return process.env.NODE_ENV === "production";
}

type Row = Record<string, unknown>;

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function newToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export async function createSession(userId: number, remember = true): Promise<string> {
  const token = newToken();
  const days = remember ? SESSION_DAYS : 1;
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  await dbRun(
    "INSERT INTO sessions (id, token_hash, user_id, expires_at) VALUES (?, ?, ?, ?)",
    crypto.randomUUID(),
    hashToken(token),
    userId,
    expires.toISOString()
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: useSecureCookies(),
    path: "/",
    expires,
  });
  return token;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await dbRun("DELETE FROM sessions WHERE token_hash = ?", hashToken(token));
  }
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: useSecureCookies(),
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await dbGet<Row>(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
    hashToken(token),
    new Date().toISOString()
  );
  return row ? mapUser(row) : null;
}

export async function requireAdmin(): Promise<User | null> {
  const user = await getCurrentUser();
  return user && user.role === "admin" ? user : null;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}
