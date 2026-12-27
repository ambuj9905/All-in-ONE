"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Pencil, Trash2, Image as ImageIcon, X, Save, ExternalLink } from "lucide-react";
import type { Banner } from "@/lib/types";
import ImageField from "./ImageField";

const EMPTY = { title: "", subtitle: "", button_text: "Explore Catalogue", button_link: "/catalogue", image: "/images/catalogue/swastik-diya-gold-silver-german-silver.webp", active: true, sort_order: 1 };

export default function AdminBannersClient({ banners }: { banners: Banner[] }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listError, setListError] = useState("");

  function openNew() {
    setEditing(null);
    setForm({ ...EMPTY, sort_order: banners.length + 1 });
    setError("");
    setShowForm(true);
  }

  function openEdit(b: Banner) {
    setEditing(b);
    setForm({ title: b.title, subtitle: b.subtitle, button_text: b.button_text, button_link: b.button_link, image: b.image, active: Boolean(b.active), sort_order: b.sort_order });
    setError("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(editing ? `/api/admin/banners/${editing.id}` : "/api/admin/banners", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not save the banner.");
      setShowForm(false);
      setEditing(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the banner.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(b: Banner) {
    if (!window.confirm(`Delete banner “${b.title}”?`)) return;
    setListError("");
    try {
      const res = await fetch(`/api/admin/banners/${b.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not delete the banner.");
      router.refresh();
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Could not delete the banner.");
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Homepage banners</h1>
          <p>Slides shown in the large hero carousel on the homepage. Only active banners are displayed.</p>
        </div>
        <div className="admin-head-actions">
          <Link href="/" target="_blank" className="btn btn-outline">
            <ExternalLink size={16} /> Preview homepage
          </Link>
          <button type="button" className="btn btn-primary" onClick={openNew}>
            <Plus size={17} /> Add banner
          </button>
        </div>
      </div>

      {showForm && (
        <div className="admin-card admin-inline-form">
          <div className="admin-card-head">
            <div>
              <h2>{editing ? "Edit banner" : "Add a new banner"}</h2>
              <p>Keep the heading short (6–10 words) and the subtitle to one or two lines for the best look.</p>
            </div>
            <button type="button" className="icon-action" onClick={() => setShowForm(false)} aria-label="Close form">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={submit} className="form-grid">
            <label className="field field-full">
              <span>Heading *</span>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Quality that sells. Prices that work." />
            </label>
            <label className="field field-full">
              <span>Subtitle</span>
              <textarea rows={2} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="One or two lines about the collection or offer." />
            </label>
            <label className="field">
              <span>Button text</span>
              <input value={form.button_text} onChange={(e) => setForm({ ...form, button_text: e.target.value })} placeholder="Explore Catalogue" />
            </label>
            <label className="field">
              <span>Button link</span>
              <input value={form.button_link} onChange={(e) => setForm({ ...form, button_link: e.target.value })} placeholder="/catalogue" />
            </label>
            <div className="field">
              <ImageField label="Banner image *" value={form.image} onChange={(url) => setForm({ ...form, image: url })} error={setError} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label className="field">
                <span>Sort order</span>
                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
              </label>
              <label className="switch-row" style={{ border: "1.5px solid var(--line-strong)", borderRadius: 12, padding: "12px 14px" }}>
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                <span><strong>Active</strong><small>Show this slide on the homepage</small></span>
              </label>
            </div>
            {error && <p className="form-error field-full">{error}</p>}
            <div className="field-full" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn btn-primary" type="submit" disabled={busy || !form.image}>
                <Save size={16} /> {busy ? "Saving…" : editing ? "Save changes" : "Create banner"}
              </button>
              <button className="btn btn-outline" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {listError && <p className="form-error" style={{ marginBottom: 16 }}>{listError}</p>}

      <div className="admin-banner-grid">
        {banners.length === 0 ? (
          <div className="admin-card admin-empty">
            <span className="empty-icon"><ImageIcon size={26} /></span>
            <h3>No banners yet</h3>
            <p>Add a banner to fill the homepage hero. The default hero message will show until then.</p>
            <button type="button" className="btn btn-primary" onClick={openNew}><Plus size={16} /> Add banner</button>
          </div>
        ) : (
          banners.map((b) => (
            <div className="admin-banner-card" key={b.id}>
              <div className="admin-banner-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.image} alt={b.title} />
                <span className={`stock-pill ${b.active ? "in" : "out"}`}>{b.active ? "Active" : "Hidden"}</span>
                <span className="admin-banner-order">Slide {b.sort_order}</span>
              </div>
              <div className="admin-banner-body">
                <h3>{b.title}</h3>
                <p>{b.subtitle || "No subtitle"}</p>
                <div className="admin-banner-meta">
                  <span>Button: <strong>{b.button_text}</strong></span>
                  <span>Link: <code className="admin-code">{b.button_link}</code></span>
                </div>
                <div className="table-actions" style={{ justifyContent: "flex-start", marginTop: 12 }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(b)}>
                    <Pencil size={14} /> Edit
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => remove(b)} style={{ color: "var(--red)", borderColor: "#e8c4c0" }}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
