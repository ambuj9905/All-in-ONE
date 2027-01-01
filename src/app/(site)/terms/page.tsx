import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProseShell from "@/components/ProseShell";
import { SITE } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms and conditions that apply when you use the ALL IN ONE wholesale website and place orders.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Terms &amp; Conditions</span>
          </nav>
          <span className="eyebrow">Help &amp; policies</span>
          <h1>Terms &amp; Conditions</h1>
          <p>The agreement between you and ALL IN ONE Wholesale Co. when you use this website or place an order.</p>
        </div>
      </section>
      <ProseShell>
        <p className="prose-meta">Last updated: 27 December 2026</p>

        <h2>1. About these terms</h2>
        <p>
          This website is owned and operated by ALL IN ONE Wholesale Co. (“ALL IN ONE”, “we”, “us”). By accessing the
          website, creating an account or placing an order, you agree to these Terms &amp; Conditions, our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>, <Link href="/shipping-policy">Shipping Policy</Link> and{" "}
          <Link href="/return-refund-policy">Return &amp; Refund Policy</Link>. If you do not agree, please do not use the website.
        </p>

        <h2>2. Wholesale use</h2>
        <p>
          This website is intended for retailers, resellers, shop owners and other businesses buying for resale. By ordering,
          you confirm that you are at least 18 years old and, where you buy for a business, that you are authorised to bind
          that business.
        </p>

        <h2>3. Accounts and security</h2>
        <ul>
          <li>Provide accurate, current details when you create an account and keep them updated.</li>
          <li>You are responsible for keeping your password confidential and for all activity under your account.</li>
          <li>Tell us immediately if you believe someone else has accessed your account.</li>
          <li>We may suspend or close accounts that contain false information, are used fraudulently, or breach these terms.</li>
        </ul>

        <h2>4. Products, prices and availability</h2>
        <ul>
          <li>All prices are wholesale prices in Indian Rupees (INR) and are per piece unless stated otherwise.</li>
          <li>Prices, stock and offers can change without prior notice. The price shown when you place an order applies to that order, subject to confirmation.</li>
          <li>Product photographs are for representation. Slight colour, shade or finish variation can occur between batches, screens and lighting conditions.</li>
          <li>All products are subject to stock availability. If an item cannot be supplied, we will inform you and offer a replacement, credit or refund for that item.</li>
        </ul>

        <h2>5. Orders and acceptance</h2>
        <p>
          Your order is an offer to buy. A confirmation page or email only acknowledges that we received it. The contract is
          formed when our team confirms stock and payment terms with you. We may decline or cancel an order if a product is
          unavailable, a pricing or description error occurred, or we suspect misuse.
        </p>

        <h2>6. Payment</h2>
        <ul>
          <li>Payment is due as per the method confirmed for your order.</li>
          <li>Online payments by UPI, card or net banking are processed by Razorpay. We do not receive or store your card or UPI details.</li>
          <li>Goods are dispatched after payment is received and confirmed, unless credit terms have been approved in writing.</li>
          <li>For bank transfers and UPI, please share the payment reference promptly so we can match it to your order.</li>
          <li>Applicable GST is included in the listed prices and shown on the tax invoice. A GST invoice can be printed or saved from your order page.</li>
        </ul>

        <h2>7. Shipping, title and risk</h2>
        <p>
          Dispatch and delivery timelines are set out in our <Link href="/shipping-policy">Shipping Policy</Link>. Risk in the
          goods passes to you on delivery. Title passes when we receive full payment. Delivery timelines are estimates and
          we are not liable for delays caused by couriers, weather, strikes, government action or other events beyond our
          reasonable control.
        </p>

        <h2>8. Returns and refunds</h2>
        <p>
          Returns, replacements, credits and refunds are governed by our <Link href="/return-refund-policy">Return &amp; Refund Policy</Link>.
          Please report transit damage or shortages within 3 days of delivery.
        </p>

        <h2>9. Resale and brand use</h2>
        <p>
          You may resell the products you buy from us in the ordinary course of your business. You may describe them as
          sourced from ALL IN ONE, but you may not use our name or logo in a way that suggests endorsement, partnership or
          authorship without our written permission.
        </p>

        <h2>10. Acceptable use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Use this website for any unlawful, fraudulent or misleading purpose.</li>
          <li>Attempt to gain unauthorised access to any account, server or part of the website.</li>
          <li>Copy, scrape or republish substantial parts of the website without permission.</li>
          <li>Upload viruses, spam or harmful code, or interfere with the website&apos;s normal operation.</li>
        </ul>

        <h2>11. Intellectual property</h2>
        <p>
          The ALL IN ONE name, logo, text, layout, graphics and photographs on this website are owned by or licensed to ALL
          IN ONE Wholesale Co. and are protected by applicable law. You may not reproduce or commercially exploit them
          without our written consent.
        </p>

        <h2>12. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, ALL IN ONE is not liable for indirect, incidental, special or consequential
          losses, including loss of profit, goodwill or business opportunity. Our total liability for any order is limited
          to the amount paid for the affected goods. Nothing in these terms excludes liability that cannot be excluded by law.
        </p>

        <h2>13. Indemnity</h2>
        <p>
          You agree to indemnify ALL IN ONE and its team against claims, losses and reasonable costs arising from your breach
          of these terms, misuse of the website, or resale of products in breach of applicable law.
        </p>

        <h2>14. Changes to these terms</h2>
        <p>
          We may update these terms from time to time. The updated version is effective when posted on this page with a new
          “Last updated” date. Continued use of the website after an update means you accept the revised terms.
        </p>

        <h2>15. Governing law and disputes</h2>
        <p>
          These terms are governed by the laws of India. Courts at Sasaram, Bihar have exclusive jurisdiction over disputes,
          subject to any mandatory consumer protections that apply. We request that you contact us first so we can try to
          resolve any concern amicably.
        </p>

        <h2>16. Contact</h2>
        <p>
          ALL IN ONE Wholesale Co.
          <br />
          {SITE.address}
          <br />
          Phone: <a href={SITE.phoneHref}>{SITE.phone}</a>
          <br />
          Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      </ProseShell>
    </>
  );
}
