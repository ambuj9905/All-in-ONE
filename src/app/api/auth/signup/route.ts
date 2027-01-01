import { isValidEmail, isValidPhone } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { logActivity, sendOtp } from "@/lib/otp";

function last10(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

function cleanPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
}

export async function POST(req: Request) {
  const body = await readJson(req);
  const name = str(body.name, 80);
  const phoneRaw = str(body.phone, 30);
  const email = str(body.email, 160).toLowerCase();

  if (name.length < 2) return fail("Enter your full name.");
  if (!isValidPhone(phoneRaw)) return fail("Enter a valid 10-digit mobile number.");
  if (!email) return fail("Enter your email address to get the OTP.");
  if (!isValidEmail(email)) return fail("Enter a valid email address.");

  const digits = last10(phoneRaw);
  const phone = cleanPhone(phoneRaw);

  const existingPhone = await dbGet<Record<string, unknown>>(
    "SELECT * FROM users WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'(',''),')',''),'+','') LIKE ?",
    `%${digits}`
  );

  if (existingPhone) {
    const pending =
      existingPhone.role !== "admin" &&
      !Number(existingPhone.phone_verified) &&
      !Number(existingPhone.email_verified) &&
      !String(existingPhone.password_hash || "");
    if (!pending) {
      return fail("This mobile number already has an account. Please sign in with your email, or contact us on WhatsApp.", 409);
    }
    if (email) {
      const otherEmail = await dbGet<{ id: number }>("SELECT id FROM users WHERE email = ? AND id != ?", email, Number(existingPhone.id));
      if (otherEmail) return fail("This email already has an account. Please sign in instead.", 409);
      await dbRun("UPDATE users SET name = ?, email = ? WHERE id = ?", name, email, Number(existingPhone.id));
    } else {
      await dbRun("UPDATE users SET name = ? WHERE id = ?", name, Number(existingPhone.id));
    }
  } else {
    if (email) {
      const existingEmail = await dbGet<{ id: number }>("SELECT id FROM users WHERE email = ?", email);
      if (existingEmail) return fail("This email already has an account. Please sign in instead.", 409);
    }
    await dbRun(
      "INSERT INTO users (name, email, phone, password_hash, role, provider, email_verified, phone_verified) VALUES (?, ?, ?, '', 'customer', 'phone', 0, 0)",
      name,
      email,
      phone
    );
  }

  const user = existingPhone
    ? existingPhone
    : await dbGet<Record<string, unknown>>("SELECT * FROM users WHERE phone = ?", phone);
  const userId = Number(user?.id ?? 0);
  const otp = await sendOtp({ userId, purpose: "signup", email, prefer: "email" });
  if (!otp.ok) {
    // Do not keep a half-made account that never received a code.
    if (!existingPhone && userId) {
      try {
        await dbRun("DELETE FROM users WHERE id = ?", userId);
      } catch {
        // ignore cleanup failure
      }
    }
    return fail(otp.message, otp.retryAfter ? 429 : 503, otp.retryAfter ? { retry_after: otp.retryAfter } : {});
  }

  await logActivity(phone, "signup", "New account created");
  return ok(
    {
      needs_verification: true,
      identifier: email,
      channel: otp.channel,
      message: otp.message,
      otp_sent: true,
    },
    201
  );
}
