"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Pencil, Trash2, ExternalLink, Package } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatINR, formatPriceRange } from "@/lib/settings";

export default function AdminProductsClient({ products }: { products: Product[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const categories = useMemo(
    () => Array.from(new Map(products.map((p) => [p.category_slug ?? "", p.category_name ?? "Uncategorised"]))).entries(),
    [products]
  );
  const filtered = products.filter((p) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    const matchC = !category || p.category_slug === category;
    return matchQ && matchC;
  });

  async function remove(p: Product) {
    if (!window.confirm(`Delete “${p.name}”? This cannot be undone. Existing orders keep their history.`)) return;
    setBusyId(p.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not delete the product.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the product.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Products</h1>
          <p>{products.length} products across your store. Add, edit, price and manage stock.</p>
        </div>
        <div className="admin-head-actions">
          <Link href="/admin/products/new" className="btn btn-primary">
            <Plus size={17} /> Add product
          </Link>
        </div>
      </div>

      {error && <p className="form-error" style={{ marginBottom: 16 }}>{error}</p>}

      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products by name or slug…" aria-label="Search products" />
          </div>
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="">All categories</option>
            {categories.filter(([slug]) => slug).map(([slug, name]) => (
              <option key={slug} value={slug}>{name}</option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="admin-empty">
            <span className="empty-icon"><Package size={26} /></span>
            <h3>No products found</h3>
            <p>{products.length === 0 ? "Add your first product to get started." : "Try a different search or category filter."}</p>
            {products.length === 0 && (
              <Link href="/admin/products/new" className="btn btn-primary"><Plus size={16} /> Add product</Link>
            )}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price (catalogue)</th>
                  <th>MOQ</th>
                  <th>Flags</th>
                  <th>Stock</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="table-product">
                        <span className="thumb-sm">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.images[0] || "/images/catalogue/1200-ml-tumbler.webp"} alt="" />
                        </span>
                        <div>
                          <strong>{p.name}</strong>
                          <span>/{p.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td>{p.category_name}</td>
                    <td>
                      <strong>{formatPriceRange(p.price, p.price_max)}</strong>
                      <div className="table-sub">
                        {p.mrp > p.price ? `MRP ${formatINR(p.mrp)}` : p.price_max > p.price ? "Variant price range" : "Single price"}
                      </div>
                    </td>
                    <td>{p.moq} pcs</td>
                    <td>
                      <div className="table-flags">
                        {p.badge && <span className="badge badge-orange">{p.badge}</span>}
                        {p.is_new ? <span className="badge badge-cream">New</span> : null}
                        {p.is_featured ? <span className="badge badge-dark">Featured</span> : null}
                        {!p.badge && !p.is_new && !p.is_featured && <span className="table-sub">—</span>}
                      </div>
                    </td>
                    <td>
                      <span className={`stock-pill ${p.in_stock ? "in" : "out"}`}>{p.in_stock ? "In stock" : "Out of stock"}</span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link href={`/product/${p.slug}`} target="_blank" className="icon-action" title="View on store" aria-label={`View ${p.name} on store`}>
                          <ExternalLink size={16} />
                        </Link>
                        <Link href={`/admin/products/${p.id}/edit`} className="icon-action" title="Edit product" aria-label={`Edit ${p.name}`}>
                          <Pencil size={16} />
                        </Link>
                        <button type="button" className="icon-action danger" onClick={() => remove(p)} disabled={busyId === p.id} title="Delete product" aria-label={`Delete ${p.name}`}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
