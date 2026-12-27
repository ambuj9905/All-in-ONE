import { requireAdmin } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, num, ok, readJson, safeImagePath, slugify, str } from "@/lib/api";
import { getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  return ok({ categories: await getCategories() });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const body = await readJson(req);
  const name = str(body.name, 80);
  if (name.length < 2) return fail("Category name is required.");
  let slug = slugify(str(body.slug, 80) || name);
  if (!slug) slug = `category-${Date.now()}`;
  let candidate = slug;
  let n = 2;
  while (await dbGet("SELECT id FROM categories WHERE slug = ?", candidate)) candidate = `${slug}-${n++}`;
  const res = await dbRun(
    "INSERT INTO categories (name, slug, description, image, sort_order) VALUES (?, ?, ?, ?, ?)",
    name,
    candidate,
    str(body.description, 500),
    safeImagePath(str(body.image, 500), "/images/catalogue/4-section-container.webp"),
    num(body.sort_order, 0)
  );
  return ok({ id: Number(res.lastInsertRowid), slug: candidate }, 201);
}
