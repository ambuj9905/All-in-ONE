import { dbGet, dbRun } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { notifyOrderPaid } from "@/lib/email";

export const dynamic = "force-dynamic";

type OrderRow = {
  id: number;
  order_number: string;
  total: number;
  payment_status: string;
  status: string;
};

type WebhookEvent = {
  event?: string;
  payload?: {
    payment?: { entity?: { id?: string; order_id?: string; amount?: number; status?: string } };
    order?: { entity?: { id?: string; amount?: number; status?: string } };
  };
};

function json(data: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * Razorpay webhook. Configure this URL in the Razorpay Dashboard:
 *   https://your-domain.com/api/payments/razorpay/webhook
 * Events: payment.captured, payment.failed, order.paid
 */
export async function POST(req: Request) {
  if (!(process.env.RAZORPAY_WEBHOOK_SECRET || "").trim()) {
    return json({ ok: false, error: "Webhook secret is not configured." }, 503);
  }
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  if (!verifyWebhookSignature(rawBody, signature)) {
    return json({ ok: false, error: "Invalid webhook signature." }, 400);
  }

  let event: WebhookEvent;
  try {
    event = JSON.parse(rawBody) as WebhookEvent;
  } catch {
    return json({ ok: false, error: "Invalid webhook payload." }, 400);
  }

  const type = String(event.event || "");
  const payment = event.payload?.payment?.entity;
  const orderEntity = event.payload?.order?.entity;

  if (type === "payment.captured" || type === "order.paid") {
    const razorpayOrderId = String(
      (type === "payment.captured" ? payment?.order_id : orderEntity?.id) || ""
    );
    const amount = Number(type === "payment.captured" ? payment?.amount : orderEntity?.amount);
    const paymentId = String(payment?.id || "");
    if (razorpayOrderId) {
      const order = await dbGet<OrderRow>(
        "SELECT id, order_number, total, payment_status, status FROM orders WHERE razorpay_order_id = ? OR id = (SELECT order_id FROM payment_attempts WHERE razorpay_order_id = ?)",
        razorpayOrderId, razorpayOrderId
      );
      if (order && order.payment_status !== "paid") {
        const expectedPaise = Math.round(Number(order.total) * 100);
        if (Number.isFinite(amount) && amount === expectedPaise) {
          const updated = await dbRun(
            `UPDATE orders
             SET payment_status = 'paid',
                 razorpay_payment_id = CASE WHEN ? != '' THEN ? ELSE razorpay_payment_id END,
                 paid_at = datetime('now'),
                 status = CASE WHEN status = 'pending' THEN 'confirmed' ELSE status END
             WHERE id = ? AND payment_status != 'paid'`,
            paymentId,
            paymentId,
            order.id
          );
          if (Number(updated.changes) === 1) {
            try {
              await notifyOrderPaid(order.id, new URL(req.url).origin);
            } catch (err) {
              console.error("Paid order notification failed:", err);
            }
          }
        }
      }
    }
  } else if (type === "payment.failed") {
    const razorpayOrderId = String(payment?.order_id || "");
    const paymentId = String(payment?.id || "");
    if (razorpayOrderId) {
      await dbRun(
        `UPDATE orders
         SET payment_status = 'failed',
             razorpay_payment_id = CASE WHEN ? != '' THEN ? ELSE razorpay_payment_id END
         WHERE razorpay_order_id = ? AND payment_status NOT IN ('paid', 'refunded')`,
        paymentId,
        paymentId,
        razorpayOrderId
      );
    }
  }

  return json({ ok: true, received: true });
}
