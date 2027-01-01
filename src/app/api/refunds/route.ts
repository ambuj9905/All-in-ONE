import { getCurrentUser } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, num, readJson, str } from "@/lib/api";
import { addNotification } from "@/lib/community";
import { logActivity } from "@/lib/otp";
import { notifyAdminEmail } from "@/lib/notify";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to request a cancellation or refund.", 401);
  const body = await readJson(req);
  const orderId = num(body.order_id, 0);
  const kind = str(body.kind, 20) === "refund" ? "refund" : "cancellation";
  const reason = str(body.reason, 160);
  const details = str(body.details, 1000);
  if (!orderId) return fail("Choose an order.");
  if (reason.length < 3) return fail("Please choose a reason.");
  const order = await dbGet<{ id: number; order_number: string; user_id: number | null; status: string; total: number; customer_name: string; email: string; phone: string }>(
    "SELECT id, order_number, user_id, status, total, customer_name, email, phone FROM orders WHERE id = ?",
    orderId
  );
  if (!order) return fail("Order not found.", 404);
  if (Number(order.user_id) !== user.id && String(order.email).toLowerCase() !== user.email.toLowerCase()) {
    return fail("You can only request changes for your own orders.", 403);
  }
  if (order.status === "cancelled") return fail("This order is already cancelled.");
  if (kind === "cancellation" && ["shipped", "delivered"].includes(order.status)) {
    return fail("This order is already shipped. Please choose a refund or return request instead.");
  }
  const open = await dbGet("SELECT id FROM refund_requests WHERE order_id = ? AND status = 'pending'", orderId);
  if (open) return fail("You already have a pending request for this order. Our team will contact you soon.", 409);

  const res = await dbRun(
    "INSERT INTO refund_requests (order_id, order_number, user_id, name, email, phone, kind, reason, details) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    orderId,
    order.order_number,
    user.id,
    user.name,
    user.email,
    user.phone,
    kind,
    reason,
    details
  );
  await addNotification(
    user.id,
    `${kind === "refund" ? "Refund" : "Cancellation"} request received`,
    `We received your request for order ${order.order_number}. Our team will review it and update you.`,
    "/account?tab=requests"
  );
  await logActivity(user.email, `refund_request_${kind}`, `Order ${order.order_number}: ${reason}`);
  notifyAdminEmail(
    `${kind === "refund" ? "Refund" : "Cancellation"} request — ${order.order_number}`,
    `Customer: ${user.name} (${user.email}, ${user.phone})\nOrder: ${order.order_number} · ${order.total}\nReason: ${reason}\nDetails: ${details || "-"}`,
    "/admin/refunds"
  ).catch(() => {});
  return ok({ id: Number(res.lastInsertRowid), message: "Your request has been sent to our team. We will contact you soon." }, 201);
}
