import "server-only";
import { dbAll, dbGet, dbRun } from "./db";
import type { Notification, RefundRequest, Review } from "./types";

type Row = Record<string, unknown>;

export async function addNotification(userId: number, title: string, body = "", link = ""): Promise<void> {
  try {
    await dbRun("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)", userId, title.slice(0, 200), body.slice(0, 1000), link.slice(0, 300));
  } catch {
    // notifications are best-effort
  }
}

export async function getNotifications(userId: number): Promise<Notification[]> {
  const rows = await dbAll<Row>("SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 60", userId);
  return rows.map((r) => ({
    id: Number(r.id),
    user_id: Number(r.user_id),
    title: String(r.title),
    body: String(r.body ?? ""),
    link: String(r.link ?? ""),
    read_at: String(r.read_at ?? ""),
    created_at: String(r.created_at ?? ""),
  }));
}

export async function getUnreadNotificationCount(userId: number): Promise<number> {
  const row = await dbGet<Row>("SELECT COUNT(*) AS c FROM notifications WHERE user_id = ? AND read_at = ''", userId);
  return Number(row?.c ?? 0);
}

function mapReview(r: Row): Review & { product_name?: string; product_slug?: string } {
  return {
    id: Number(r.id),
    product_id: Number(r.product_id),
    user_id: Number(r.user_id),
    name: String(r.name ?? ""),
    rating: Number(r.rating ?? 5),
    title: String(r.title ?? ""),
    body: String(r.body ?? ""),
    status: String(r.status ?? "pending"),
    created_at: String(r.created_at ?? ""),
    ...(r.product_name ? { product_name: String(r.product_name), product_slug: String(r.product_slug ?? "") } : {}),
  };
}

export async function getApprovedReviews(productId: number): Promise<Review[]> {
  const rows = await dbAll<Row>("SELECT * FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY id DESC LIMIT 50", productId);
  return rows.map(mapReview);
}

export async function getReviewStats(productId: number): Promise<{ count: number; average: number }> {
  const row = await dbGet<Row>("SELECT COUNT(*) AS c, AVG(rating) AS a FROM reviews WHERE product_id = ? AND status = 'approved'", productId);
  return { count: Number(row?.c ?? 0), average: Number(row?.a ?? 0) };
}

export async function getReviewsByUser(userId: number): Promise<(Review & { product_name?: string; product_slug?: string })[]> {
  const rows = await dbAll<Row>(
    `SELECT r.*, p.name AS product_name, p.slug AS product_slug FROM reviews r JOIN products p ON p.id = r.product_id
     WHERE r.user_id = ? ORDER BY r.id DESC`,
    userId
  );
  return rows.map(mapReview);
}

export async function getAllReviews(): Promise<(Review & { product_name?: string; product_slug?: string })[]> {
  const rows = await dbAll<Row>(
    `SELECT r.*, p.name AS product_name, p.slug AS product_slug FROM reviews r JOIN products p ON p.id = r.product_id
     ORDER BY CASE r.status WHEN 'pending' THEN 0 ELSE 1 END, r.id DESC LIMIT 300`
  );
  return rows.map(mapReview);
}

function mapRefund(r: Row): RefundRequest {
  return {
    id: Number(r.id),
    order_id: Number(r.order_id),
    order_number: String(r.order_number ?? ""),
    user_id: r.user_id === null || r.user_id === undefined ? null : Number(r.user_id),
    name: String(r.name ?? ""),
    email: String(r.email ?? ""),
    phone: String(r.phone ?? ""),
    kind: String(r.kind ?? "cancellation"),
    reason: String(r.reason ?? ""),
    details: String(r.details ?? ""),
    status: String(r.status ?? "pending"),
    admin_note: String(r.admin_note ?? ""),
    created_at: String(r.created_at ?? ""),
    updated_at: String(r.updated_at ?? ""),
  };
}

export async function getRefundRequestsByUser(userId: number): Promise<RefundRequest[]> {
  const rows = await dbAll<Row>("SELECT * FROM refund_requests WHERE user_id = ? ORDER BY id DESC", userId);
  return rows.map(mapRefund);
}

export async function getAllRefundRequests(): Promise<RefundRequest[]> {
  const rows = await dbAll<Row>("SELECT * FROM refund_requests ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, id DESC");
  return rows.map(mapRefund);
}

export async function getActivity(limit = 100): Promise<{ id: number; actor: string; action: string; detail: string; created_at: string }[]> {
  const rows = await dbAll<Row>("SELECT * FROM activity_log ORDER BY id DESC LIMIT ?", limit);
  return rows.map((r) => ({
    id: Number(r.id),
    actor: String(r.actor ?? ""),
    action: String(r.action ?? ""),
    detail: String(r.detail ?? ""),
    created_at: String(r.created_at ?? ""),
  }));
}
