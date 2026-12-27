import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MessageCircle, PackageSearch } from "lucide-react";
import TrackOrderForm from "@/components/TrackOrderForm";
import { WHATSAPP_LINK, SITE } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Track Your Order — ALL IN ONE Wholesale Co.",
  description:
    "Track your ALL IN ONE wholesale order. Enter your order number to see the order status, courier name and tracking number.",
  alternates: { canonical: "/track-order" },
};

export default function TrackOrderPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Track Order</span>
          </nav>
          <span className="eyebrow">Order help</span>
          <h1>Track your order</h1>
          <p>Enter your order number to see the latest status and courier tracking details.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 34 }}>
        <div className="container" style={{ maxWidth: 620 }}>
          <div className="confirm-card track-card">
            <span className="empty-icon">
              <PackageSearch size={26} />
            </span>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 26, margin: "12px 0 6px" }}>Find your parcel</h2>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 18 }}>
              Your order number is in your order confirmation email and on the order confirmation page. It looks like{" "}
              <strong>AIO-20261227-9F3A2C</strong>.
            </p>
            <TrackOrderForm />
          </div>

          <div style={{ marginTop: 22, lineHeight: 1.8, fontSize: 14, color: "var(--muted)" }}>
            <p>
              <strong>Where is my tracking number?</strong> Once your parcel is handed to the courier, we add the courier
              name and tracking number to your order page and email them to you.
            </p>
            <p>
              <strong>Need help?</strong> WhatsApp us at{" "}
              <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" style={{ color: "var(--orange-dark)", fontWeight: 700 }}>
                <MessageCircle size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                {SITE.phone}
              </a>{" "}
              or call <a href={SITE.phoneHref} style={{ color: "var(--orange-dark)", fontWeight: 700 }}>{SITE.phone}</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
