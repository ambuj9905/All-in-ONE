import { tooMany } from "@/lib/rate-limit";
import { createSession, isValidEmail, isValidPhone } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { mapUser } from "@/lib/queries";
import { logActivity, verifyOtp, type OtpPurpose } from "@/lib/otp";

export async function POST(req: Request) {
  const body = await readJson(req);
  const identifier = str(body.identifier, 160).toLowerCase();
  const code = str(body.code, 10);
  const rawPurpose = str(body.purpose, 20);
  const purpose: OtpPurpose = rawPurpose === "signup" ? "signup" : rawPurpose === "reset" ? "reset" : "login";
  const remember = body.remember !== false;

  if (!identifier) return fail("Enter your email address or mobile number.");
  if (await tooMany(req, "otp-verify", identifier)) return fail("Too many attempts. Please try again after 15 minutes.", 429);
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
  if (!row) return fail("No account found with these details. Please create an account first.", 404);

  const result = await verifyOtp({
    purpose,
    email: byEmail ? identifier : undefined,
    phone: byEmail ? undefined : identifier,
    code,
  });
  if (!result.ok) return fail(result.message, 400);

  const userId = Number(row.id);
  if (purpose !== "signup" && byEmail && !row.email_verified && row.role !== "admin") {
    await dbRun("UPDATE users SET password_hash = '' WHERE id = ?", userId);
    await dbRun("DELETE FROM sessions WHERE user_id = ?", userId);
  }
  if (purpose === "signup") {
    if (byEmail) await dbRun("UPDATE users SET email_verified = 1 WHERE id = ?", userId);
    else await dbRun("UPDATE users SET phone_verified = 1 WHERE id = ?", userId);
    await logActivity(identifier, "verify", "Account verified with OTP");
  } else if (purpose === "login") {
    if (byEmail) await dbRun("UPDATE users SET email_verified = 1 WHERE id = ?", userId);
    else await dbRun("UPDATE users SET phone_verified = 1 WHERE id = ?", userId);
    await logActivity(identifier, "otp_login", "Signed in with OTP");
  }

  const user = mapUser(row);
  await createSession(userId, remember);
  return ok({ verified: true, user });
}
