import bcrypt from "bcryptjs";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { hashToken } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await readJson(req);
  const token = str(body.token, 200);
  const password = typeof body.password === "string" ? body.password : "";
  if (!token) return fail("This reset link is invalid.");
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return fail("Password must be at least 8 characters and include a letter and a number.");
  }
  const row = await dbGet<{ id: number; user_id: number }>(
    "SELECT id, user_id FROM password_resets WHERE token_hash = ? AND used = 0 AND expires_at > ?",
    hashToken(token),
    new Date().toISOString()
  );
  if (!row) return fail("This reset link is invalid or has expired. Please request a new one.", 400);

  await dbRun("UPDATE users SET password_hash = ?, email_verified = 1 WHERE id = ?", bcrypt.hashSync(password, 10), row.user_id);
  await dbRun("UPDATE password_resets SET used = 1 WHERE id = ?", row.id);
  await dbRun("DELETE FROM sessions WHERE user_id = ?", row.user_id);
  return ok({ message: "Your password has been updated. You can sign in now." });
}
