import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProseShell from "@/components/ProseShell";
import { SITE } from "@/lib/settings";

export const metadata: Metadata = {
  title: "FAQ — Frequently Asked Questions",
  description: "Answers about wholesale ordering, MOQ, payments, shipping, tracking, returns, refunds, accounts and OTP sign-in at ALL IN ONE.",
  alternates: { canonical: "/faq" },
};

const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: "What is the minimum order quantity (MOQ)?",
    a: "Every product page shows its MOQ in pieces (usually one carton). Add at least that many pieces to your cart to order that product.",
  },
  {
    q: "Who can buy from ALL IN ONE?",
    a: "We supply retailers, resellers, shop owners and small businesses. Anyone can create a free account and place an order.",
  },
  {
    q: "How do I place an order?",
    a: "Browse the catalogue, add products to your cart, go to checkout, fill in your delivery details and choose a payment method. You will get an order number and a confirmation email.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "Cash on delivery (COD), UPI, bank transfer (NEFT/RTGS) and credit terms for regular buyers. Online payment by UPI / card / net banking through Razorpay is switched on once the merchant account is connected.",
  },
  {
    q: "Is online payment safe?",
    a: "Yes. Online payments are processed by Razorpay, a licensed payment gateway. We never see or store your card or UPI PIN. If online payment is not switched on, the website will not show it as an option.",
  },
  {
    q: "How much is shipping?",
    a: "Shipping is a flat ₹199 per order. Orders of ₹5,000 or more get free shipping.",
  },
  {
    q: "How do I track my order?",
    a: "Open the order confirmation link from your email, or go to Track Order and enter your order number. When we add the courier and tracking number, a tracking link and an email are sent to you.",
  },
  {
    q: "Can I cancel or ask for a refund?",
    a: "Yes. Sign in, open My Dashboard → My Orders and choose Cancel / Refund. Our team reviews the request and updates the status in your dashboard. See the Return & Refund Policy for full details.",
  },
  {
    q: "Do I get a GST invoice?",
    a: "Every order has a printable invoice page. If you have a GSTIN, share it with our team and we will add it to your invoice.",
  },
  {
    q: "How does sign-in with OTP work?",
    a: "Enter your email (or mobile number) and choose OTP. We send a 6-digit code that is valid for 10 minutes and works only once. Enter it to sign in — no password needed. Never share your code with anyone.",
  },
  {
    q: "I did not get the OTP email. What should I do?",
    a: "Wait 45 seconds and press Send a new code. Check your Spam or Promotions folder too. If it still does not arrive, sign in with your password or message us on WhatsApp.",
  },
  {
    q: "How do I write a product review?",
    a: "Sign in, open the product page and use the Write a review form. Reviews are checked by our team and then appear on the product page.",
  },
];

export default function FaqPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>FAQ</span>
          </nav>
          <span className="eyebrow">Help centre</span>
          <h1>Frequently asked questions</h1>
          <p>Quick answers about ordering, payment, delivery, returns and your account.</p>
        </div>
      </section>
      <ProseShell>
        <div style={{ display: "grid", gap: 12 }}>
          {FAQS.map((f) => (
            <details key={f.q} style={{ border: "1px solid var(--line)", borderRadius: 14, padding: "14px 18px", background: "var(--white)" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--brown)" }}>{f.q}</summary>
              <div style={{ marginTop: 10, fontSize: 14.5, color: "var(--muted)", lineHeight: 1.7 }}>{f.a}</div>
            </details>
          ))}
        </div>
        <h2 style={{ marginTop: 34 }}>Still need help?</h2>
        <p>
          WhatsApp or call <a href={SITE.phoneHref}>{SITE.phone}</a>, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>, or use the{" "}
          <Link href="/contact">contact page</Link>. We reply {SITE.hours}.
        </p>
      </ProseShell>
    </>
  );
}
