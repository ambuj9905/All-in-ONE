import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  IndianRupee,
  Factory,
  Headset,
  Check,
  ShieldCheck,
  Boxes,
  Wrench,
} from "lucide-react";
import HeroCarousel from "@/components/HeroCarousel";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { getBanners, getCategories, getProducts } from "@/lib/queries";
import { WHATSAPP_LINK } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ALL IN ONE | Wholesale Household, Kitchen, Festive & Everyday Products",
  description:
    "Shop 767 wholesale products across 39 categories — Diwali and pooja items, bottles and tumblers, lunch boxes, household helpers, stationery, smart watches and more. Clear prices and MOQ on every item.",
  alternates: { canonical: "/" },
};

const FEATURES = [
  {
    icon: BadgeCheck,
    title: "Checked before dispatch",
    text: "Every order is packed and checked by our team before it leaves our floor.",
  },
  {
    icon: IndianRupee,
    title: "Clear catalogue prices",
    text: "A price per piece and MOQ are shown on every product. No hidden charges.",
  },
  {
    icon: Factory,
    title: "Direct wholesale sourcing",
    text: "We source from trusted manufacturers and pass on straight wholesale rates.",
  },
  {
    icon: Headset,
    title: "Support that replies",
    text: "A real person on WhatsApp, email or phone. We reply within one working day.",
  },
];

const TICKER = [
  "Diwali / Pooja Products",
  "Bottles & Tumblers",
  "Lunch Boxes",
  "Kitchen Helpers",
  "Stationery",
  "Smart Watches",
  "39 Categories",
  "767 Products",
  "MOQ on Every Item",
];

export default async function HomePage() {
  const banners = await getBanners(true);
  const categories = await getCategories();
  const newArrivals = await getProducts({ isNew: true, sort: "newest", limit: 8 });
  const featured = await getProducts({ featured: true, limit: 8 });
  const totalProducts = categories.reduce((sum, c) => sum + (c.product_count ?? 0), 0);

  return (
    <>
      <HeroCarousel banners={banners} />

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((g) => (
            <div className="ticker-group" key={g}>
              {TICKER.map((t) => (
                <span key={t}>
                  <i /> {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="features">
        <div className="container">
          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 80} className="feature-card">
                <span className="feature-icon">
                  <f.icon size={23} />
                </span>
                <div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="container">
          <div className="section-head split">
            <div>
              <span className="eyebrow">Shop by category</span>
              <h2>Everything in the catalogue, sorted for you.</h2>
              <p>
                {categories.length} categories and {totalProducts} products — from Diwali diyas and bottles to lunch boxes,
                household helpers, stationery, fans and packing boxes.
              </p>
            </div>
            <Link href="/catalogue" className="link-arrow">
              Browse full catalogue <ArrowRight size={16} />
            </Link>
          </div>
          <div className="cat-grid cat-grid-all">
            {categories.map((c, i) => (
              <Reveal key={c.id} delay={(i % 5) * 60}>
                <Link href={`/catalogue?category=${c.slug}`} className="cat-card" prefetch={false}>
                  <Image
                    src={c.image}
                    alt={c.name}
                    fill
                    sizes="(max-width: 760px) 50vw, (max-width: 1120px) 33vw, 20vw"
                    className="product-img"
                  />
                  <div className="cat-info">
                    <span className="cat-count">{c.product_count ?? 0} products</span>
                    <h3>{c.name}</h3>
                    <span className="cat-explore">
                      Explore category <ArrowUpRight size={15} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-cream" id="new-arrivals">
        <div className="container">
          <div className="section-head split">
            <div>
              <span className="eyebrow">New in the catalogue</span>
              <h2>New arrivals, marked NEW.</h2>
              <p>The latest products added to the wholesale range. Every one is part of the catalogue with its price and MOQ.</p>
            </div>
            <Link href="/new-arrivals" className="link-arrow">
              View all new arrivals <ArrowRight size={16} />
            </Link>
          </div>
          {newArrivals.length > 0 ? (
            <div className="product-grid">
              {newArrivals.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 70}>
                  <ProductCard product={p} priority={i < 4} />
                </Reveal>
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

      <section className="section" id="our-story">
        <div className="container story-grid">
          <Reveal className="story-visual">
            <div className="story-img-wrap">
              <Image
                src="/images/site/story-warehouse.jpg"
                alt="ALL IN ONE wholesale warehouse ready for dispatch"
                fill
                sizes="(max-width: 980px) 92vw, 46vw"
              />
            </div>
            <div className="story-badge">
              <span className="story-badge-icon">
                <Boxes size={21} />
              </span>
              <div>
                <strong>{categories.length} categories</strong>
                <span>{totalProducts} products in one catalogue</span>
              </div>
            </div>
          </Reveal>
          <Reveal className="story-copy" delay={100}>
            <span className="eyebrow">Wholesale house · Our story</span>
            <h2>From our warehouse to your shop shelf.</h2>
            <p>
              ALL IN ONE is a wholesale house for retailers, resellers and shop owners. We keep one catalogue of everyday
              and festive goods that sell across the year — so you can stock more from one trusted partner.
            </p>
            <p>
              Every product in our range has a clear wholesale price and a minimum order quantity. No guesswork, no vague
              quotes and no unrelated products mixed into the catalogue.
            </p>
            <ul className="check-list">
              <li>
                <Check size={17} /> {categories.length} focused categories, from Diwali and pooja items to packing boxes
              </li>
              <li>
                <Check size={17} /> MOQ shown in pieces on every product, with 1 carton packing
              </li>
              <li>
                <Check size={17} /> Catalogue prices are indicative; our team confirms the final bill before dispatch
              </li>
            </ul>
            <div className="story-cta">
              <Link href="/about" className="btn btn-primary">
                About ALL IN ONE <ArrowRight size={16} />
              </Link>
              <Link href="/how-to-order" className="link-arrow">
                See how ordering works <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="craft-section">
        <div className="container craft-grid">
          <Reveal className="craft-visual">
            <div className="craft-img-main">
              <Image
                src="/images/catalogue/1200-ml-tumbler.webp"
                alt="1200 ml tumbler from the ALL IN ONE wholesale catalogue"
                fill
                sizes="(max-width: 980px) 80vw, 38vw"
              />
            </div>
            <div className="craft-img-small">
              <Image
                src="/images/catalogue/super-lunch-box.webp"
                alt="Super lunch box from the ALL IN ONE wholesale catalogue"
                fill
                sizes="20vw"
              />
            </div>
            <div className="craft-quote">One catalogue. 39 categories. 767 products.</div>
          </Reveal>
          <Reveal className="craft-copy" delay={100}>
            <span className="eyebrow eyebrow-light">How we work</span>
            <h2>One catalogue. Clear prices. No confusion.</h2>
            <p>
              We keep buying simple. Pick what you need from the catalogue, check the price per piece and MOQ, and place your
              order online. If a product has two variant prices, our team confirms the exact price with you before billing.
            </p>
            <div className="craft-points">
              <div className="craft-point">
                <span className="craft-num">01</span>
                <div>
                  <h4>Catalogue-only range</h4>
                  <p>We sell only what is listed in this catalogue — no unrelated items, no surprise add-ons.</p>
                </div>
              </div>
              <div className="craft-point">
                <span className="craft-num">02</span>
                <div>
                  <h4>Price and MOQ on every item</h4>
                  <p>Each product page shows the wholesale price per piece, the MOQ and the carton quantity.</p>
                </div>
              </div>
              <div className="craft-point">
                <span className="craft-num">03</span>
                <div>
                  <h4>Checked before it ships</h4>
                  <p>Our team checks and packs every order so your goods reach you ready to sell.</p>
                </div>
              </div>
            </div>
            <div className="craft-stats">
              <div>
                <strong>39</strong>
                <span>Catalogue categories</span>
              </div>
              <div>
                <strong>767</strong>
                <span>Products in range</span>
              </div>
              <div>
                <strong>₹5,000</strong>
                <span>Free shipping above</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Catalogue-only range</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head split">
            <div>
              <span className="eyebrow">Useful picks from the catalogue</span>
              <h2>Featured products across categories.</h2>
              <p>A few popular picks from festive lights, bottles, lunch boxes, kitchen helpers, fans, watches and more.</p>
            </div>
            <Link href="/catalogue" className="link-arrow">
              Shop all products <ArrowRight size={16} />
            </Link>
          </div>
          <div className="product-grid">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 70}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-wrap">
        <div className="container">
          <Reveal className="cta-banner">
            <div>
              <span className="cta-kicker">Stock up. Stand out. Sell more.</span>
              <h2>Ready to stock your shelves with bestsellers?</h2>
              <p>
                Browse the catalogue, add products to your cart and place your wholesale order online. Need help choosing?
                Our team is one message away.
              </p>
            </div>
            <div className="cta-actions">
              <Link href="/catalogue" className="btn btn-light btn-lg">
                Explore Catalogue <ArrowRight size={18} />
              </Link>
              <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="btn btn-outline btn-lg">
                <ShieldCheck size={18} /> Talk to a wholesale expert
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-tight section-warm" style={{ paddingBottom: 70 }}>
        <div className="container">
          <div className="section-head center" style={{ marginBottom: 26 }}>
            <span className="eyebrow">Built for busy retailers</span>
            <h2>Why stores stay with ALL IN ONE.</h2>
          </div>
          <div className="features-grid">
            {[
              { icon: Wrench, t: "Easy mix & match", d: "Combine any categories in one order. Choose the products your shop needs." },
              { icon: ShieldCheck, t: "Careful packing", d: "Goods are packed well for transit so they reach you ready to sell." },
              { icon: Boxes, t: "One partner, every aisle", d: "From diyas to packing boxes — fewer suppliers, simpler books, better margins." },
              { icon: Headset, t: "Dedicated account help", d: "From product picks to reorders, a named contact knows your store." },
            ].map((f, i) => (
              <Reveal key={f.t} delay={i * 70} className="feature-card">
                <span className="feature-icon">
                  <f.icon size={23} />
                </span>
                <div>
                  <h3>{f.t}</h3>
                  <p>{f.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
