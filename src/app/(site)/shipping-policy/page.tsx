import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProseShell from "@/components/ProseShell";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT, SITE, formatINR } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description:
    "ALL IN ONE Shipping Policy — dispatch times, delivery timelines, shipping charges, tracking and damaged parcel support.",
  alternates: { canonical: "/shipping-policy" },
};

export default function ShippingPolicyPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Shipping Policy</span>
          </nav>
          <span className="eyebrow">Help &amp; policies</span>
          <h1>Shipping Policy</h1>
          <p>How we pack, dispatch and deliver wholesale orders across India.</p>
        </div>
      </section>
      <ProseShell>
        <p className="prose-meta">Last updated: 27 December 2026</p>

        <h2>1. Where we ship</h2>
        <p>
          ALL IN ONE ships wholesale orders to business and residential addresses across India. At present we do not offer
          international shipping through the website. For export enquiries, please contact <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
        </p>

        <h2>2. Dispatch time</h2>
        <p>
          Orders are normally packed and handed to our courier partner within <strong>2 working days</strong> of payment
          confirmation. Orders confirmed on Saturday after 2 PM or on Sunday are processed on the next working day.
        </p>
        <p>
          If a product is temporarily out of stock or a batch is awaiting a quality check, we will inform you within one
          working day with a revised dispatch date. You may choose to wait, replace the item, or remove it for a refund.
        </p>

        <h2>3. Delivery time</h2>
        <ul>
          <li>Metro cities: 2–4 working days after dispatch.</li>
          <li>Other cities and towns: 4–7 working days after dispatch.</li>
          <li>Remote or restricted PIN codes: 7–10 working days after dispatch.</li>
        </ul>
        <p>These timelines are estimates. Courier delays due to weather, strikes or local restrictions are outside our control.</p>

        <h2>4. Shipping charges</h2>
        <ul>
          <li>Orders of {formatINR(FREE_SHIPPING_THRESHOLD)} or more: <strong>free shipping</strong>.</li>
          <li>Orders below {formatINR(FREE_SHIPPING_THRESHOLD)}: a flat charge of {formatINR(SHIPPING_FLAT)} per order.</li>
        </ul>
        <p>Shipping charges are shown in the cart and at checkout before you place the order.</p>

        <h2>5. Packing</h2>
        <p>
          Products are packed in retail-ready individual packing where applicable and then in double-walled cartons with
          void fill. We do not add your invoice or pricing to the outer carton. If you need your own branding or packing
          slips, contact us before placing the order.
        </p>

        <h2>6. Tracking</h2>
        <p>
          Once your parcel is dispatched, we add the courier name, tracking number and a tracking link to your order page
          and email them to the address given at checkout. You can open your order any time from the <Link href="/track-order">Track Order</Link> page.
        </p>

        <h2>7. Damaged or missing parcels</h2>
        <p>
          Please inspect the parcel when it arrives. If the carton is damaged, torn or wet, note it with the delivery person
          and, where possible, record a short unboxing video. Report any damage, shortage or wrong item to us within{" "}
          <strong>3 days (72 hours)</strong> of delivery with your order number and photos. We will arrange a replacement or credit
          as set out in our <Link href="/return-refund-policy">Return &amp; Refund Policy</Link>.
        </p>

        <h2>8. Wrong address or failed delivery</h2>
        <p>
          Please check your delivery address and phone number carefully at checkout. If a parcel is returned because of an
          incorrect or incomplete address, repeated failed delivery attempts, or refusal to accept a confirmed order, the
          return shipping cost may be deducted from any refund. Re-dispatch will be charged separately.
        </p>

        <h2>9. Contact</h2>
        <p>
          For any shipping question, contact us at <a href={SITE.phoneHref}>{SITE.phone}</a> or{" "}
          <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>, {SITE.hours}.
        </p>
      </ProseShell>
    </>
  );
}
