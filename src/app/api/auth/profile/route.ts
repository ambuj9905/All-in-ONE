import bcrypt from "bcryptjs";
import { getCurrentUser, isValidPhone } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { mapUser } from "@/lib/queries";

export async function PUT(req: Request) {
  const current = await getCurrentUser();
  if (!current) return fail("Please sign in to continue.", 401);
  const body = await readJson(req);
  const name = str(body.name, 80);
  const phone = str(body.phone, 30);
  if (name.length < 2) return fail("Please enter your full name.");
  if (!isValidPhone(phone)) return fail("Please enter a valid mobile number.");
  const last10 = phone.replace(/\D/g, "").slice(-10);
  const taken = await dbGet(
    "SELECT id FROM users WHERE id != ? AND REPLACE(REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'(',''),')','') LIKE ?",
    current.id,
    `%${last10}`
  );
  if (taken) return fail("This mobile number is already used by another account.", 409);
  if (last10 !== String(current.phone || "").replace(/\D/g, "").slice(-10)) {
    await dbRun("UPDATE users SET phone_verified = 0 WHERE id = ?", current.id);
  }
  await dbRun("UPDATE users SET name = ?, phone = ? WHERE id = ?", name, phone, current.id);
  const row = await dbGet<Record<string, unknown>>("SELECT * FROM users WHERE id = ?", current.id);
  const user = mapUser(row as Record<string, unknown>);
  return ok({ user });
}

export async function PATCH(req: Request) {
  const current = await getCurrentUser();
  if (!current) return fail("Please sign in to continue.", 401);
  const body = await readJson(req);
  const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
  if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    return fail("New password must be at least 8 characters and include a letter and a number.");
  }
  const row = await dbGet<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", current.id);
  if (!row?.password_hash || !bcrypt.compareSync(currentPassword, row.password_hash)) {
    return fail("Your current password is incorrect.");
  }
  await dbRun("UPDATE users SET password_hash = ? WHERE id = ?", bcrypt.hashSync(newPassword, 10), current.id);
  return ok({ message: "Password changed successfully." });
}
