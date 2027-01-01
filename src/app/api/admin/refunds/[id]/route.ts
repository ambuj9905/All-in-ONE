import { refundRazorpayPayment } from "@/lib/razorpay";
import { requireAdmin } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { addNotification } from "@/lib/community";
import { logActivity } from "@/lib/otp";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const body = await readJson(req);
  const status = str(body.status, 20);
  const note = str(body.admin_note, 500);
  if (!["approved", "rejected", "refunded", "pending"].includes(status)) return fail("Invalid status.");
  const row = await dbGet<{ id: number; order_id: number; order_number: string; user_id: number | null; kind: string }>(
    "SELECT id, order_id, order_number, user_id, kind FROM refund_requests WHERE id = ?",
    id
  );
  if (!row) return fail("Request not found.", 404);
  if (status === "refunded") {
    const order = await dbGet<{ total: number; payment_status: string; razorpay_payment_id: string }>(
      "SELECT total, payment_status, razorpay_payment_id FROM orders WHERE id = ?",
      row.order_id
    );
    if (order?.payment_status === "paid" && order.razorpay_payment_id) {
      try {
        await refundRazorpayPayment(order.razorpay_payment_id, Math.round(Number(order.total) * 100));
      } catch (err) {
        return fail(err instanceof Error ? err.message : "Razorpay refund failed.", 502);
      }
    }
  }
  await dbRun("UPDATE refund_requests SET status = ?, admin_note = ?, updated_at = datetime('now') WHERE id = ?", status, note, id);

  if (row.user_id) {
    const label = status === "approved" ? "approved" : status === "rejected" ? "rejected" : status === "refunded" ? "marked as refunded" : "updated";
    await addNotification(
      Number(row.user_id),
      `${row.kind === "refund" ? "Refund" : "Cancellation"} request ${label}`,
      `Order ${row.order_number}: your request is ${label}.${note ? " Note from our team: " + note : ""}`,
      "/account?tab=requests"
    );
  }
  // Approved cancellation cancels the order; approved/refunded marks the payment as refunded.
  if (status === "approved" && row.kind === "cancellation") {
    await dbRun("UPDATE orders SET status = 'cancelled' WHERE id = ?", row.order_id);
  }
  if (status === "refunded") {
    await dbRun("UPDATE orders SET payment_status = 'refunded' WHERE id = ?", row.order_id);
  }
  await logActivity(admin.email, `refund_${status}`, `Request #${id} · Order ${row.order_number}`);
  return ok({ status });
}
