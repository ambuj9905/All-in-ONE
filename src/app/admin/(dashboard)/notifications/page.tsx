"use client";

import { useState } from "react";
import { Bell } from "lucide-react";

export default function AdminNotificationsPage() {
  const [form, setForm] = useState({ title: "", body: "", link: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    setErr("");
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not send the notification.");
      setMsg(data.message || "Notification sent.");
      setForm({ title: "", body: "", link: "" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not send the notification.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Send notifications</h1>
          <p>Send an in-app message to every registered customer. It appears in their dashboard under Notifications.</p>
        </div>
      </div>
      <div className="admin-card" style={{ maxWidth: 640 }}>
        <form className="auth-form" onSubmit={send}>
          <label className="field">
            <span>Title *</span>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={150} placeholder="e.g. Diwali stock is live — new MOQ prices" />
          </label>
          <label className="field">
            <span>Message</span>
            <textarea rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} maxLength={800} placeholder="Write the message customers should see…" />
          </label>
          <label className="field">
            <span>Link (optional)</span>
            <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} maxLength={200} placeholder="/catalogue?category=diwali-pooja-products" />
          </label>
          {err && <p className="form-error">{err}</p>}
          {msg && <p className="form-success">{msg}</p>}
          <button className="btn btn-primary" type="submit" disabled={busy} style={{ alignSelf: "flex-start" }}>
            <Bell size={15} /> {busy ? "Sending…" : "Send to all customers"}
          </button>
        </form>
      </div>
    </>
  );
}
