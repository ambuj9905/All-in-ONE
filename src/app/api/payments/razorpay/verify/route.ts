import { fail, ok, readJson, str } from "@/lib/api";
import { dbGet, dbRun } from "@/lib/db";
import {
  captureRazorpayPayment,
  fetchRazorpayPayment,
  isRazorpayEnabled,
  verifyCheckoutSignature,
} from "@/lib/razorpay";
import { notifyOrderPaid } from "@/lib/email";

export const dynamic = "force-dynamic";

type OrderRow = {
  id: number;
  order_number: string;
  total: number;
  payment_status: string;
  status: string;
};

/**
 * Called by the browser after Razorpay Checkout succeeds. The signature is
 * verified on the server before the order is marked paid.
 */
export async function POST(req: Request) {
  if (!isRazorpayEnabled()) return fail("Online payment is not configured yet.", 503);

  const body = await readJson(req);
  const orderId = str(body.razorpay_order_id, 100);
  const paymentId = str(body.razorpay_payment_id, 100);
  const signature = str(body.razorpay_signature, 200);
  if (!orderId || !paymentId || !signature) return fail("Missing payment details.");

  if (!verifyCheckoutSignature(orderId, paymentId, signature)) {
    return fail("Payment verification failed. Please contact us with your order number.", 400);
  }

  const order = await dbGet<OrderRow>(
    "SELECT id, order_number, total, payment_status, status FROM orders WHERE razorpay_order_id = ? OR id = (SELECT order_id FROM payment_attempts WHERE razorpay_order_id = ?)",
    orderId, orderId
  );
  if (!order) return fail("Order not found for this payment.", 404);
  if (order.payment_status === "paid") return ok({ order_number: order.order_number, paid: true });

  const expectedPaise = Math.round(Number(order.total) * 100);
  let payment = null;
  try {
    payment = await fetchRazorpayPayment(paymentId);
  } catch {
    // If the payment status API is temporarily unreachable, the valid signature
    // still proves Razorpay created this payment for this order.
    payment = null;
  }
  if (payment) {
    if (payment.order_id !== orderId) return fail("Payment does not match this order.", 400);
    if (Number(payment.amount) !== expectedPaise) {
      return fail("Paid amount does not match the order total. Please contact us.", 400);
    }
    if (payment.status === "authorized") {
      try {
        payment = await captureRazorpayPayment(paymentId, expectedPaise);
      } catch {
        return fail(
          "Payment is authorised but not captured yet. Please contact us if the amount was debited.",
          409
        );
      }
    }
    if (payment.status !== "captured") {
      return fail("Payment is not complete yet. Please check your order confirmation in a moment.", 409);
    }
  }

  const updated = await dbRun(
    `UPDATE orders
     SET payment_status = 'paid',
         razorpay_payment_id = ?,
         paid_at = datetime('now'),
         status = CASE WHEN status = 'pending' THEN 'confirmed' ELSE status END
     WHERE id = ? AND payment_status != 'paid'`,
    paymentId,
    order.id
  );

  // Send the payment confirmation and admin alert once (webhook may also try).
  if (Number(updated.changes) === 1) {
    try {
      await notifyOrderPaid(order.id, new URL(req.url).origin);
    } catch (err) {
      console.error("Paid order notification failed:", err);
    }
  }

  return ok({ order_number: order.order_number, paid: true });
}

