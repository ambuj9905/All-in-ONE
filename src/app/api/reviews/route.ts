import { getCurrentUser } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, num, readJson, str } from "@/lib/api";
import { getApprovedReviews, getReviewStats } from "@/lib/community";
import { logActivity } from "@/lib/otp";
import { notifyAdminEmail } from "@/lib/notify";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const productId = Number(url.searchParams.get("product_id"));
  if (!Number.isInteger(productId) || productId <= 0) return fail("Product is required.");
  const [reviews, stats] = await Promise.all([getApprovedReviews(productId), getReviewStats(productId)]);
  return ok({ reviews, stats });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to write a review.", 401);
  const body = await readJson(req);
  const productId = num(body.product_id, 0);
  const rating = Math.min(5, Math.max(1, Math.round(num(body.rating, 5))));
  const title = str(body.title, 120);
  const text = str(body.body, 1500);
  if (!productId) return fail("Product is required.");
  if (text.length < 10) return fail("Please write at least 10 characters in your review.");
  const product = await dbGet<{ id: number; name: string }>("SELECT id, name FROM products WHERE id = ?", productId);
  if (!product) return fail("Product not found.", 404);
  const existing = await dbGet("SELECT id FROM reviews WHERE product_id = ? AND user_id = ?", productId, user.id);
  if (existing) return fail("You have already reviewed this product.", 409);
  await dbRun(
    "INSERT INTO reviews (product_id, user_id, name, rating, title, body, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')",
    productId,
    user.id,
    user.name,
    rating,
    title,
    text
  );
  await logActivity(user.email, "review", `Review for ${product.name} (${rating}/5)`);
  notifyAdminEmail(`New review waiting for approval — ${product.name}`, `${user.name} rated ${rating}/5.\n\n${title ? title + "\n" : ""}${text}`, "/admin/reviews").catch(() => {});
  return ok({ message: "Thank you! Your review will appear after a quick check by our team." }, 201);
}
