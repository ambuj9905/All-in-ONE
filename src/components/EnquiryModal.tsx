"use client";

import { useEffect, useState } from "react";
import { X, Send, CheckCircle2 } from "lucide-react";

export default function EnquiryModal({
  open,
  onClose,
  product,
}: {
  open: boolean;
  onClose: () => void;
  product?: { id?: number; name?: string };
}) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      name: "",
      email: "",
      phone: "",
      company: "",
      message: product?.name
        ? `Hello, I would like wholesale pricing and details for "${product.name}". Please share your best quote and minimum order quantity.`
        : "",
    });
    setError("");
    setDone(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product?.id]);

  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, type: product ? "product" : "contact", product_id: product?.id ?? null }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not send your enquiry.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your enquiry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="Wholesale enquiry">
        <button className="modal-close" onClick={onClose} aria-label="Close enquiry form">
          <X size={20} />
        </button>
        {done ? (
          <div className="modal-success">
            <span className="success-ring">
              <CheckCircle2 size={34} />
            </span>
            <h3>Enquiry received</h3>
            <p>Thank you! Our wholesale team will reply within one working day with pricing and availability.</p>
            <button className="btn btn-primary" onClick={onClose}>
              Continue browsing
            </button>
          </div>
        ) : (
          <>
            <span className="eyebrow">Wholesale enquiry</span>
            <h3>{product?.name ? "Ask about this product" : "Talk to our wholesale team"}</h3>
            <p className="modal-sub">Share a few details and we will send you trade pricing, MOQ and delivery timelines.</p>
            <form onSubmit={submit} className="form-grid">
              <label className="field">
                <span>Full name *</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
              </label>
              <label className="field">
                <span>Mobile number *</span>
                <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 91628 19305" inputMode="tel" />
              </label>
              <label className="field">
                <span>Email address</span>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@business.com" />
              </label>
              <label className="field">
                <span>Business / shop name</span>
                <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Optional" />
              </label>
              <label className="field field-full">
                <span>Your message *</span>
                <textarea required rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us what you need" />
              </label>
              {error && <p className="form-error field-full">{error}</p>}
              <button className="btn btn-primary field-full" disabled={busy} type="submit">
                {busy ? "Sending…" : "Send enquiry"} <Send size={16} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
