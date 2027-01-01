import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, ArrowUpRight, PackageSearch, SlidersHorizontal } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import SortSelect from "@/components/SortSelect";
import Reveal from "@/components/Reveal";
import { countProducts, getCategories, getCategoryBySlug, getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wholesale Catalogue — 39 Categories at Clear Prices",
  description:
    "Browse the full ALL IN ONE wholesale catalogue: 767 products across 39 categories with catalogue prices, clear stock and product photos.",
  alternates: { canonical: "/catalogue" },
};

const PAGE_SIZE = 36;

type SearchParams = Promise<{ q?: string; category?: string; sort?: string; page?: string }>;

export default async function CataloguePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = (sp.q || "").trim().slice(0, 80);
  const sort = sp.sort || "default";
  const categories = await getCategories();
  const activeCategory = sp.category ? await getCategoryBySlug(sp.category) : null;
  const categorySlug = activeCategory?.slug;

  const filters = {
    q: q || undefined,
    category: categorySlug,
    sort: sort === "default" ? undefined : sort,
  };
  const totalFound = await countProducts(filters);
  const totalPages = Math.max(1, Math.ceil(totalFound / PAGE_SIZE));
  const page = Math.min(totalPages, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const products = await getProducts({ ...filters, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });
  const totalProducts = categories.reduce((sum, c) => sum + (c.product_count ?? 0), 0);
  const start = totalFound === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(totalFound, page * PAGE_SIZE);
  const sidebarCats = (activeCategory ? [activeCategory, ...categories.filter((c) => c.id !== activeCategory.id)] : categories).slice(0, 12);

  function pageHref(p: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categorySlug) params.set("category", categorySlug);
    if (sort && sort !== "default") params.set("sort", sort);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/catalogue${qs ? `?${qs}` : ""}`;
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <Link href="/catalogue">Catalogue</Link>
            {activeCategory && (
              <>
                <ChevronRight size={13} />
                <span>{activeCategory.name}</span>
              </>
            )}
          </nav>
          <span className="eyebrow">{q ? "Search results" : activeCategory ? "Category" : "Wholesale catalogue"}</span>
          <div className="cat-hero-title">
            {activeCategory?.image && (
              <span className="cat-hero-thumb">
                <Image src={activeCategory.image} alt="" fill sizes="44px" aria-hidden="true" />
              </span>
            )}
            <h1>
              {activeCategory
                ? activeCategory.name
                : q
                  ? `Results for “${q}”`
                  : "767 products. 39 categories. One catalogue."}
            </h1>
          </div>
          <p>
            {activeCategory
              ? activeCategory.description
              : "Browse the complete ALL IN ONE wholesale catalogue. Filter by category, compare prices and stock, and order everything from one place."}
          </p>
          <span className="page-hero-count">
            <PackageSearch size={15} /> {totalFound} {totalFound === 1 ? "product" : "products"} found
            {!q && !activeCategory ? ` · ${totalProducts} in the full range` : ""}
          </span>
        </div>
      </section>

      <div className="container cat-strip-wrap">
        <nav className="cat-scroll" aria-label="Browse categories">
          <Link href={q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue"} className={`cat-pill ${!activeCategory ? "is-active" : ""}`}>
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/catalogue?category=${c.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`cat-pill ${activeCategory?.id === c.id ? "is-active" : ""}`}
              prefetch={false}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="container catalogue-layout">
        <aside className="sidebar" aria-label="Catalogue filters">
          <div className="sidebar-card">
            <h2 className="sidebar-title">Search products</h2>
            <form action="/catalogue" method="get" className="sidebar-search">
              {activeCategory && <input type="hidden" name="category" value={activeCategory.slug} />}
              <Search size={16} />
              <input type="search" name="q" defaultValue={q} placeholder="Search in catalogue…" aria-label="Search products" />
            </form>
          </div>

          <div className="sidebar-card">
            <h2 className="sidebar-title">
              Categories <SlidersHorizontal size={14} />
            </h2>
            <nav className="cat-nav">
              <Link href={q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue"} className={`cat-nav-item ${!activeCategory ? "is-active" : ""}`}>
                <span className="cat-nav-thumb">
                  {categories[0]?.image && <Image src={categories[0].image} alt="" fill sizes="44px" />}
                </span>
                <div>
                  <strong>All Products</strong>
                  <span>{totalProducts} products</span>
                </div>
                <ArrowUpRight size={15} className="cat-arrow" />
              </Link>
              {sidebarCats.map((c) => {
                const href = `/catalogue?category=${c.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
                return (
                  <Link key={c.id} href={href} className={`cat-nav-item ${activeCategory?.id === c.id ? "is-active" : ""}`} prefetch={false}>
                    <span className="cat-nav-thumb">
                      <Image src={c.image} alt="" fill sizes="44px" />
                    </span>
                    <div>
                      <strong>{c.name}</strong>
                      <span>{activeCategory?.id === c.id ? totalFound : (c.product_count ?? 0)} products</span>
                    </div>
                    <ArrowUpRight size={15} className="cat-arrow" />
                  </Link>
                );
              })}
              <Link href="/categories" className="cat-all-link">
                View all {categories.length} categories <ArrowUpRight size={13} />
              </Link>
            </nav>
          </div>

          <div className="sidebar-cta">
            <h4>Need help with an order?</h4>
            <p>Want a mixed carton or a bulk quantity? Talk to our team for availability and the final billing price.</p>
            <Link href="/contact" className="btn btn-primary btn-sm">
              Get a quote <ArrowUpRight size={15} />
            </Link>
          </div>
        </aside>

        <div className="catalogue-main">
          {q && (
            <div className="chips">
              <span className="filter-chip is-active">
                Search: {q}
                <Link href={activeCategory ? `/catalogue?category=${activeCategory.slug}` : "/catalogue"} aria-label="Clear search">
                  ×
                </Link>
              </span>
            </div>
          )}

          <div className="catalogue-toolbar">
            <p className="results-count">
              Showing <strong>{start}–{end}</strong> of <strong>{totalFound}</strong> products
              {activeCategory ? <span className="hide-sm-text"> in {activeCategory.name}</span> : ""}
            </p>
            <div className="toolbar-right">
              <label htmlFor="sort-select">Sort by</label>
              <SortSelect value={sort} q={q || undefined} category={categorySlug} />
            </div>
          </div>

          {products.length > 0 ? (
            <>
              <div className="product-grid cols-3">
                {products.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 3) * 60}>
                    <ProductCard product={p} priority={i < 3} />
                  </Reveal>
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="pagination" aria-label="Catalogue pages">
                  {page > 1 ? (
                    <Link href={pageHref(page - 1)} className="page-btn page-arrow" aria-label="Previous page">
                      <ChevronLeft size={16} /> Prev
                    </Link>
                  ) : (
                    <span className="page-btn page-arrow is-disabled">
                      <ChevronLeft size={16} /> Prev
                    </span>
                  )}
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <Link
                      key={n}
                      href={pageHref(n)}
                      className={`page-btn ${n === page ? "is-active" : ""}`}
                      aria-current={n === page ? "page" : undefined}
                      aria-label={`Page ${n}`}
                    >
                      {n}
                    </Link>
                  ))}
                  {page < totalPages ? (
                    <Link href={pageHref(page + 1)} className="page-btn page-arrow" aria-label="Next page">
                      Next <ChevronRight size={16} />
                    </Link>
                  ) : (
                    <span className="page-btn page-arrow is-disabled">
                      Next <ChevronRight size={16} />
                    </span>
                  )}
                </nav>
              )}
            </>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">
                <PackageSearch size={28} />
              </span>
              <h3>No products match your search</h3>
              <p>
                {q
                  ? `We could not find anything for “${q}”. Try a different keyword or browse a category.`
                  : "There are no products in this category yet. Please check back soon."}
              </p>
              <Link href="/catalogue" className="btn btn-primary">
                View all products
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
