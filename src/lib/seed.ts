import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { categoriesSeed, productsSeed, bannersSeed } from "./seed-data";
import { SITE } from "./settings";
import type { DbAdapter, DbStatement } from "./db-adapter";

/** Used only when ADMIN_PASSWORD is not set in the environment. */
const DEFAULT_ADMIN_PASSWORD = "Aio@Sasaram#9162";

export async function seedDatabase(db: DbAdapter) {
  const userRow = await db.get<{ c: number }>("SELECT COUNT(*) AS c FROM users");
  const userCount = Number(userRow?.c ?? 0);
  if (userCount === 0) {
    const adminEmail = (process.env.ADMIN_EMAIL || "").split(",")[0].trim() || "admin@allinone.com";
    const envPassword = (process.env.ADMIN_PASSWORD || "").trim();
    const adminPassword = envPassword || DEFAULT_ADMIN_PASSWORD;
    await db.run(
      "INSERT OR IGNORE INTO users (name, email, phone, password_hash, role, provider) VALUES (?, ?, ?, ?, 'admin', 'email')",
      ["Store Admin", adminEmail, SITE.phone, bcrypt.hashSync(adminPassword, 10)]
    );
    if (!envPassword) {
      console.log(`\nAdmin login: ${adminEmail} (password: ${DEFAULT_ADMIN_PASSWORD} — change it after first sign-in)\n`);
    }
  }

  const productRow = await db.get<{ c: number }>("SELECT COUNT(*) AS c FROM products");
  if (Number(productRow?.c ?? 0) > 0) return;

  const categoryStatements: DbStatement[] = categoriesSeed.map((c) => ({
    sql: "INSERT OR IGNORE INTO categories (name, slug, description, image, sort_order) VALUES (?, ?, ?, ?, ?)",
    params: [c.name, c.slug, c.description, c.image, c.sort_order],
  }));
  await db.batch(categoryStatements);

  const categoryRows = await db.all<{ id: number; slug: string }>("SELECT id, slug FROM categories");
  const categoryMap = new Map(categoryRows.map((r) => [r.slug, Number(r.id)]));
  const fallbackCategoryId = categoryRows.length > 0 ? Number(categoryRows[0].id) : 1;

  const productStatements: DbStatement[] = productsSeed.map((p) => ({
    sql: `INSERT OR IGNORE INTO products (name, slug, category_id, short_description, description, price, price_max, mrp, moq, images, is_new, is_featured, badge)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    params: [
      p.name,
      p.slug,
      categoryMap.get(p.category) ?? fallbackCategoryId,
      p.short_description,
      p.description,
      p.price,
      Math.max(p.price, p.price_max ?? 0),
      p.mrp,
      p.moq,
      JSON.stringify(p.images),
      p.is_new ?? 0,
      p.is_featured ?? 0,
      p.badge ?? "",
    ],
  }));
  await db.batch(productStatements);

  const bannerStatements: DbStatement[] = bannersSeed.map((b) => ({
    sql: "INSERT OR IGNORE INTO banners (title, subtitle, button_text, button_link, image, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)",
    params: [b.title, b.subtitle, b.button_text, b.button_link, b.image, b.active, b.sort_order],
  }));
  await db.batch(bannerStatements);
}

/** Small helper used where the old code generated random identifiers. */
export function newId(): string {
  return crypto.randomUUID();
}
