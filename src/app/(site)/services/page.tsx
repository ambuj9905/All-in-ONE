import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Truck, PackageCheck, BadgeIndianRupee, Users, FileText, Headphones } from "lucide-react";
import { SITE } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Services — Wholesale Supply, Packing & Delivery",
  description: "ALL IN ONE wholesale services: bulk supply across 39 categories, carton-wise packing, courier dispatch across India, GST invoices, and account support for shop owners.",
  alternates: { canonical: "/services" },
};

const SERVICES = [
  { icon: PackageCheck, title: "Bulk wholesale supply", text: "767+ products across 39 categories — festive and pooja items, bottles and tumblers, lunch boxes, household helpers, stationery, fans, watches and more. Prices and stock are clearly written on every product." },
  { icon: Truck, title: "Dispatch across India", text: "Orders are packed and handed to trusted couriers after confirmation. A flat ₹199 shipping applies, and orders of ₹5,000+ ship free. Tracking details are emailed and shown on your order page." },
  { icon: BadgeIndianRupee, title: "Flexible payments", text: "Pay by cash on delivery, UPI or bank transfer. Regular buyers can ask for credit terms. Online payment by card or net banking is enabled through Razorpay once the merchant account is connected." },
  { icon: FileText, title: "GST invoices", text: "Every order has a printable invoice with GST breakdown. Add your GSTIN to your account details and we will include it on the invoice." },
  { icon: Users, title: "Reseller-friendly accounts", text: "Free account with order history, wishlist, saved profile, notifications and quick reorder. Request cancellations or refunds right from your dashboard." },
  { icon: Headphones, title: "Direct support", text: `Talk to our team on WhatsApp or call ${SITE.phone}, ${SITE.hours}. Bulk or custom requirements? Send the enquiry form and we will call you back.` },
];

export default function ServicesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Services</span>
          </nav>
          <span className="eyebrow">What we do</span>
          <h1>Wholesale supply, made simple.</h1>
          <p>Everything a shop owner needs — one catalogue, clear prices, packed cartons and dependable delivery.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="product-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            {SERVICES.map((s) => (
              <div key={s.title} className="account-card" style={{ margin: 0 }}>
                <span className="stat-icon tone-orange" style={{ marginBottom: 12 }}><s.icon size={22} /></span>
                <h3>{s.title}</h3>
                <p className="muted" style={{ marginTop: 8 }}>{s.text}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
            <Link href="/catalogue" className="btn btn-primary">Browse catalogue</Link>
            <Link href="/contact" className="btn btn-outline">Send an enquiry</Link>
            <Link href="/how-to-order" className="btn btn-outline">How to order</Link>
          </div>
        </div>
      </section>
    </>
  );
}
