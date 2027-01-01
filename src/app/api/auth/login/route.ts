import { isEmailEnabled } from "@/lib/email";
import { tooMany } from "@/lib/rate-limit";
import bcrypt from "bcryptjs";
import { createSession, isValidEmail } from "@/lib/auth";
import { dbGet } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { mapUser } from "@/lib/queries";

export async function POST(req: Request) {
  const body = await readJson(req);
  const identifier = str(body.identifier, 160).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!identifier || !password) return fail("Enter your email or mobile number and password.");
  if (await tooMany(req, "login", identifier)) return fail("Too many attempts. Please try again after 15 minutes.", 429);

  let row: Record<string, unknown> | undefined;
  if (identifier.includes("@")) {
    if (!isValidEmail(identifier)) return fail("Enter a valid email address.");
    row = await dbGet<Record<string, unknown>>("SELECT * FROM users WHERE email = ?", identifier);
  } else {
    const digits = identifier.replace(/\D/g, "");
    if (digits.length < 10) return fail("Enter a valid email address or 10-digit mobile number.");
    row = await dbGet<Record<string, unknown>>(
      `SELECT * FROM users WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'(',''),')',''),'+','') LIKE ?`,
      `%${digits.slice(-10)}`
    );
  }

  if (!row || !row.password_hash || !bcrypt.compareSync(password, String(row.password_hash))) {
    return fail("Incorrect email/mobile or password.", 401);
  }
  if (row.role !== "admin" && !row.email_verified && isEmailEnabled()) {
    return fail("Please verify your email first: sign in with OTP on your email, or use Forgot password.", 403);
  }
  const user = mapUser(row);
  await createSession(user.id, body.remember !== false);
  return ok({ user });
}
