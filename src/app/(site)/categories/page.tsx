import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Categories — Wholesale Products by Category",
  description: "Browse all 39 wholesale categories at ALL IN ONE: festive and pooja items, bottles, lunch boxes, household goods, stationery, fans, watches and more.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const categories = await getCategories();
  const total = categories.reduce((s, c) => s + (c.product_count ?? 0), 0);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Categories</span>
          </nav>
          <span className="eyebrow">Shop by category</span>
          <h1>All categories</h1>
          <p>{categories.length} categories · {total} wholesale products, each with a clear price and MOQ.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="product-grid">
            {categories.map((c) => (
              <Link key={c.id} href={`/catalogue?category=${c.slug}`} className="category-card" prefetch={false}>
                {c.image && (
                  <span className="category-img">
                    <Image src={c.image} alt={c.name} fill sizes="(max-width: 640px) 50vw, 240px" style={{ objectFit: "cover" }} />
                  </span>
                )}
                <span className="category-body">
                  <strong>{c.name}</strong>
                  <span>{c.product_count ?? 0} products</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
