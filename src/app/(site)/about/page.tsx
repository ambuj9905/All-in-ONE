import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, ArrowRight, BadgeIndianRupee, HeartHandshake, Leaf, Boxes, ShieldCheck } from "lucide-react";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "About Us — Wholesale Supplier from Sasaram, Bihar",
  description:
    "Learn about ALL IN ONE Wholesale Co. — our story, our team and the 39-category, 767-product catalogue we supply to retailers across India.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  {
    icon: BadgeIndianRupee,
    title: "Honest pricing",
    text: "One clear catalogue price and a visible MOQ on every product. No hidden costs, no surprise invoices — so you can price your goods with confidence.",
  },
  {
    icon: ShieldCheck,
    title: "Quality without excuses",
    text: "Every order is checked for quality, finish and packing before dispatch. If it would not go on our own shelf, it does not leave our floor.",
  },
  {
    icon: HeartHandshake,
    title: "Partnership over one-off sales",
    text: "We share what is selling, what is coming next and how to build a better mix. Your reorders and your margins matter more than a single invoice.",
  },
  {
    icon: Boxes,
    title: "Everything in one place",
    text: "39 categories — from Diwali and pooja items to bottles, lunch boxes, household helpers, stationery and packing boxes. One supplier, one order, one delivery.",
  },
  {
    icon: Leaf,
    title: "Less waste, better batches",
    text: "We keep our range focused on the catalogue, pack orders carefully and show MOQs clearly so you order only what your shop can sell.",
  },
  {
    icon: HeartHandshake,
    title: "People first, always",
    text: "Fair dealing with our suppliers and respectful, responsive service for our retailers. Good business is built on both.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>About Us</span>
          </nav>
          <span className="eyebrow">Our story</span>
          <h1>We make wholesale feel simple, honest and profitable.</h1>
          <p>
            ALL IN ONE is a family-rooted wholesale house from Sasaram, supplying 767 catalogue products across 39 categories
            to shops and resellers across India.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container about-grid">
          <Reveal className="about-img">
            <Image
              src="/images/catalogue/1200-ml-tumbler.webp"
              alt="1200 ml tumbler from the ALL IN ONE wholesale catalogue"
              fill
              sizes="(max-width: 980px) 92vw, 46vw"
            />
          </Reveal>
          <Reveal delay={100}>
            <span className="eyebrow">Our story</span>
            <h2 style={{ fontSize: "clamp(2rem, 3.4vw, 2.9rem)", marginBottom: 18 }}>It started with one shop and one promise.</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.8, marginBottom: 14 }}>
              Our family runs a wholesale house in Mehta Colony, Sasaram. We watched neighbouring shop owners travel from
              market to market, chasing stock, negotiating hard and still opening cartons that did not match what was promised.
            </p>
            <p style={{ color: "var(--muted)", lineHeight: 1.8, marginBottom: 14 }}>
              We decided to build something better: a single wholesale house where the price on the card is the price you
              pay, the minimum quantity is clear, and the goods are checked before they reach you. That promise became ALL
              IN ONE.
            </p>
            <p style={{ color: "var(--muted)", lineHeight: 1.8, marginBottom: 26 }}>
              Today we offer 767 products across 39 categories — festive items, bottles, lunch boxes, household helpers,
              stationery, fans, watches and more — to retailers across India. We pack and hand every order to our courier
              partner after it is confirmed, and you can track the parcel from your order page.
            </p>
            <div className="story-cta">
              <Link href="/catalogue" className="btn btn-primary">
                Explore the range <ArrowRight size={16} />
              </Link>
              <Link href="/contact" className="link-arrow">
                Talk to our team <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 20 }}>
        <Reveal className="stat-band">
          <div>
            <strong>767</strong>
            <span>Catalogue products</span>
          </div>
          <div>
            <strong>39</strong>
            <span>Product categories</span>
          </div>
          <div>
            <strong>Sasaram</strong>
            <span>Based in Bihar</span>
          </div>
          <div>
            <strong>GST</strong>
            <span>Tax invoice on orders</span>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">What we stand for</span>
            <h2>Six things we refuse to compromise on.</h2>
            <p>They shape every product we pick, every price we set and every conversation we have with a retailer.</p>
          </div>
          <div className="about-values">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={(i % 3) * 80} className="value-card">
                <span className="value-icon">
                  <v.icon size={23} />
                </span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="craft-section" style={{ padding: "80px 0" }}>
        <div className="container team-grid">
          <Reveal className="craft-copy">
            <span className="eyebrow eyebrow-light">The people behind the products</span>
            <h2>One team, from sourcing to dispatch.</h2>
            <p>
              Behind every order is a team that sources the products, checks the quality, packs the cartons and dispatches
              them. We invest in our people and our warehouse because a good order starts with a well-run team.
            </p>
            <p>
              Our sourcing team works closely with our quality desk. Each category is reviewed for stock availability and
              price before it goes into the catalogue, so what you see online matches what we can actually supply.
            </p>
            <div className="craft-stats">
              <div>
                <strong>767</strong>
                <span>Products in catalogue</span>
              </div>
              <div>
                <strong>39</strong>
                <span>Categories covered</span>
              </div>
              <div>
                <strong>1</strong>
                <span>Wholesale team in Sasaram</span>
              </div>
            </div>
          </Reveal>
          <Reveal className="about-img" delay={100} style={{ aspectRatio: "4 / 4.2" }}>
            <Image
              src="/images/catalogue/888-solar-light.webp"
              alt="888 solar light from the ALL IN ONE wholesale catalogue"
              fill
              sizes="(max-width: 980px) 92vw, 46vw"
            />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="cta-banner">
            <div>
              <span className="cta-kicker">Come build your shelves with us</span>
              <h2>Let&apos;s make your next season your best one.</h2>
              <p>Browse the catalogue or send us your requirement. We will help you build a product mix that sells.</p>
            </div>
            <div className="cta-actions">
              <Link href="/catalogue" className="btn btn-light btn-lg">
                Explore Catalogue <ArrowRight size={18} />
              </Link>
              <Link href="/contact" className="btn btn-outline btn-lg">
                Contact our team
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
