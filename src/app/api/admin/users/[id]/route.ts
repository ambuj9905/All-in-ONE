import { requireAdmin } from "@/lib/auth";
import { dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const role = str((await readJson(req)).role, 20);
  if (!["customer", "admin"].includes(role)) return fail("Invalid role.");
  if (id === admin.id) return fail("You cannot change your own role.");
  const res = await dbRun("UPDATE users SET role = ? WHERE id = ?", role, id);
  if (Number(res.changes) === 0) return fail("User not found.", 404);
  return ok({});
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  if (id === admin.id) return fail("You cannot delete your own account.");
  const res = await dbRun("DELETE FROM users WHERE id = ?", id);
  if (Number(res.changes) === 0) return fail("User not found.", 404);
  return ok({});
}
