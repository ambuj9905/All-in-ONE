import { requireAdmin } from "@/lib/auth";
import { dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { logActivity } from "@/lib/otp";
import { addNotification } from "@/lib/community";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const status = str((await readJson(req)).status, 20);
  if (!["approved", "rejected", "pending"].includes(status)) return fail("Invalid status.");
  const res = await dbRun("UPDATE reviews SET status = ? WHERE id = ?", status, id);
  if (Number(res.changes) === 0) return fail("Review not found.", 404);
  await logActivity(admin.email, "review_" + status, `Review #${id}`);
  return ok({ status });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const res = await dbRun("DELETE FROM reviews WHERE id = ?", id);
  if (Number(res.changes) === 0) return fail("Review not found.", 404);
  return ok({});
}

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  void params;
  void addNotification;
  return fail("Not supported.", 405);
}
