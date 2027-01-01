import { fail, ok, readJson, str } from "@/lib/api";
import { dbGet, dbRun } from "@/lib/db";
import {
  createRazorpayOrder,
  getRazorpayKeys,
  isRazorpayEnabled,
} from "@/lib/razorpay";
import { SITE } from "@/lib/settings";

export const dynamic = "force-dynamic";

type OrderRow = {
  id: number;
  order_number: string;
  total: number;
  payment_method: string;
  payment_status: string;
  status: string;
};

/** Starts a fresh Razorpay payment for an unpaid online order. */
export async function POST(req: Request) {
  if (!isRazorpayEnabled()) return fail("Online payment is not configured yet.", 503);

  const body = await readJson(req);
  const orderNumber = str(body.order_number, 40);
  if (!orderNumber) return fail("Order number is required.");

  const order = await dbGet<OrderRow>(
    "SELECT id, order_number, total, payment_method, payment_status, status FROM orders WHERE order_number = ?",
    orderNumber
  );
  if (!order) return fail("Order not found.", 404);
  if (order.payment_method !== "razorpay") return fail("This order is not an online payment order.");
  if (order.payment_status === "paid") return fail("This order is already paid.");
  if (order.status === "cancelled") return fail("This order is cancelled. Please place a new order.");

  const keys = getRazorpayKeys()!;
  try {
    const rzpOrder = await createRazorpayOrder({
      amountPaise: Math.round(Number(order.total) * 100),
      receipt: `${order.order_number}-${Date.now().toString(36)}`,
      notes: { order_number: order.order_number },
    });
    await dbRun(
      "INSERT OR IGNORE INTO payment_attempts (razorpay_order_id, order_id) SELECT razorpay_order_id, id FROM orders WHERE id = ? AND razorpay_order_id != ''",
      order.id
    );
    await dbRun(
      "UPDATE orders SET razorpay_order_id = ?, payment_status = 'pending' WHERE id = ?",
      rzpOrder.id,
      order.id
    );
    return ok({
      order_number: order.order_number,
      razorpay: {
        key_id: keys.keyId,
        order_id: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: SITE.name,
        description: `Order ${order.order_number}`,
      },
    });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Could not start online payment. Please try again.", 502);
  }
}
