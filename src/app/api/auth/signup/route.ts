import bcrypt from "bcryptjs";
import { isValidEmail, isValidPhone } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { mapUser } from "@/lib/queries";
import { logActivity, sendOtp } from "@/lib/otp";

export async function POST(req: Request) {
  const body = await readJson(req);
  const name = str(body.name, 80);
  const email = str(body.email, 160).toLowerCase();
  const phone = str(body.phone, 30);
  const password = typeof body.password === "string" ? body.password : "";

  if (name.length < 2) return fail("Please enter your full name.");
  if (!isValidEmail(email)) return fail("Please enter a valid email address.");
  if (!isValidPhone(phone)) return fail("Please enter a valid mobile number.");
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return fail("Password must be at least 8 characters and include a letter and a number.");
  }

  const existingEmail = await dbGet("SELECT id FROM users WHERE email = ?", email);
  if (existingEmail) return fail("An account with this email already exists. Please sign in instead.", 409);
  const digits = phone.replace(/\D/g, "");
  const existingPhone = await dbGet<{ id: number }>(
    "SELECT id FROM users WHERE REPLACE(REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'(',''),')','') LIKE ?",
    `%${digits.slice(-10)}`
  );
  if (existingPhone) return fail("An account with this mobile number already exists. Please sign in instead.", 409);

  const result = await dbRun(
    "INSERT INTO users (name, email, phone, password_hash, role, provider, email_verified, phone_verified) VALUES (?, ?, ?, ?, 'customer', 'email', 0, 0)",
    name,
    email,
    phone,
    bcrypt.hashSync(password, 10)
  );
  const userId = Number(result.lastInsertRowid);
  const row = await dbGet<Record<string, unknown>>("SELECT * FROM users WHERE id = ?", userId);
  const user = mapUser(row as Record<string, unknown>);

  const otp = await sendOtp({ userId, purpose: "signup", email, phone });
  await logActivity(email, "signup", "New account created");
  return ok(
    {
      needs_verification: true,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
      message: otp.message,
      otp_sent: otp.ok,
    },
    201
  );
}
