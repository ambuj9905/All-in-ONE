"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Star, Check, X, Trash2 } from "lucide-react";
import type { Review } from "@/lib/types";
import { formatDate } from "@/lib/settings";

export default function AdminReviewsClient({ reviews }: { reviews: (Review & { product_name?: string; product_slug?: string })[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [filter, setFilter] = useState("");
  const [err, setErr] = useState("");
  const filtered = reviews.filter((r) => !filter || r.status === filter);

  async function act(id: number, action: "approved" | "rejected" | "delete") {
    setBusy(id);
    setErr("");
    try {
      const res = action === "delete"
        ? await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" })
        : await fetch(`/api/admin/reviews/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: action }) });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not update the review.");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not update the review.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Reviews</h1>
          <p>Approve customer reviews before they appear on product pages.</p>
        </div>
        <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">All ({reviews.length})</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      {err && <p className="form-error" style={{ marginBottom: 14 }}>{err}</p>}
      {filtered.length === 0 ? (
        <div className="admin-card admin-empty">
          <span className="empty-icon"><Star size={26} /></span>
          <h3>No reviews here</h3>
          <p>Customer reviews will appear here for approval.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {filtered.map((r) => (
            <div key={r.id} className="admin-card" style={{ marginBottom: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <strong>{r.product_slug ? <Link href={`/product/${r.product_slug}`} target="_blank" className="table-strong">{r.product_name}</Link> : r.product_name}</strong>
                  <span style={{ display: "block", fontSize: 12.5, color: "var(--muted)" }}>
                    {r.name} · {formatDate(r.created_at)}
                  </span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ color: "var(--orange)", letterSpacing: 2 }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                  <span className={`status-pill status-${r.status === "approved" ? "delivered" : r.status === "rejected" ? "cancelled" : "pending"}`} style={{ marginLeft: 10 }}>{r.status}</span>
                </div>
              </div>
              {r.title && <strong style={{ display: "block", marginTop: 8 }}>{r.title}</strong>}
              <p style={{ marginTop: 4, color: "var(--muted)" }}>{r.body}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
                {r.status !== "approved" && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => act(r.id, "approved")} disabled={busy === r.id}>
                    <Check size={14} /> Approve
                  </button>
                )}
                {r.status !== "rejected" && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => act(r.id, "rejected")} disabled={busy === r.id}>
                    <X size={14} /> Reject
                  </button>
                )}
                <button type="button" className="btn btn-outline btn-sm" onClick={() => confirm("Delete this review?") && act(r.id, "delete")} disabled={busy === r.id} style={{ color: "var(--red)" }}>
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
