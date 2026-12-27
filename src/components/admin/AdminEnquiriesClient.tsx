"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareText, Trash2, Phone, Mail, Building2, Package, Search, Reply } from "lucide-react";
import type { Enquiry } from "@/lib/types";
import { formatDate } from "@/lib/settings";

const STATUSES = ["new", "in_progress", "closed"];
const LABELS: Record<string, string> = { new: "New", in_progress: "In progress", closed: "Closed" };

export default function AdminEnquiriesClient({ enquiries }: { enquiries: Enquiry[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const types = Array.from(new Set(enquiries.map((e) => e.type)));
  const filtered = enquiries.filter((e) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.phone.includes(q) || e.message.toLowerCase().includes(q);
    return matchQ && (!statusFilter || e.status === statusFilter) && (!typeFilter || e.type === typeFilter);
  });

  async function updateStatus(enq: Enquiry, status: string) {
    setBusyId(enq.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/enquiries/${enq.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not update the enquiry.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the enquiry.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(enq: Enquiry) {
    if (!window.confirm(`Delete the enquiry from ${enq.name}?`)) return;
    setBusyId(enq.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/enquiries/${enq.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not delete the enquiry.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the enquiry.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Enquiries</h1>
          <p>Contact form messages, product quote requests, chat messages and newsletter sign-ups.</p>
        </div>
      </div>

      {error && <p className="form-error" style={{ marginBottom: 16 }}>{error}</p>}

      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, phone, email or message…" aria-label="Search enquiries" />
          </div>
          <div className="admin-toolbar-selects">
            <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{LABELS[s]} ({enquiries.filter((e) => e.status === s).length})</option>
              ))}
            </select>
            <select className="select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by type">
              <option value="">All types</option>
              {types.map((t) => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-card admin-empty">
          <span className="empty-icon"><MessageSquareText size={26} /></span>
          <h3>{enquiries.length === 0 ? "No enquiries yet" : "No enquiries match your filters"}</h3>
          <p>{enquiries.length === 0 ? "Messages from customers will appear here as soon as they write in." : "Try a different search term or filter."}</p>
        </div>
      ) : (
        <div className="admin-enquiry-cards">
          {filtered.map((e) => (
            <div className="admin-enquiry-card" key={e.id}>
              <div className="admin-enquiry-card-head">
                <div>
                  <strong>{e.name}</strong>
                  <span className="enquiry-type">{e.type.replace("_", " ")}</span>
                  <span className="enquiry-date">{formatDate(e.created_at)}</span>
                </div>
                <span className={`status-pill status-${e.status}`}>{LABELS[e.status] || e.status}</span>
              </div>
              <div className="admin-enquiry-contacts">
                {e.phone && <a href={`tel:${e.phone}`}><Phone size={14} /> {e.phone}</a>}
                {e.email && <a href={`mailto:${e.email}`}><Mail size={14} /> {e.email}</a>}
                {e.company && <span><Building2 size={14} /> {e.company}</span>}
                {e.product_name && <span><Package size={14} /> {e.product_name}</span>}
              </div>
              <p className="admin-enquiry-message">{e.message}</p>
              <div className="admin-enquiry-actions">
                {e.email && (
                  <a href={`mailto:${e.email}?subject=${encodeURIComponent("Re: Your enquiry to ALL IN ONE")}`} className="btn btn-primary btn-sm">
                    <Reply size={14} /> Reply by email
                  </a>
                )}
                <label className="admin-status-select">
                  <span>Status</span>
                  <select className="select" value={e.status} onChange={(ev) => updateStatus(e, ev.target.value)} disabled={busyId === e.id} aria-label={`Status for enquiry from ${e.name}`}>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{LABELS[s]}</option>
                    ))}
                  </select>
                </label>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => remove(e)} disabled={busyId === e.id} style={{ color: "var(--red)", borderColor: "#e8c4c0" }}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
