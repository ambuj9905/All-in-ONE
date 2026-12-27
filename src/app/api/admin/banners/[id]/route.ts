import { requireAdmin } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, num, ok, readJson, safeImagePath, str } from "@/lib/api";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const existing = await dbGet("SELECT id FROM banners WHERE id = ?", id);
  if (!existing) return fail("Banner not found.", 404);
  const body = await readJson(req);
  const title = str(body.title, 160);
  if (title.length < 3) return fail("Banner title is required.");
  await dbRun(
    "UPDATE banners SET title = ?, subtitle = ?, button_text = ?, button_link = ?, image = ?, active = ?, sort_order = ? WHERE id = ?",
    title,
    str(body.subtitle, 500),
    str(body.button_text, 60) || "Explore Catalogue",
    str(body.button_link, 300) || "/catalogue",
    safeImagePath(str(body.image, 500), "/images/catalogue/swastik-diya-gold-silver-german-silver.webp"),
    body.active ? 1 : 0,
    num(body.sort_order, 0),
    id
  );
  return ok({});
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const res = await dbRun("DELETE FROM banners WHERE id = ?", id);
  if (Number(res.changes) === 0) return fail("Banner not found.", 404);
  return ok({});
}
