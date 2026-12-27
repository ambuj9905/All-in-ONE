import { requireAdmin } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, num, ok, readJson, safeImagePath, slugify, str } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const existing = await dbGet<{ id: number; slug: string }>("SELECT id, slug FROM categories WHERE id = ?", id);
  if (!existing) return fail("Category not found.", 404);
  const body = await readJson(req);
  const name = str(body.name, 80);
  if (name.length < 2) return fail("Category name is required.");
  const base = slugify(str(body.slug, 80) || name) || existing.slug;
  let candidate = base;
  let n = 2;
  while (await dbGet("SELECT id FROM categories WHERE slug = ? AND id != ?", candidate, id)) candidate = `${base}-${n++}`;
  await dbRun(
    "UPDATE categories SET name = ?, slug = ?, description = ?, image = ?, sort_order = ? WHERE id = ?",
    name,
    candidate,
    str(body.description, 500),
    safeImagePath(str(body.image, 500), "/images/catalogue/4-section-container.webp"),
    num(body.sort_order, 0),
    id
  );
  return ok({});
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const count = await dbGet<{ c: number }>("SELECT COUNT(*) AS c FROM products WHERE category_id = ?", id);
  if (Number(count?.c ?? 0) > 0) return fail("Move or delete the products in this category first.", 409);
  const res = await dbRun("DELETE FROM categories WHERE id = ?", id);
  if (Number(res.changes) === 0) return fail("Category not found.", 404);
  return ok({});
}
