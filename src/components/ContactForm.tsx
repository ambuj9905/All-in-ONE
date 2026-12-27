"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

const SUBJECTS = [
  { value: "General enquiry", label: "General enquiry" },
  { value: "Wholesale quote", label: "Wholesale quote / bulk pricing" },
  { value: "Order support", label: "Help with an existing order" },
  { value: "Partnership", label: "Become a supplier or partner" },
];

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", subject: "General enquiry", message: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          company: form.company,
          message: `Subject: ${form.subject}\n\n${form.message}`,
          type: "contact",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not send your message.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="contact-form-card" style={{ textAlign: "center", padding: "50px 30px" }}>
        <span className="success-ring">
          <CheckCircle2 size={34} />
        </span>
        <h2 style={{ marginTop: 16 }}>Message sent. We&apos;re on it.</h2>
        <p style={{ margin: "8px auto 22px", maxWidth: 380 }}>
          Thank you for reaching out. Our team replies to every enquiry within one working day, Monday to Saturday.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => { setDone(false); setForm({ name: "", email: "", phone: "", company: "", subject: "General enquiry", message: "" }); }}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className="contact-form-card">
      <span className="eyebrow">Send an enquiry</span>
      <h2>Tell us what you need.</h2>
      <p>Share your requirement and we will reply with pricing, availability and the next steps.</p>
      <form className="form-grid" onSubmit={submit}>
        <label className="field">
          <span>Full name *</span>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" autoComplete="name" />
        </label>
        <label className="field">
          <span>Mobile number *</span>
          <input
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 91628 19305"
            inputMode="tel"
            autoComplete="tel"
          />
        </label>
        <label className="field">
          <span>Email address</span>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@business.com" autoComplete="email" />
        </label>
        <label className="field">
          <span>Business / shop name</span>
          <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Optional" autoComplete="organization" />
        </label>
        <label className="field field-full">
          <span>What is this about?</span>
          <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
            {SUBJECTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field field-full">
          <span>Your message *</span>
          <textarea
            required
            rows={5}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Tell us which products, quantities or categories you are interested in…"
          />
        </label>
        {error && <p className="form-error field-full" role="alert">{error}</p>}
        <div className="field-full">
          <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
            {busy ? "Sending…" : "Send message"} <Send size={16} />
          </button>
        </div>
        <p className="form-note field-full">By sending this form you agree to our Privacy Policy. We never sell or share your details.</p>
      </form>
    </div>
  );
}
