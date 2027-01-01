"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, X, ArrowRight } from "lucide-react";

export interface BrowserCategory {
  id: number;
  name: string;
  slug: string;
  image: string;
  product_count: number;
}

export default function CategoriesBrowser({ categories }: { categories: BrowserCategory[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!q) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
  }, [categories, q]);

  return (
    <div>
      <div className="cat-tools">
        <div className="cat-search">
          <Search size={16} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories…"
            aria-label="Search categories"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear category search">
              <X size={14} />
            </button>
          )}
        </div>
        <span className="cat-tools-count">
          {q ? `${filtered.length} of ${categories.length} categories` : `${categories.length} categories`}
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="arte-cat-grid">
          {filtered.map((c) => (
            <Link key={c.id} href={`/catalogue?category=${c.slug}`} className="arte-cat-card" prefetch={false}>
              <span className="arte-cat-img">
                {c.image && (
                  <Image src={c.image} alt={c.name} fill sizes="(max-width: 760px) 50vw, (max-width: 1100px) 33vw, 20vw" className="product-img" />
                )}
              </span>
              <span className="arte-cat-info arte-cat-info-row">
                <span className="arte-cat-text">
                  <strong>{c.name}</strong>
                  <small>{c.product_count} items</small>
                </span>
                <span className="arte-cat-go">
                  <ArrowRight size={14} />
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="arte-cat-empty">
          <span className="arte-cat-empty-icon">
            <Search size={22} />
          </span>
          <h3>No category found for “{query.trim()}”</h3>
          <p>Try another word, or see all categories again.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setQuery("")}>
            Show all categories
          </button>
        </div>
      )}
    </div>
  );
}
