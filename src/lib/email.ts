import "server-only";
import { dbRun } from "./db";
import { getOrderById } from "./queries";
import type { Order } from "./types";
import { SITE, formatDate, formatINR } from "./settings";
import { courierLabel } from "./courier";

const RESEND_API_BASE = (process.env.RESEND_API_BASE || "https://api.resend.com").replace(/\/$/, "");
const BREVO_API_BASE = (process.env.BREVO_API_BASE || "https://api.brevo.com").replace(/\/$/, "");

export function isEmailEnabled(): boolean {
  return Boolean((process.env.RESEND_API_KEY || "").trim() || (process.env.BREVO_API_KEY || "").trim());
}

/** Splits `Name <email>` or a plain email into the sender parts Brevo needs. */
function parseSender(raw: string, fallbackEmail: string): { name: string; email: string } {
  const match = raw.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (match) {
    return { name: match[1].replace(/^"|"$/g, "").trim() || "ALL IN ONE", email: match[2].trim() };
  }
  const value = raw.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { name: "ALL IN ONE", email: value };
  return { name: "ALL IN ONE", email: fallbackEmail };
}

export function resolveBaseUrl(fallback?: string): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  if (configured && configured !== "http://localhost:3000") return configured.replace(/\/$/, "");
  if (fallback) return fallback.replace(/\/$/, "");
  return configured.replace(/\/$/, "");
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function adminRecipients(): string[] {
  const raw = (process.env.ADMIN_EMAIL || "").trim() || SITE.email;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));
}

export async function sendEmail(input: { to: string[]; subject: string; html: string; text: string }): Promise<boolean> {
  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  const brevoKey = (process.env.BREVO_API_KEY || "").trim();
  if (input.to.length === 0 || (!resendKey && !brevoKey)) return false;

  try {
    if (resendKey) {
      const res = await fetch(`${RESEND_API_BASE}/emails`, {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "ALL IN ONE <onboarding@resend.dev>",
          to: input.to,
          subject: input.subject,
          html: input.html,
          text: input.text,
        }),
      });
      if (!res.ok) {
        console.error("Email send failed (Resend):", res.status, (await res.text()).slice(0, 300));
        return false;
      }
      return true;
    }

    // Brevo: free plan works with a verified Gmail/any sender address, so
    // customer emails work even before a custom domain is bought.
    const sender = parseSender(process.env.EMAIL_FROM || "", "no-reply@allinonewholesale.com");
    const res = await fetch(`${BREVO_API_BASE}/v3/smtp/email`, {
      method: "POST",
      headers: { "api-key": brevoKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender,
        to: input.to.map((email) => ({ email })),
        subject: input.subject,
        htmlContent: input.html,
        textContent: input.text,
      }),
    });
    if (!res.ok) {
      console.error("Email send failed (Brevo):", res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (err) {
    console.error("Email send error:", err instanceof Error ? err.message : err);
    return false;
  }
}

function paymentMethodLabel(method: string): string {
  switch (method) {
    case "razorpay":
      return "Online payment (Razorpay)";
    case "bank_transfer":
      return "Bank transfer (NEFT / RTGS)";
    case "upi":
      return "UPI payment";
    case "cod":
      return "Cash on delivery";
    case "invoice":
      return "Credit terms";
    default:
      return method;
  }
}

function paymentStatusLabel(order: Order): string {
  if (order.payment_status === "paid") return "Paid";
  if (order.payment_status === "failed") return "Payment failed";
  if (order.payment_status === "pending") return "Payment pending";
  if (order.payment_method === "cod") return "Pay on delivery (after confirmation)";
  return "To be confirmed by our team";
}

function itemsHtml(order: Order): string {
  const rows = (order.items || [])
    .map(
      (item) => `<tr>
        <td style="padding:10px 12px;border-bottom:1px solid #eee6d8;font-size:14px;color:#3d2b1f;">${esc(item.product_name)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #eee6d8;font-size:14px;color:#3d2b1f;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #eee6d8;font-size:14px;color:#3d2b1f;text-align:right;">${formatINR(item.price)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #eee6d8;font-size:14px;color:#3d2b1f;text-align:right;font-weight:700;">${formatINR(item.price * item.quantity)}</td>
      </tr>`
    )
    .join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:14px 0;">
    <thead>
      <tr style="background:#faf5ec;">
        <th align="left" style="padding:9px 12px;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#8a6f58;border-bottom:1px solid #eee6d8;">Product</th>
        <th align="center" style="padding:9px 12px;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#8a6f58;border-bottom:1px solid #eee6d8;">Qty</th>
        <th align="right" style="padding:9px 12px;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#8a6f58;border-bottom:1px solid #eee6d8;">Rate</th>
        <th align="right" style="padding:9px 12px;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#8a6f58;border-bottom:1px solid #eee6d8;">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
    <tr><td style="padding:4px 0;font-size:14px;color:#6b5341;">Subtotal</td><td align="right" style="padding:4px 0;font-size:14px;color:#3d2b1f;font-weight:700;">${formatINR(order.subtotal)}</td></tr>
    <tr><td style="padding:4px 0;font-size:14px;color:#6b5341;">Shipping</td><td align="right" style="padding:4px 0;font-size:14px;color:#3d2b1f;font-weight:700;">${order.shipping === 0 ? "FREE" : formatINR(order.shipping)}</td></tr>
    <tr><td style="padding:10px 0 0;font-size:15px;color:#3d2b1f;font-weight:800;border-top:1px solid #eee6d8;">Total <span style="font-weight:400;font-size:12px;color:#8a6f58;">(incl. of all taxes)</span></td><td align="right" style="padding:10px 0 0;font-size:16px;color:#3d2b1f;font-weight:800;border-top:1px solid #eee6d8;">${formatINR(order.total)}</td></tr>
  </table>`;
}

function addressHtml(order: Order): string {
  return `<p style="margin:0;font-size:14px;line-height:1.7;color:#3d2b1f;">
    <strong>${esc(order.customer_name)}</strong>${order.company ? ` · ${esc(order.company)}` : ""}<br />
    ${esc(order.address)}<br />
    ${esc(order.city)}, ${esc(order.state)} — ${esc(order.pincode)}<br />
    Phone: ${esc(order.phone)}<br />
    Email: ${esc(order.email)}
  </p>`;
}

function paymentHtml(order: Order): string {
  return `<p style="margin:0;font-size:14px;line-height:1.7;color:#3d2b1f;">
    <strong>${esc(paymentMethodLabel(order.payment_method))}</strong><br />
    Payment status: ${esc(paymentStatusLabel(order))}
    ${order.razorpay_payment_id ? `<br />Payment ID: ${esc(order.razorpay_payment_id)}` : ""}
    ${order.notes ? `<br />Order note: ${esc(order.notes)}` : ""}
  </p>`;
}

function trackingHtml(order: Order, baseUrl: string): string {
  if (!order.tracking_number) return "";
  const url = order.tracking_url || `${baseUrl}/order-confirmation/${order.order_number}`;
  return `<div style="margin-top:20px;padding:16px 18px;border:1.5px solid #f26a1b;border-radius:12px;background:#fff4ea;">
    <p style="margin:0 0 6px;font-size:13px;font-weight:800;color:#c2410c;text-transform:uppercase;letter-spacing:0.05em;">Shipment tracking</p>
    <p style="margin:0 0 10px;font-size:14px;line-height:1.7;color:#3d2b1f;">
      Courier: <strong>${esc(order.courier_name ? courierLabel(order.courier_name) : "Courier")}</strong><br />
      Tracking number: <strong>${esc(order.tracking_number)}</strong>
    </p>
    <a href="${esc(url)}" style="display:inline-block;padding:10px 18px;background:#f26a1b;color:#ffffff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:700;">Track your parcel</a>
  </div>`;
}

function shell(opts: {
  title: string;
  intro: string;
  body: string;
  baseUrl: string;
  footerNote?: string;
}): string {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>${esc(opts.title)}</title></head>
<body style="margin:0;padding:0;background:#f6f1e7;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f1e7;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #eee6d8;">
        <tr>
          <td style="background:#3d2b1f;padding:20px 26px;">
            <div style="font-size:20px;font-weight:800;letter-spacing:0.06em;color:#ffffff;">ALL IN ONE <span style="font-weight:400;color:#e9c9a8;">Wholesale Co.</span></div>
            <div style="font-size:12px;color:#d9c4ad;margin-top:3px;">Sasaram, Bihar · Wholesale catalogue</div>
          </td>
        </tr>
        <tr>
          <td style="padding:26px;">
            <h1 style="margin:0 0 8px;font-size:21px;color:#3d2b1f;">${esc(opts.title)}</h1>
            <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#5c4738;">${opts.intro}</p>
            ${opts.body}
            ${opts.footerNote ? `<p style="margin:18px 0 0;font-size:13px;line-height:1.65;color:#8a6f58;">${opts.footerNote}</p>` : ""}
          </td>
        </tr>
        <tr>
          <td style="background:#faf5ec;padding:18px 26px;border-top:1px solid #eee6d8;">
            <p style="margin:0 0 4px;font-size:13px;line-height:1.6;color:#6b5341;"><strong>ALL IN ONE Wholesale Co.</strong></p>
            <p style="margin:0 0 4px;font-size:12.5px;line-height:1.6;color:#8a6f58;">${esc(SITE.address)}</p>
            <p style="margin:0;font-size:12.5px;line-height:1.6;color:#8a6f58;">Phone / WhatsApp: ${esc(SITE.phone)} · Email: ${esc(SITE.email)} · ${esc(SITE.hours)}</p>
          </td>
        </tr>
      </table>
      <p style="margin:14px 0 0;font-size:11.5px;color:#a08a75;">This is an automated email for order ${esc(opts.title.match(/AIO-[A-Z0-9-]+/)?.[0] || "")}.</p>
    </td></tr>
  </table>
</body>
</html>`;
}

function actionButtons(baseUrl: string, order: Order, opts?: { tracking?: boolean }): string {
  const orderUrl = `${baseUrl}/order-confirmation/${order.order_number}`;
  const invoiceUrl = `${baseUrl}/invoice/${order.order_number}`;
  const btn = (href: string, label: string, primary = false) =>
    `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border-radius:8px;font-size:14px;font-weight:700;text-decoration:none;${
      primary
        ? "background:#f26a1b;color:#ffffff;"
        : "background:#ffffff;color:#3d2b1f;border:1.5px solid #d9c4ad;"
    }">${esc(label)}</a>`;
  return `<div style="margin-top:18px;">${opts?.tracking ? btn(order.order_number ? order.tracking_url || orderUrl : orderUrl, "Track your parcel", true) : btn(orderUrl, "View your order", true)}${btn(invoiceUrl, "View GST invoice")}</div>`;
}

function confirmationHtml(order: Order, baseUrl: string): string {
  const paid = order.payment_status === "paid";
  const title = `Order ${order.order_number} confirmed`;
  const intro = paid
    ? `Thank you, ${esc(order.customer_name.split(" ")[0])}. We received your payment of <strong>${formatINR(order.total)}</strong> on ${formatDate(order.created_at)}.`
    : `Thank you, ${esc(order.customer_name.split(" ")[0])}. We received your order of <strong>${formatINR(order.total)}</strong> on ${formatDate(order.created_at)}.`;
  const body = `
    ${itemsHtml(order)}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;border-top:1px solid #eee6d8;padding-top:16px;">
      <tr>
        <td valign="top" width="50%" style="padding-right:12px;">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#8a6f58;font-weight:700;">Delivery address</p>
          ${addressHtml(order)}
        </td>
        <td valign="top" width="50%">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#8a6f58;font-weight:700;">Payment</p>
          ${paymentHtml(order)}
        </td>
      </tr>
    </table>
    ${trackingHtml(order, baseUrl)}
    ${actionButtons(baseUrl, order)}
  `;
  const note = paid
    ? "Our team will contact you on the phone number above to confirm stock and dispatch. We will email the tracking details when your parcel leaves."
    : order.payment_method === "razorpay"
      ? "Your online payment is not complete yet. Open the order page and use the Pay now button, or contact us on WhatsApp."
      : "Our team will contact you on the phone number above to confirm stock, payment and dispatch. We will email the tracking details when your parcel leaves.";
  return shell({ title, intro, body, baseUrl, footerNote: note });
}

function confirmationText(order: Order, baseUrl: string): string {
  const lines = (order.items || []).map((it) => `- ${it.product_name} x ${it.quantity} = ${formatINR(it.price * it.quantity)}`);
  return [
    `ALL IN ONE — Order ${order.order_number} confirmed`,
    "",
    `Order date: ${formatDate(order.created_at)}`,
    "Items:",
    ...lines,
    "",
    `Subtotal: ${formatINR(order.subtotal)}`,
    `Shipping: ${order.shipping === 0 ? "FREE" : formatINR(order.shipping)}`,
    `Total (incl. all taxes): ${formatINR(order.total)}`,
    "",
    `Payment: ${paymentMethodLabel(order.payment_method)} — ${paymentStatusLabel(order)}`,
    "",
    "Delivery address:",
    `${order.customer_name}${order.company ? " · " + order.company : ""}`,
    order.address,
    `${order.city}, ${order.state} — ${order.pincode}`,
    `Phone: ${order.phone}`,
    "",
    order.tracking_number ? `Tracking: ${order.courier_name ? courierLabel(order.courier_name) : "Courier"} — ${order.tracking_number}\n${order.tracking_url || ""}\n` : "",
    `Order page: ${baseUrl}/order-confirmation/${order.order_number}`,
    `GST invoice: ${baseUrl}/invoice/${order.order_number}`,
    "",
    `ALL IN ONE Wholesale Co. · ${SITE.address}`,
    `${SITE.phone} · ${SITE.email} · ${SITE.hours}`,
  ]
    .filter((l) => l !== undefined)
    .join("\n");
}

function adminAlertHtml(order: Order, baseUrl: string): string {
  const title = `New order ${order.order_number} — ${formatINR(order.total)}`;
  const intro = `${esc(order.customer_name)} placed a new order on the website on ${formatDate(order.created_at)}.`;
  const body = `
    ${itemsHtml(order)}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;border-top:1px solid #eee6d8;padding-top:16px;">
      <tr>
        <td valign="top" width="50%" style="padding-right:12px;">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#8a6f58;font-weight:700;">Customer</p>
          ${addressHtml(order)}
        </td>
        <td valign="top" width="50%">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#8a6f58;font-weight:700;">Payment</p>
          ${paymentHtml(order)}
        </td>
      </tr>
    </table>
    <div style="margin-top:18px;">
      <a href="${esc(`${baseUrl}/admin/orders`)}" style="display:inline-block;padding:11px 18px;border-radius:8px;font-size:14px;font-weight:700;text-decoration:none;background:#f26a1b;color:#ffffff;">Open admin orders</a>
      <a href="${esc(`${baseUrl}/invoice/${order.order_number}`)}" style="display:inline-block;margin-left:8px;padding:11px 18px;border-radius:8px;font-size:14px;font-weight:700;text-decoration:none;background:#ffffff;color:#3d2b1f;border:1.5px solid #d9c4ad;">GST invoice</a>
    </div>
  `;
  return shell({
    title,
    intro,
    body,
    baseUrl,
    footerNote:
      order.payment_method === "razorpay" && order.payment_status !== "paid"
        ? "This is an online-payment order. The customer has not completed payment yet. You will get another alert when payment is received."
        : "Please confirm stock and payment with the customer, then update the order status in the admin panel.",
  });
}

function adminAlertText(order: Order, baseUrl: string): string {
  const lines = (order.items || []).map((it) => `- ${it.product_name} x ${it.quantity} = ${formatINR(it.price * it.quantity)}`);
  return [
    `New order ${order.order_number} — ${formatINR(order.total)}`,
    "",
    `Customer: ${order.customer_name}${order.company ? " · " + order.company : ""}`,
    `Phone: ${order.phone}`,
    `Email: ${order.email}`,
    `Address: ${order.address}, ${order.city}, ${order.state} — ${order.pincode}`,
    "",
    ...lines,
    "",
    `Total: ${formatINR(order.total)}`,
    `Payment: ${paymentMethodLabel(order.payment_method)} — ${paymentStatusLabel(order)}`,
    order.notes ? `Note: ${order.notes}` : "",
    "",
    `Admin orders: ${baseUrl}/admin/orders`,
    `Invoice: ${baseUrl}/invoice/${order.order_number}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function shippedHtml(order: Order, baseUrl: string): string {
  const title = `Your order ${order.order_number} has been shipped`;
  const intro = `Hello ${esc(order.customer_name.split(" ")[0])}, your order is on the way. Here are the tracking details:`;
  const body = `
    ${trackingHtml(order, baseUrl)}
    <p style="margin:18px 0 0;font-size:14px;line-height:1.7;color:#3d2b1f;"><strong>Delivering to</strong><br />${esc(order.customer_name)}<br />${esc(order.address)}, ${esc(order.city)}, ${esc(order.state)} — ${esc(order.pincode)}</p>
    ${actionButtons(baseUrl, order, { tracking: true })}
  `;
  return shell({
    title,
    intro,
    body,
    baseUrl,
    footerNote: "Delivery usually takes 2–7 working days after dispatch, depending on your location. If the parcel is delayed, reply to this email or message us on WhatsApp.",
  });
}

function shippedText(order: Order, baseUrl: string): string {
  return [
    `ALL IN ONE — Order ${order.order_number} has been shipped`,
    "",
    `Courier: ${order.courier_name ? courierLabel(order.courier_name) : "Courier"}`,
    `Tracking number: ${order.tracking_number}`,
    `Track: ${order.tracking_url || `${baseUrl}/order-confirmation/${order.order_number}`}`,
    "",
    `Delivering to: ${order.customer_name}, ${order.address}, ${order.city}, ${order.state} — ${order.pincode}`,
    "",
    `Order page: ${baseUrl}/order-confirmation/${order.order_number}`,
    `GST invoice: ${baseUrl}/invoice/${order.order_number}`,
    "",
    `ALL IN ONE Wholesale Co. · ${SITE.phone} · ${SITE.email}`,
  ].join("\n");
}

/** Claims a one-time email slot on the order so the same email is not sent twice. */
async function claimEmailSlot(orderId: number, column: "confirmation_email_at" | "admin_alert_at" | "shipped_email_at"): Promise<boolean> {
  const res = await dbRun(`UPDATE orders SET ${column} = datetime('now') WHERE id = ? AND ${column} = ''`, orderId);
  return Number(res.changes) === 1;
}

async function releaseEmailSlot(orderId: number, column: "confirmation_email_at" | "admin_alert_at" | "shipped_email_at") {
  try {
    await dbRun(`UPDATE orders SET ${column} = '' WHERE id = ?`, orderId);
  } catch {
    // ignore
  }
}

async function sendAdminAlertOnce(orderId: number, baseUrl: string): Promise<boolean> {
  if (!isEmailEnabled()) return false;
  const to = adminRecipients();
  if (to.length === 0) return false;
  const order = await getOrderById(orderId);
  if (!order) return false;
  if (!(await claimEmailSlot(orderId, "admin_alert_at"))) return false;
  const subject = `New order ${order.order_number} — ${formatINR(order.total)} (${paymentStatusLabel(order)})`;
  const ok = await sendEmail({
    to,
    subject,
    html: adminAlertHtml(order, baseUrl),
    text: adminAlertText(order, baseUrl),
  });
  if (!ok) await releaseEmailSlot(orderId, "admin_alert_at");
  return ok;
}

async function sendConfirmationOnce(orderId: number, baseUrl: string): Promise<boolean> {
  if (!isEmailEnabled()) return false;
  const order = await getOrderById(orderId);
  if (!order) return false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) return false;
  if (!(await claimEmailSlot(orderId, "confirmation_email_at"))) return false;
  const paid = order.payment_status === "paid";
  const subject = paid
    ? `Payment received — order ${order.order_number} confirmed | ALL IN ONE`
    : `Order ${order.order_number} confirmed | ALL IN ONE`;
  const ok = await sendEmail({
    to: [order.email],
    subject,
    html: confirmationHtml(order, baseUrl),
    text: confirmationText(order, baseUrl),
  });
  if (!ok) await releaseEmailSlot(orderId, "confirmation_email_at");
  return ok;
}

/**
 * Called when an order is placed. Sends the admin alert for every order, and
 * the customer confirmation right away for offline-payment orders. Online
 * (Razorpay) orders get their customer confirmation after payment succeeds.
 * Each email is sent at most once per order.
 */
export async function notifyOrderPlaced(orderId: number, baseUrl?: string): Promise<void> {
  if (!isEmailEnabled()) return;
  const base = resolveBaseUrl(baseUrl);
  const order = await getOrderById(orderId);
  if (!order) return;
  try {
    await sendAdminAlertOnce(orderId, base);
  } catch (err) {
    console.error("Admin order alert failed:", err);
  }
  if (order.payment_method !== "razorpay" || order.payment_status === "paid") {
    try {
      await sendConfirmationOnce(orderId, base);
    } catch (err) {
      console.error("Order confirmation email failed:", err);
    }
  }
}

/** Called when a Razorpay payment is verified or captured. Sends confirmation + admin alert once. */
export async function notifyOrderPaid(orderId: number, baseUrl?: string): Promise<void> {
  if (!isEmailEnabled()) return;
  const base = resolveBaseUrl(baseUrl);
  try {
    await sendAdminAlertOnce(orderId, base);
    await sendConfirmationOnce(orderId, base);
  } catch (err) {
    console.error("Paid order email failed:", err);
  }
}

/** Called when the admin saves courier tracking details. Emails the customer once per tracking update. */
export async function notifyOrderShipped(orderId: number, baseUrl?: string): Promise<void> {
  if (!isEmailEnabled()) return;
  const order = await getOrderById(orderId);
  if (!order || !order.tracking_number) return;
  if (order.status === "cancelled") return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) return;
  const base = resolveBaseUrl(baseUrl);
  if (!(await claimEmailSlot(orderId, "shipped_email_at"))) return;
  const ok = await sendEmail({
    to: [order.email],
    subject: `Your order ${order.order_number} has been shipped | ALL IN ONE`,
    html: shippedHtml(order, base),
    text: shippedText(order, base),
  });
  if (!ok) await releaseEmailSlot(orderId, "shipped_email_at");
}
