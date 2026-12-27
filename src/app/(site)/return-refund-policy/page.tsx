import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProseShell from "@/components/ProseShell";
import { SITE } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description:
    "ALL IN ONE Return & Refund Policy — eligibility, reporting damage or wrong items, refund timelines and non-returnable cases.",
  alternates: { canonical: "/return-refund-policy" },
};

export default function ReturnPolicyPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Return &amp; Refund Policy</span>
          </nav>
          <span className="eyebrow">Help &amp; policies</span>
          <h1>Return &amp; Refund Policy</h1>
          <p>What to do if something is not right, and how we make it right.</p>
        </div>
      </section>
      <ProseShell>
        <p className="prose-meta">Last updated: 27 December 2026</p>

        <h2>1. Our promise</h2>
        <p>
          We want every carton to arrive in sellable condition. If you receive a damaged, defective or incorrect item, tell us
          within 3 days of delivery and we will arrange a replacement, credit note or refund as described below.
        </p>

        <h2>2. Reporting a problem</h2>
        <p>To raise a claim, contact us with:</p>
        <ul>
          <li>Your order number (for example AIO-20261226-9F3A2C).</li>
          <li>Clear photos of the outer carton, inner packing and the affected product.</li>
          <li>A short unboxing video, where available.</li>
          <li>The quantity affected and whether you prefer a replacement, credit or refund.</li>
        </ul>
        <p>
          Send the details on WhatsApp to <strong>{SITE.phone}</strong>, email{" "}
          <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>, or use our <Link href="/contact">Contact page</Link>.
        </p>

        <h2>3. Eligible cases</h2>
        <ul>
          <li>Products damaged in transit.</li>
          <li>Manufacturing defects such as a broken part, cracked body or faulty fitting.</li>
          <li>Wrong item, wrong size or wrong colour delivered compared with your confirmed order.</li>
          <li>Short quantity compared with the packed invoice.</li>
        </ul>

        <h2>4. What is not eligible</h2>
        <ul>
          <li>Claims raised more than 3 days after delivery.</li>
          <li>Products that have been used, washed, altered, resold or damaged after delivery.</li>
          <li>Damage caused by improper storage, display or handling at your shop.</li>
          <li>Minor colour or shade variation between batches or screens, which is normal for printed, painted and packaged goods.</li>
          <li>Change-of-mind returns, or stock that did not sell as expected.</li>
          <li>Customised, personalised or made-to-order products, unless defective.</li>
        </ul>

        <h2>5. Resolution options</h2>
        <h3>Replacement</h3>
        <p>
          If stock is available, we dispatch a replacement for the affected quantity at no extra cost. If the item is out of
          stock, we offer a credit note or refund instead.
        </p>
        <h3>Credit note</h3>
        <p>A credit note for the value of the affected goods can be used on your next order. It is valid for 6 months from issue.</p>
        <h3>Refund</h3>
        <p>
          Once the claim is approved and, where required, the affected goods are received back and inspected, we process the
          refund to the original payment method. Refunds are usually completed within <strong>7–10 working days</strong> of
          approval. Shipping charges are refunded only where the entire order was faulty or incorrect.
        </p>

        <h2>6. Return pickup</h2>
        <p>
          Do not send goods back without written approval and a return address from our team. Unapproved returns may be
          refused. Where a return pickup is arranged by us, please keep the products packed securely with all original tags
          and retail packing.
        </p>

        <h2>7. Cancellations</h2>
        <ul>
          <li>Orders can be cancelled free of charge before payment is confirmed or before dispatch, whichever is earlier.</li>
          <li>Once packed or dispatched, an order cannot be cancelled. You may refuse delivery, and return shipping plus applicable restocking costs will be deducted from any refund.</li>
          <li>To cancel, contact us as soon as possible with your order number.</li>
        </ul>

        <h2>8. Chargebacks and disputes</h2>
        <p>
          Please contact us first so we can resolve the issue quickly. If a payment dispute is raised without giving us a
          chance to fix it, we may pause further supply until the matter is closed.
        </p>

        <div className="prose-callout">
          <p>
            Questions about a return? Call <a href={SITE.phoneHref}>{SITE.phone}</a> or email{" "}
            <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a> ({SITE.hours}). Our team will guide you through every step.
          </p>
        </div>
      </ProseShell>
    </>
  );
}
