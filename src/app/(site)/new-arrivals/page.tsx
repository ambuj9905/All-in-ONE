import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Sparkles, ArrowRight, PackageSearch } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Arrivals — Latest Additions to the Wholesale Catalogue",
  description:
    "Discover the latest additions to the ALL IN ONE wholesale catalogue, from bottles and tumblers to stationery and festive lights.",
  alternates: { canonical: "/new-arrivals" },
};

export default async function NewArrivalsPage() {
  const products = await getProducts({ isNew: true, sort: "newest" });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>New Arrivals</span>
          </nav>
          <span className="eyebrow">New in the catalogue</span>
          <h1>New arrivals, marked NEW in the catalogue.</h1>
          <p>
            The latest products added to the ALL IN ONE wholesale range. Every item below is part of the catalogue, with its
            price per piece and stock shown clearly.
          </p>
          <span className="page-hero-count">
            <Sparkles size={15} /> {products.length} new {products.length === 1 ? "product" : "products"} in the catalogue
          </span>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 44 }}>
        <div className="container">
          {products.length > 0 ? (
            <>
              <div className="product-grid">
                {products.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 4) * 60}>
                    <ProductCard product={p} priority={i < 4} />
                  </Reveal>
                ))}
              </div>
              <div style={{ textAlign: "center", marginTop: 42 }}>
                <Link href="/catalogue" className="btn btn-outline btn-lg">
                  Explore the full catalogue <ArrowRight size={17} />
                </Link>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">
                <PackageSearch size={28} />
              </span>
              <h3>No new arrivals marked right now</h3>
              <p>Browse the full catalogue in the meantime.</p>
              <Link href="/catalogue" className="btn btn-primary">
                Explore Catalogue
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
