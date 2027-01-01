import { tooMany } from "@/lib/rate-limit";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";
import { dbGet } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { mapUser } from "@/lib/queries";

export async function POST(req: Request) {
  const body = await readJson(req);
  const email = str(body.email, 160).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) return fail("Enter your admin email and password.");
  if (await tooMany(req, "admin", email)) return fail("Too many attempts. Please try again after 15 minutes.", 429);
  const row = await dbGet<Record<string, unknown>>("SELECT * FROM users WHERE email = ?", email);
  if (!row || row.role !== "admin" || !row.password_hash || !bcrypt.compareSync(password, String(row.password_hash))) {
    return fail("Invalid admin credentials.", 401);
  }
  const user = mapUser(row);
  await createSession(user.id);
  return ok({ user });
}
