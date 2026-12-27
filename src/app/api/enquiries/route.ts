import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";

export async function POST(req: Request) {
  const body = await readJson(req);
  const name = str(body.name, 80);
  const email = str(body.email, 160).toLowerCase();
  const phone = str(body.phone, 30);
  const company = str(body.company, 120);
  const message = str(body.message, 3000);
  const type = str(body.type, 30) || "contact";
  const productId = body.product_id ? Number(body.product_id) : null;

  if (name.length < 2) return fail("Please enter your name.");
  if (!email && !phone) return fail("Please add an email address or mobile number so we can reply.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Please enter a valid email address.");
  if (message.length < 5) return fail("Please add a short message.");

  let validProduct: number | null = null;
  if (productId) {
    const p = await dbGet<{ id: number }>("SELECT id FROM products WHERE id = ?", productId);
    if (p) validProduct = Number(p.id);
  }
  const result = await dbRun(
    "INSERT INTO enquiries (name, email, phone, company, product_id, message, type) VALUES (?, ?, ?, ?, ?, ?, ?)",
    name,
    email,
    phone,
    company,
    validProduct,
    message,
    type.slice(0, 30)
  );
  return ok(
    { id: Number(result.lastInsertRowid), message: "Thank you! Your enquiry has been received. Our team will reply within one working day." },
    201
  );
}
