import { requireAdmin } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, num, ok, readJson, safeImagePath, slugify, str } from "@/lib/api";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  return ok({ products: await getProducts() });
}

function cleanImages(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => safeImagePath(v, ""))
    .filter((v) => v.length > 0)
    .slice(0, 8);
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const body = await readJson(req);
  const name = str(body.name, 140);
  const categoryId = num(body.category_id);
  const price = num(body.price);
  const rawPriceMax = num(body.price_max, 0);
  const priceMax = rawPriceMax > 0 ? Math.max(price, rawPriceMax) : price;
  const mrp = num(body.mrp, 0);
  const moq = Math.max(1, Math.floor(num(body.moq, 1)));
  const images = cleanImages(body.images);

  if (name.length < 2) return fail("Product name is required.");
  if (!categoryId) return fail("Choose a category.");
  if (price <= 0) return fail("Price must be greater than zero.");
  if (images.length === 0) return fail("Add at least one product image.");

  const category = await dbGet("SELECT id FROM categories WHERE id = ?", categoryId);
  if (!category) return fail("Selected category does not exist.");

  let slug = slugify(str(body.slug, 100) || name);
  if (!slug) slug = `product-${Date.now()}`;
  let candidate = slug;
  let n = 2;
  while (await dbGet("SELECT id FROM products WHERE slug = ?", candidate)) {
    candidate = `${slug}-${n++}`;
  }

  const res = await dbRun(
    `INSERT INTO products (name, slug, category_id, short_description, description, price, price_max, mrp, moq, images, is_new, is_featured, in_stock, badge)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    name,
    candidate,
    categoryId,
    str(body.short_description, 300),
    str(body.description, 5000),
    price,
    priceMax,
    Math.max(mrp, 0),
    moq,
    JSON.stringify(images),
    body.is_new ? 1 : 0,
    body.is_featured ? 1 : 0,
    body.in_stock === false || body.in_stock === 0 ? 0 : 1,
    str(body.badge, 40)
  );
  if (typeof body.stock === "string" || typeof body.stock === "number") {
    const stock = String(body.stock).trim() === "" ? null : Math.max(0, Math.floor(num(body.stock, 0)));
    await dbRun("UPDATE products SET stock = ? WHERE id = ?", stock, Number(res.lastInsertRowid));
  }
  return ok({ id: Number(res.lastInsertRowid), slug: candidate }, 201);
}
