"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Upload, Plus, X, ArrowLeft, Save, Image as ImageIcon } from "lucide-react";
import type { Category, Product } from "@/lib/types";

export default function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    category_id: product?.category_id ?? categories[0]?.id ?? 0,
    short_description: product?.short_description ?? "",
    description: product?.description ?? "",
    price: product?.price ?? 0,
    price_max: product?.price_max ?? 0,
    mrp: product?.mrp ?? 0,
    moq: product?.moq ?? 1,
    stock: String(product?.stock ?? ""),
    badge: product?.badge ?? "",
    is_new: Boolean(product?.is_new),
    is_featured: Boolean(product?.is_featured),
    in_stock: product ? Boolean(product.in_stock) : true,
  });
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        if (file.size > 5 * 1024 * 1024) throw new Error(`${file.name} is larger than 5 MB.`);
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || `Could not upload ${file.name}.`);
        uploaded.push(data.url);
      }
      setImages((prev) => [...prev, ...uploaded].slice(0, 8));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function addImageUrl() {
    const url = imageUrl.trim();
    if (!url) return;
    if (!url.startsWith("/") && !/^https:\/\//i.test(url)) {
      setError("Image URL must start with / or https://");
      return;
    }
    if (images.includes(url)) {
      setError("That image is already added.");
      return;
    }
    setImages((prev) => [...prev, url].slice(0, 8));
    setImageUrl("");
    setError("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (images.length === 0) {
      setError("Add at least one product image (upload a file or add an image URL).");
      return;
    }
    if (Number(form.price) <= 0) {
      setError("Price must be greater than zero.");
      return;
    }
    if (Number(form.price_max) > 0 && Number(form.price_max) < Number(form.price)) {
      setError("Max price must be greater than or equal to the wholesale price.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
        method: product ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          category_id: Number(form.category_id),
          price: Number(form.price),
          price_max: Number(form.price_max) || Number(form.price),
          mrp: Number(form.mrp),
          moq: Number(form.moq),
          images,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not save the product.");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the product.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="admin-form-grid">
        <div className="admin-form-main">
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Basic information</h2>
                <p>Name, category and descriptions shown on the store.</p>
              </div>
            </div>
            <div className="form-grid">
              <label className="field">
                <span>Product name *</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. 1200 ML Tumbler" />
              </label>
              <label className="field">
                <span>URL slug (leave blank to auto-generate)</span>
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="1200-ml-tumbler" />
              </label>
              <label className="field">
                <span>Category *</span>
                <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Badge (optional)</span>
                <input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="Bestseller, New, Limited…" maxLength={40} />
              </label>
              <label className="field field-full">
                <span>Short description *</span>
                <textarea
                  required
                  rows={2}
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  placeholder="One or two lines shown on product cards and in search."
                  maxLength={300}
                />
              </label>
              <label className="field field-full">
                <span>Full description *</span>
                <textarea
                  required
                  rows={7}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe materials, dimensions, packing and colour options. Leave a blank line between paragraphs."
                />
              </label>
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Product images</h2>
                <p>First image is the main photo. Upload up to 8 images (JPG, PNG, WEBP, max 5 MB each).</p>
              </div>
            </div>
            {images.length === 0 ? (
              <div className="image-empty">
                <ImageIcon size={26} />
                <p>No images yet. Upload photos or add an image URL below.</p>
              </div>
            ) : (
              <div className="image-grid">
                {images.map((src, i) => (
                  <div className="image-item" key={`${src}-${i}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Product image ${i + 1}`} />
                    {i === 0 && <span className="image-main-tag">Main</span>}
                    <button type="button" className="image-remove" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} aria-label={`Remove image ${i + 1}`}>
                      <X size={15} />
                    </button>
                    {i > 0 && (
                      <button type="button" className="image-make-main" onClick={() => setImages((prev) => [prev[i], ...prev.filter((_, idx) => idx !== i)])}>
                        Make main
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="image-controls">
              <label className={`upload-btn ${uploading ? "is-busy" : ""}`}>
                <Upload size={16} /> {uploading ? "Uploading…" : "Upload images"}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple onChange={(e) => { uploadFiles(e.target.files); e.target.value = ""; }} disabled={uploading} />
              </label>
              <div className="image-url-row">
                <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Or paste /images/… or https://… image URL" aria-label="Image URL" />
                <button type="button" className="btn btn-outline btn-sm" onClick={addImageUrl}>
                  <Plus size={15} /> Add URL
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="admin-form-side">
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Pricing &amp; stock</h2>
                <p>All prices in INR.</p>
              </div>
            </div>
            <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <label className="field">
                <span>Wholesale price (₹) *</span>
                <input required type="number" min="1" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
              </label>
              <label className="field">
                <span>Max price (₹, optional range)</span>
                <input type="number" min="0" step="0.01" value={form.price_max} onChange={(e) => setForm({ ...form, price_max: Number(e.target.value) })} placeholder="Leave 0 for a single price" />
              </label>
              <label className="field">
                <span>MOQ (pieces) *</span>
                <input required type="number" min="1" step="1" value={form.moq} onChange={(e) => setForm({ ...form, moq: Number(e.target.value) })} />
              </label>
              <label className="field">
                <span>Stock (pieces)</span>
                <input type="number" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="Empty = no limit" />
              </label>
              <label className="field">
                <span>MRP (₹, optional)</span>
                <input type="number" min="0" step="0.01" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })} />
              </label>
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Visibility</h2>
                <p>Control where and how this product appears.</p>
              </div>
            </div>
            <div className="switch-list">
              <label className="switch-row">
                <input type="checkbox" checked={form.in_stock} onChange={(e) => setForm({ ...form, in_stock: e.target.checked })} />
                <span><strong>In stock</strong><small>Customers can add this product to cart</small></span>
              </label>
              <label className="switch-row">
                <input type="checkbox" checked={form.is_new} onChange={(e) => setForm({ ...form, is_new: e.target.checked })} />
                <span><strong>Show in New Arrivals</strong><small>Appears on the New Arrivals page and homepage</small></span>
              </label>
              <label className="switch-row">
                <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
                <span><strong>Featured product</strong><small>Appears in the homepage featured grid</small></span>
              </label>
            </div>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="admin-form-actions">
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy || uploading}>
              <Save size={17} /> {busy ? "Saving…" : product ? "Save changes" : "Create product"}
            </button>
            <Link href="/admin/products" className="btn btn-outline btn-block">
              <ArrowLeft size={15} /> Cancel
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
