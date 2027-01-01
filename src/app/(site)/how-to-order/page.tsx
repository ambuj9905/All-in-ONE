import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ArrowRight } from "lucide-react";
import ProseShell from "@/components/ProseShell";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT, SITE, WHATSAPP_LINK, formatINR } from "@/lib/settings";

export const metadata: Metadata = {
  title: "How to Order — Wholesale Ordering in 5 Simple Steps",
  description:
    "Learn how to place a wholesale order with ALL IN ONE: browse the catalogue, check prices and stock, add to cart, checkout and confirm payment. Everything you need to know.",
  alternates: { canonical: "/how-to-order" },
};

export default function HowToOrderPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>How to Order</span>
          </nav>
          <span className="eyebrow">Ordering guide</span>
          <h1>From browsing to stock on your shelves.</h1>
          <p>Placing a wholesale order with ALL IN ONE takes just a few minutes. Here is exactly how it works.</p>
        </div>
      </section>

      <ProseShell>
        <p className="prose-meta">Last updated: 27 December 2026 · Reading time: 3 minutes</p>
        <h2>Order in five simple steps</h2>
        <div className="steps-grid">
          <div className="step-card">
            <span className="step-num">1</span>
            <h3>Browse the catalogue</h3>
            <p>Explore by category or search for a product. Each listing shows the wholesale price, MRP, stock and product details.</p>
          </div>
          <div className="step-card">
            <span className="step-num">2</span>
            <h3>Choose your quantity</h3>
            <p>Add products to your cart. You can mix categories and adjust quantities in the cart before checkout. Order 1 piece or more.</p>
          </div>
          <div className="step-card">
            <span className="step-num">3</span>
            <h3>Checkout securely</h3>
            <p>Enter your contact and delivery details and pick a payment method. You can check out as a guest or sign in to save your details.</p>
          </div>
          <div className="step-card">
            <span className="step-num">4</span>
            <h3>Confirm your order</h3>
            <p>You will see a confirmation page with an order number (like AIO-20261226-9F3A2C). We also email the order details to you, and our team calls or messages you to confirm stock and payment.</p>
          </div>
          <div className="step-card">
            <span className="step-num">5</span>
            <h3>Pay and receive</h3>
            <p>Complete the bank transfer or UPI payment as advised. Once confirmed, we pack, quality-check and dispatch your order. When the parcel leaves, the courier name and tracking number appear on your order page and are emailed to you.</p>
          </div>
          <div className="step-card">
            <span className="step-num">6</span>
            <h3>Reorder in seconds</h3>
            <p>Sign in to see your past orders and reorder your bestsellers. Save products to your wishlist any time.</p>
          </div>
        </div>

        <h2>Order quantity and stock</h2>
        <p>
          You can order 1 piece or more of any product. If a product has limited stock, the stock limit is shown on its page
          and the website will not accept more than that. You can combine as many products and categories as you like in one order.
        </p>
        <p>
          Need an assorted size or colour mix? Add a note in the “Order notes” box at checkout or message us. We will do
          our best to accommodate it at no extra cost.
        </p>

        <h2>Shipping charges</h2>
        <ul>
          <li>Orders of {formatINR(FREE_SHIPPING_THRESHOLD)} or more: <strong>free shipping</strong> across India.</li>
          <li>Orders below {formatINR(FREE_SHIPPING_THRESHOLD)}: a flat shipping charge of {formatINR(SHIPPING_FLAT)}.</li>
          <li>We dispatch your order after payment is confirmed. Typical delivery is 4–7 working days after dispatch.</li>
        </ul>
        <p>
          For full details, read our <Link href="/shipping-policy">Shipping Policy</Link>.
        </p>

        <h2>Payment options</h2>
        <ul>
          <li><strong>Pay online (UPI, card, net banking):</strong> secure payment via Razorpay. Your order is confirmed as soon as the payment succeeds.</li>
          <li><strong>Bank transfer (NEFT / RTGS):</strong> account details are shared with your order confirmation.</li>
          <li><strong>UPI:</strong> pay to our business UPI ID and share the reference number.</li>
          <li><strong>Cash on delivery:</strong> available on approved orders after a confirmation call.</li>
          <li><strong>Credit terms:</strong> for approved regular buyers, subject to agreed terms.</li>
        </ul>
        <div className="prose-callout">
          <p>
            <strong>Need a bulk quote?</strong> For 500+ pieces or a custom product mix, send an enquiry on{" "}
            <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer">WhatsApp</a> or call <a href={SITE.phoneHref}>{SITE.phone}</a>. We will
            share slab pricing and a proforma invoice.
          </p>
        </div>

        <h2>Still have a question?</h2>
        <p>
          Our team is available {SITE.hours}. Use the chat widget on any page, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>, or
          visit our <Link href="/contact">Contact page</Link>.
        </p>
        <p style={{ marginTop: 22 }}>
          <Link href="/catalogue" className="btn btn-primary">
            Start shopping <ArrowRight size={16} />
          </Link>
        </p>
      </ProseShell>
    </>
  );
}
