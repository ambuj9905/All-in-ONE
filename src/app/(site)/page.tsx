import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, IndianRupee, Factory, Headset, Boxes, ShieldCheck, Truck, FileCheck2, PackageCheck, Layers } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ALL IN ONE | Wholesale Household, Kitchen, Festive & Everyday Products",
  description:
    "Shop 767 wholesale products across 39 categories — Diwali and pooja items, bottles and tumblers, lunch boxes, household helpers, stationery, smart watches and more. Clear prices on every item. Order 1 piece or more.",
  alternates: { canonical: "/" },
};

const BANNER_POINTS = [
  { icon: BadgeCheck, title: "Checked", text: "before dispatch" },
  { icon: IndianRupee, title: "Clear price", text: "per piece" },
  { icon: Factory, title: "Direct wholesale", text: "sourcing" },
  { icon: Headset, title: "Support that", text: "replies" },
];

const STRIP = [
  { icon: Layers, title: "Catalogue-only range", text: "No unrelated products" },
  { icon: PackageCheck, title: "Packed with care", text: "Checked before dispatch" },
  { icon: FileCheck2, title: "GST invoice", text: "For registered businesses" },
  { icon: Truck, title: "Fast dispatch", text: "Free shipping above ₹5,000" },
];

export default async function HomePage() {
  const categories = await getCategories();
  const newArrivals = await getProducts({ isNew: true, sort: "newest", limit: 12 });
  const totalProducts = categories.reduce((sum, c) => sum + (c.product_count ?? 0), 0);
  const mainCategories = [...categories].sort((a, b) => (b.product_count ?? 0) - (a.product_count ?? 0)).slice(0, 8);

  return (
    <div className="arte-home">
      <section className="arte-hero" aria-label="ALL IN ONE wholesale catalogue">
        <div className="arte-hero-photo">
          <Image
            src="/images/site/story-warehouse.jpg"
            alt="ALL IN ONE wholesale stock ready for dispatch"
            fill
            priority
            sizes="(max-width: 760px) 48vw, 58vw"
          />
        </div>
        <div className="arte-hero-overlay" aria-hidden="true" />
        <div className="container arte-hero-inner">
          <div className="arte-hero-copy">
            <span className="arte-hero-brand">
              ALL IN ONE <small>WHOLESALE CO.</small>
            </span>
            <h1>
              Wholesale household and festive products
              <span>One catalogue. Clear prices.</span>
            </h1>
            <p>
              {totalProducts} products across {categories.length} categories for retailers, resellers and shop owners.
              Order 1 piece or more. Stock and price are clear on every product.
            </p>
            <div className="arte-hero-points">
              {BANNER_POINTS.map((p) => (
                <div className="arte-hero-point" key={p.title}>
                  <span className="arte-point-icon">
                    <p.icon size={17} />
                  </span>
                  <span>
                    <strong>{p.title}</strong>
                    {p.text}
                  </span>
                </div>
              ))}
            </div>
            <div className="arte-hero-actions">
              <Link href="/catalogue" className="btn btn-primary btn-lg arte-explore">
                Explore Catalogue <ArrowRight size={16} />
              </Link>
              <span className="arte-hero-note">GST invoice · Pan-India delivery</span>
            </div>
          </div>
        </div>
      </section>

      <section className="arte-strip" aria-label="Why buy from ALL IN ONE">
        <div className="container arte-strip-inner">
          {STRIP.map((s) => (
            <div className="arte-strip-item" key={s.title}>
              <span className="arte-strip-icon">
                <s.icon size={20} />
              </span>
              <div>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="arte-collections" id="collections">
        <div className="container">
          <div className="arte-sec-head center">
            <span className="eyebrow">Shop by category</span>
            <h2>Browse our wholesale collections</h2>
            <p>
              {categories.length} categories and {totalProducts} products — from Diwali and pooja items to bottles, lunch
              boxes, household helpers, stationery, lights and more.
            </p>
          </div>
          <div className="arte-cat-grid">
            {mainCategories.map((c) => (
              <Link key={c.id} href={`/catalogue?category=${c.slug}`} className="arte-cat-card" prefetch={false}>
                <span className="arte-cat-img">
                  <Image src={c.image} alt={c.name} fill sizes="(max-width: 760px) 50vw, 25vw" className="product-img" />
                </span>
                <span className="arte-cat-info">
                  <strong>{c.name}</strong>
                  <small>{c.product_count ?? 0} items</small>
                </span>
              </Link>
            ))}
          </div>
          <div className="arte-center-btn">
            <Link href="/categories" className="btn btn-outline">
              View all categories <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="arte-new" id="new-arrivals">
        <div className="container">
          <div className="arte-sec-head split">
            <div>
              <span className="eyebrow">New in the catalogue</span>
              <h2>New Arrivals</h2>
              <p>The latest products added to the wholesale range. Every one has a clear price per piece.</p>
            </div>
            <Link href="/new-arrivals" className="link-arrow">
              View all new arrivals <ArrowRight size={15} />
            </Link>
          </div>
          {newArrivals.length > 0 ? (
            <div className="arte-rail">
              {newArrivals.map((p, i) => (
                <div className="arte-rail-item" key={p.id}>
                  <ProductCard product={p} priority={i < 4} />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No new arrivals marked right now</h3>
              <p>Browse the full catalogue in the meantime.</p>
              <Link href="/catalogue" className="btn btn-primary">
                Explore Catalogue
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="arte-story" id="our-story">
        <div className="container arte-story-grid">
          <div className="arte-story-img arte-story-collage">
            {mainCategories.slice(0, 4).map((c) => (
              <span className="arte-collage-cell" key={c.id}>
                <Image src={c.image} alt={c.name} fill sizes="(max-width: 900px) 45vw, 22vw" className="product-img" />
              </span>
            ))}
            <span className="arte-story-badge">
              <Boxes size={17} />
              <span>
                <strong>{categories.length} categories</strong>
                {totalProducts} products in one catalogue
              </span>
            </span>
          </div>
          <div className="arte-story-copy">
            <span className="eyebrow">Our story</span>
            <h2>From our stock room to your shop shelf.</h2>
            <p>
              ALL IN ONE is a wholesale house in Sasaram, Bihar for retailers, resellers and shop owners. We keep one
              catalogue of everyday and festive goods that sell across the year, so you can stock more from one trusted
              partner.
            </p>
            <p>
              Every product has a clear wholesale price per piece and a live stock count when stock is limited. Mix any
              categories in one order and get a GST invoice.
            </p>
            <ul className="arte-story-list">
              <li>
                <ShieldCheck size={15} /> One catalogue across {categories.length} categories
              </li>
              <li>
                <ShieldCheck size={15} /> Order 1 piece or more, with stock checked live
              </li>
              <li>
                <ShieldCheck size={15} /> GST invoice and careful packing on every order
              </li>
            </ul>
            <div className="arte-story-actions">
              <Link href="/about" className="btn btn-primary">
                About ALL IN ONE <ArrowRight size={15} />
              </Link>
              <Link href="/how-to-order" className="link-arrow">
                How to order <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
