import { tooMany } from "@/lib/rate-limit";
import { createSession, isValidEmail, isValidPhone } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { isPlaceholderEmail, mapUser } from "@/lib/queries";
import { logActivity, verifyOtp, type OtpPurpose } from "@/lib/otp";

export async function POST(req: Request) {
  const body = await readJson(req);
  const identifier = str(body.identifier, 160).toLowerCase();
  const code = str(body.code, 10);
  const rawPurpose = str(body.purpose, 20);
  const purpose: OtpPurpose = rawPurpose === "signup" ? "signup" : rawPurpose === "reset" ? "reset" : "login";
  const remember = body.remember !== false;

  if (!identifier) return fail("Enter your mobile number or email.");
  if (await tooMany(req, "otp-verify", identifier)) return fail("Too many tries. Please try again after 15 minutes.", 429);
  const byEmail = identifier.includes("@");
  if (byEmail && !isValidEmail(identifier)) return fail("Enter a valid email address.");
  if (!byEmail && !isValidPhone(identifier)) return fail("Enter a valid mobile number.");

  let row: Record<string, unknown> | undefined;
  if (byEmail) {
    row = await dbGet<Record<string, unknown>>("SELECT * FROM users WHERE email = ?", identifier);
  } else {
    const digits = identifier.replace(/\D/g, "");
    row = await dbGet<Record<string, unknown>>(
      `SELECT * FROM users WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'(',''),')',''),'+','') LIKE ?`,
      `%${digits.slice(-10)}`
    );
  }
  if (!row) return fail("No account found. Please create an account first.", 404);

  const storedEmail = String(row.email ?? "");
  const fallbackEmail = storedEmail && !isPlaceholderEmail(storedEmail) ? storedEmail : undefined;
  const result = await verifyOtp({
    purpose,
    email: byEmail ? identifier : fallbackEmail,
    phone: byEmail ? undefined : identifier,
    code,
  });
  if (!result.ok) return fail(result.message, 400);

  const userId = Number(row.id);
  const isCustomer = String(row.role) !== "admin";
  const wasPhoneVerified = Number(row.phone_verified ?? 0) === 1;
  const channel = result.channel || (byEmail ? "email" : "sms");

  // Old accounts: first successful OTP sign-in removes the old password and all old sessions.
  if (isCustomer && !wasPhoneVerified) {
    await dbRun("UPDATE users SET password_hash = '' WHERE id = ?", userId);
    await dbRun("DELETE FROM sessions WHERE user_id = ?", userId);
  }
  if (channel === "email") {
    await dbRun("UPDATE users SET email_verified = 1 WHERE id = ?", userId);
  } else {
    await dbRun("UPDATE users SET phone_verified = 1 WHERE id = ?", userId);
  }
  if (purpose === "signup") {
    await logActivity(identifier, "verify", "Account verified with OTP");
  } else if (purpose === "login") {
    await logActivity(identifier, "otp_login", "Signed in with OTP");
  }

  const fresh = await dbGet<Record<string, unknown>>("SELECT * FROM users WHERE id = ?", userId);
  const user = mapUser(fresh ?? row);
  await createSession(userId, remember);
  return ok({ verified: true, user });
}
