import { tooMany } from "@/lib/rate-limit";
import { isValidEmail, isValidPhone } from "@/lib/auth";
import { dbGet } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { isSmsEnabled, sendOtp, type OtpPurpose } from "@/lib/otp";

type UserRow = { id: number; email: string; phone: string };

async function findUser(identifier: string): Promise<UserRow | undefined> {
  if (identifier.includes("@")) {
    return dbGet<UserRow>("SELECT id, email, phone FROM users WHERE email = ?", identifier);
  }
  const digits = identifier.replace(/\D/g, "");
  return dbGet<UserRow>(
    `SELECT id, email, phone FROM users WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'(',''),')',''),'+','') LIKE ?`,
    `%${digits.slice(-10)}`
  );
}

export async function POST(req: Request) {
  const body = await readJson(req);
  const identifier = str(body.identifier, 160).toLowerCase();
  const rawPurpose = str(body.purpose, 20);
  const purpose: OtpPurpose = rawPurpose === "signup" ? "signup" : rawPurpose === "reset" ? "reset" : "login";
  if (!identifier) return fail("Enter your email address or mobile number.");
  if (await tooMany(req, "otp-send", identifier)) return fail("Too many attempts. Please try again after 15 minutes.", 429);

  const byEmail = identifier.includes("@");
  if (byEmail && !isValidEmail(identifier)) return fail("Enter a valid email address.");
  if (!byEmail && !isValidPhone(identifier)) return fail("Enter a valid 10-digit mobile number or email address.");

  const user = await findUser(identifier);
  if (!user) {
    return fail(
      purpose === "login"
        ? "No account found with these details. Please create an account first."
        : "No account found with these details.",
      404
    );
  }

  if (!byEmail && !isSmsEnabled()) {
    return fail(
      "Mobile SMS is not enabled yet. Please use your email address to get the code, or sign in with your password. SMS OTP will work as soon as Fast2SMS keys are added.",
      400
    );
  }

  const result = await sendOtp({
    userId: user.id,
    purpose,
    email: byEmail ? user.email : purpose === "signup" ? user.email : undefined,
    phone: !byEmail ? user.phone : undefined,
  });
  if (!result.ok) return fail(result.message, 429, result.retryAfter ? { retry_after: result.retryAfter } : {});
  return ok({ sent: true, channel: result.channel, message: result.message });
}
