import OrderGate from "@/components/OrderGate";
import { canViewOrder } from "@/lib/order-access";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Package, ArrowRight, Truck, MessageCircle, FileText } from "lucide-react";
import { getOrderByNumber } from "@/lib/queries";
import { SITE, WHATSAPP_LINK, formatDate, formatINR } from "@/lib/settings";
import { courierLabel, trackingUrlFor } from "@/lib/courier";
import ScrollToTop from "@/components/ScrollToTop";
import RazorpayPayNow from "@/components/RazorpayPayNow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmed",
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ phone?: string }>;
}) {
  const { number } = await params;
  const { phone } = await searchParams;
  const order = await getOrderByNumber(number);
  if (!order) notFound();
  if (!(await canViewOrder(order, phone))) return <OrderGate failed={Boolean(phone)} />;

  const paid = order.payment_status === "paid";
  const onlinePending =
    order.payment_method === "razorpay" && !paid && order.status !== "cancelled";
  const paymentMethodLabel =
    order.payment_method === "razorpay"
      ? "Razorpay (UPI / Card / Net Banking)"
      : order.payment_method === "bank_transfer"
        ? "Bank transfer (NEFT / RTGS)"
        : order.payment_method === "upi"
          ? "UPI payment"
          : order.payment_method === "cod"
            ? "Cash on delivery"
            : "Credit terms (approved buyers)";
  const paymentStatusLabel =
    order.payment_status === "paid"
      ? "Paid"
      : order.payment_status === "pending"
        ? "Payment pending"
        : order.payment_status === "failed"
          ? "Payment failed"
          : order.payment_method === "cod"
            ? "Pay on delivery (after confirmation)"
            : "To be confirmed by our team";

  const waItems = (order.items || []).map((it) => `${it.quantity} x ${it.product_name}`).join(", ");
  const orderWhatsApp = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
    `Hello ALL IN ONE, I placed order ${order.order_number}.\nName: ${order.customer_name}\nPhone: ${order.phone}\nItems: ${waItems}\nTotal: ${formatINR(order.total)}\nPayment: ${paymentMethodLabel}\nPlease confirm my order.`
  )}`;

  return (
    <div className="container confirm-wrap">
      <ScrollToTop />
      <div className="confirm-top">
        <span className="success-ring">
          <CheckCircle2 size={40} />
        </span>
        <span className="eyebrow" style={{ display: "flex", justifyContent: "center" }}>
          {paid ? "Payment received" : "Order received"}
        </span>
        <h1>
          Thank you, {order.customer_name.split(" ")[0]}! {paid ? "Payment received." : "Your order is in."}
        </h1>
        {paid ? (
          <p>
            Your payment for order <strong>{order.order_number}</strong> was successful. We will contact you on{" "}
            <strong>{order.phone}</strong> to confirm stock and dispatch.
          </p>
        ) : onlinePending ? (
          <p>
            Your order is saved for <strong>{order.email}</strong>, but the online payment is not complete yet. Use the{" "}
            <strong>Pay now</strong> button below to finish payment. Our team will contact you on{" "}
            <strong>{order.phone}</strong> once payment is received.
          </p>
        ) : (
          <p>
            Your order is saved for <strong>{order.email}</strong>. Our team will contact you on{" "}
            <strong>{order.phone}</strong> to confirm stock, payment and dispatch.
          </p>
        )}
        {order.confirmation_email_at && order.email && (
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>
            Order details were emailed to <strong>{order.email}</strong>.
          </p>
        )}
      </div>

      <div className="confirm-card">
        <div className="confirm-meta">
          <div>
            <span>Order number</span>
            <strong>{order.order_number}</strong>
          </div>
          <div>
            <span>Order date</span>
            <strong>{formatDate(order.created_at)}</strong>
          </div>
          <div>
            <span>Status</span>
            <span className={`status-pill status-${order.status}`}>{order.status}</span>
          </div>
        </div>

        <div className="checkout-items" style={{ marginBottom: 18 }}>
          {(order.items || []).map((item) => (
            <div className="checkout-item" key={item.id}>
              <span className="checkout-item-img">
                {item.image && <Image src={item.image} alt={item.product_name} fill sizes="56px" style={{ objectFit: "cover" }} />}
              </span>
              <div className="checkout-item-info">
                <strong>{item.product_name}</strong>
                <span>
                  {item.quantity} pcs × {formatINR(item.price)}
                </span>
              </div>
              <strong style={{ fontSize: 13.5 }}>{formatINR(item.price * item.quantity)}</strong>
            </div>
          ))}
        </div>

        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatINR(order.subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <strong>{order.shipping === 0 ? "FREE" : formatINR(order.shipping)}</strong>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 18, marginTop: 22, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
          <div>
            <h4 style={{ fontFamily: "var(--font-sans)", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--muted)", marginBottom: 8 }}>
              Delivery address
            </h4>
            <p style={{ fontSize: 13.5, color: "var(--brown-2)", lineHeight: 1.7 }}>
              {order.customer_name}
              {order.company ? `, ${order.company}` : ""}
              <br />
              {order.address}
              <br />
              {order.city}, {order.state} — {order.pincode}
            </p>
          </div>
          <div>
            <h4 style={{ fontFamily: "var(--font-sans)", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--muted)", marginBottom: 8 }}>
              Payment method
            </h4>
            <p style={{ fontSize: 13.5, color: "var(--brown-2)", lineHeight: 1.7 }}>
              {paymentMethodLabel}
              <br />
              Payment status:{" "}
              <strong
                style={{
                  color: paid
                    ? "var(--green)"
                    : onlinePending
                      ? "var(--orange-dark)"
                      : "var(--brown-2)",
                }}
              >
                {paymentStatusLabel}
              </strong>
              {order.razorpay_payment_id && (
                <>
                  <br />
                  Razorpay payment ID: {order.razorpay_payment_id}
                </>
              )}
              <br />
              {order.notes ? `Note: ${order.notes}` : "No order notes."}
            </p>
          </div>
        </div>
      </div>

      {order.tracking_number && (() => {
        const trackUrl = trackingUrlFor(order.courier_name, order.tracking_number, order.tracking_url);
        return (
          <div id="tracking" className="confirm-card" style={{ marginTop: 22 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <div>
                <span className="eyebrow" style={{ display: "block", marginBottom: 6 }}>Shipment tracking</span>
                <strong style={{ display: "block", fontFamily: "var(--font-serif)", fontSize: 22 }}>
                  {order.courier_name ? courierLabel(order.courier_name) : "Courier"}
                </strong>
                <p style={{ fontSize: 13.5, color: "var(--brown-2)", marginTop: 4 }}>
                  Tracking number: <strong>{order.tracking_number}</strong>
                  {order.courier_updated_at ? ` · Updated ${formatDate(order.courier_updated_at)}` : ""}
                </p>
              </div>
              {trackUrl && (
                <a href={trackUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                  <Truck size={16} /> Track parcel
                </a>
              )}
            </div>
          </div>
        );
      })()}

      {onlinePending && (
        <div
          style={{
            marginTop: 22,
            padding: "18px 20px",
            border: "1.5px solid var(--orange)",
            borderRadius: 16,
            background: "var(--orange-wash)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <strong style={{ display: "block", fontFamily: "var(--font-sans)", fontSize: 15, marginBottom: 3 }}>
              Complete your online payment
            </strong>
            <span style={{ fontSize: 13, color: "var(--brown-2)" }}>
              Pay {formatINR(order.total)} securely with UPI, card or net banking via Razorpay.
            </span>
          </div>
          <RazorpayPayNow orderNumber={order.order_number} amountLabel={formatINR(order.total)} />
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginTop: 26 }}>
        <Link href="/catalogue" className="btn btn-primary">
          Continue shopping <ArrowRight size={16} />
        </Link>
        <a href={orderWhatsApp} target="_blank" rel="noreferrer" className="btn btn-outline">
          <MessageCircle size={16} /> Send order details on WhatsApp
        </a>
        <Link href={`/invoice/${order.order_number}`} className="btn btn-outline">
          <FileText size={16} /> GST invoice
        </Link>
        <Link href="/account" className="btn btn-ghost">
          <Package size={16} /> Track in My Account
        </Link>
      </div>
      <p style={{ textAlign: "center", marginTop: 22, fontSize: 12.5, color: "var(--muted)" }}>
        <Truck size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
        {order.tracking_number
          ? order.shipped_email_at
            ? "Courier tracking details are shown above and were emailed to you."
            : "Courier tracking details are shown above."
          : "Keep your order number handy. We add the courier and tracking number here once your order is dispatched."}
      </p>
    </div>
  );
}
