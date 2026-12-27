import { requireAdmin } from "@/lib/auth";
import { dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";

const STATUSES = ["new", "in_progress", "closed"];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const status = str((await readJson(req)).status, 30);
  if (!STATUSES.includes(status)) return fail("Invalid status.");
  const res = await dbRun("UPDATE enquiries SET status = ? WHERE id = ?", status, id);
  if (Number(res.changes) === 0) return fail("Enquiry not found.", 404);
  return ok({});
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const res = await dbRun("DELETE FROM enquiries WHERE id = ?", id);
  if (Number(res.changes) === 0) return fail("Enquiry not found.", 404);
  return ok({});
}
