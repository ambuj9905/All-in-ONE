"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Tags, X, Save } from "lucide-react";
import type { Category } from "@/lib/types";
import ImageField from "./ImageField";

const EMPTY = { name: "", slug: "", description: "", image: "/images/catalogue/4-section-container.webp", sort_order: 0 };

export default function AdminCategoriesClient({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listError, setListError] = useState("");

  function openNew() {
    setEditing(null);
    setForm({ ...EMPTY, sort_order: categories.length + 1 });
    setError("");
    setShowForm(true);
  }

  function openEdit(c: Category) {
    setEditing(c);
    setForm({ name: c.name, slug: c.slug, description: c.description, image: c.image, sort_order: c.sort_order });
    setError("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(editing ? `/api/admin/categories/${editing.id}` : "/api/admin/categories", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not save the category.");
      setShowForm(false);
      setEditing(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the category.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(c: Category) {
    if (!window.confirm(`Delete category “${c.name}”? Categories with products cannot be deleted.`)) return;
    setListError("");
    try {
      const res = await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not delete the category.");
      router.refresh();
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Could not delete the category.");
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Categories</h1>
          <p>{categories.length} categories shown in the store navigation, catalogue sidebar and homepage.</p>
        </div>
        <div className="admin-head-actions">
          <button type="button" className="btn btn-primary" onClick={openNew}>
            <Plus size={17} /> Add category
          </button>
        </div>
      </div>

      {showForm && (
        <div className="admin-card admin-inline-form">
          <div className="admin-card-head">
            <div>
              <h2>{editing ? `Edit “${editing.name}”` : "Add a new category"}</h2>
              <p>Categories need a name, a URL slug and a cover image.</p>
            </div>
            <button type="button" className="icon-action" onClick={() => setShowForm(false)} aria-label="Close form">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={submit} className="form-grid">
            <label className="field">
              <span>Category name *</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Diwali / Pooja Products" />
            </label>
            <label className="field">
              <span>URL slug (blank = auto)</span>
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="diwali-pooja-products" />
            </label>
            <label className="field field-full">
              <span>Description</span>
              <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description shown on the catalogue page." />
            </label>
            <div className="field">
              <ImageField label="Cover image *" value={form.image} onChange={(url) => setForm({ ...form, image: url })} error={setError} />
            </div>
            <label className="field">
              <span>Sort order</span>
              <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
            </label>
            {error && <p className="form-error field-full">{error}</p>}
            <div className="field-full" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn btn-primary" type="submit" disabled={busy || !form.image}>
                <Save size={16} /> {busy ? "Saving…" : editing ? "Save changes" : "Create category"}
              </button>
              <button className="btn btn-outline" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {listError && <p className="form-error" style={{ marginBottom: 16 }}>{listError}</p>}

      <div className="admin-card">
        {categories.length === 0 ? (
          <div className="admin-empty">
            <span className="empty-icon"><Tags size={26} /></span>
            <h3>No categories yet</h3>
            <p>Create your first category so products can be grouped in the catalogue.</p>
            <button type="button" className="btn btn-primary" onClick={openNew}><Plus size={16} /> Add category</button>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Slug</th>
                  <th>Description</th>
                  <th>Products</th>
                  <th>Order</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="table-product">
                        <span className="thumb-sm">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={c.image} alt="" />
                        </span>
                        <strong>{c.name}</strong>
                      </div>
                    </td>
                    <td><code className="admin-code">{c.slug}</code></td>
                    <td><span className="table-desc">{c.description || "—"}</span></td>
                    <td>{c.product_count ?? 0}</td>
                    <td>{c.sort_order}</td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="icon-action" onClick={() => openEdit(c)} title="Edit category" aria-label={`Edit ${c.name}`}>
                          <Pencil size={16} />
                        </button>
                        <button type="button" className="icon-action danger" onClick={() => remove(c)} title="Delete category" aria-label={`Delete ${c.name}`}>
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
