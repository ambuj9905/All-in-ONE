import { requireAdmin } from "@/lib/auth";
import { dbRun } from "@/lib/db";
import { fail, num, ok, readJson, safeImagePath, str } from "@/lib/api";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const body = await readJson(req);
  const title = str(body.title, 160);
  if (title.length < 3) return fail("Banner title is required.");
  const image = safeImagePath(str(body.image, 500), "/images/catalogue/swastik-diya-gold-silver-german-silver.webp");
  const res = await dbRun(
    "INSERT INTO banners (title, subtitle, button_text, button_link, image, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)",
    title,
    str(body.subtitle, 500),
    str(body.button_text, 60) || "Explore Catalogue",
    str(body.button_link, 300) || "/catalogue",
    image,
    body.active ? 1 : 0,
    num(body.sort_order, 0)
  );
  return ok({ id: Number(res.lastInsertRowid) }, 201);
}
