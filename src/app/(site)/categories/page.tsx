import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Layers } from "lucide-react";
import { getCategories } from "@/lib/queries";
import CategoriesBrowser from "@/components/CategoriesBrowser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Categories — Wholesale Products by Category",
  description: "Browse all 39 wholesale categories at ALL IN ONE: festive and pooja items, bottles, lunch boxes, household goods, stationery, fans, watches and more.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const categories = await getCategories();
  const total = categories.reduce((s, c) => s + (c.product_count ?? 0), 0);
  const list = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image,
    product_count: c.product_count ?? 0,
  }));

  return (
    <div className="arte-cat-page">
      <section className="arte-cat-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Categories</span>
          </nav>
          <span className="eyebrow">Shop by category</span>
          <h1>All categories</h1>
          <p>
            {categories.length} categories · {total} wholesale products, each with a clear price per piece.
          </p>
          <span className="arte-cat-hero-count">
            <Layers size={14} /> {categories.length} collections · order 1 piece or more
          </span>
        </div>
      </section>

      <section className="arte-cat-list">
        <div className="container">
          <CategoriesBrowser categories={list} />
        </div>
      </section>
    </div>
  );
}
