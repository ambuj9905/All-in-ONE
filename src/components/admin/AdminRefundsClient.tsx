"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import type { RefundRequest } from "@/lib/types";
import { formatDate } from "@/lib/settings";

const STATUSES = ["pending", "approved", "rejected", "refunded"];

export default function AdminRefundsClient({ requests }: { requests: RefundRequest[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");

  async function update(r: RefundRequest, status: string) {
    setBusy(r.id);
    setErr("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/refunds/${r.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, admin_note: notes[r.id] ?? r.admin_note }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not update the request.");
      setNotice(`Request for ${r.order_number} marked ${status}. The customer sees this in their dashboard.`);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not update the request.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Cancellations &amp; refunds</h1>
          <p>Review customer requests. Approving a cancellation cancels the order automatically.</p>
        </div>
      </div>
      {err && <p className="form-error" style={{ marginBottom: 14 }}>{err}</p>}
      {notice && <p className="form-success" style={{ marginBottom: 14 }}>{notice}</p>}
      {requests.length === 0 ? (
        <div className="admin-card admin-empty">
          <span className="empty-icon"><RotateCcw size={26} /></span>
          <h3>No requests yet</h3>
          <p>When a customer asks to cancel an order or asks for a refund, it will appear here.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {requests.map((r) => (
            <div key={r.id} className="admin-card" style={{ marginBottom: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <strong>{r.order_number}</strong>
                  <span style={{ display: "block", fontSize: 12.5, color: "var(--muted)" }}>
                    {r.kind === "refund" ? "Refund / return" : "Cancellation"} · {r.name} · {r.email} · {r.phone} · {formatDate(r.created_at)}
                  </span>
                </div>
                <span className={`status-pill status-${r.status === "pending" ? "pending" : r.status === "rejected" ? "cancelled" : "delivered"}`}>{r.status}</span>
              </div>
              <p style={{ marginTop: 10 }}><strong>Reason:</strong> {r.reason}</p>
              {r.details && <p style={{ color: "var(--muted)" }}>{r.details}</p>}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 14 }}>
                <input
                  className="input"
                  style={{ maxWidth: 320 }}
                  placeholder="Note for the customer (optional)"
                  value={notes[r.id] ?? r.admin_note}
                  onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })}
                />
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`btn btn-sm ${r.status === s ? "btn-primary" : "btn-outline"}`}
                    onClick={() => update(r, s)}
                    disabled={busy === r.id}
                  >
                    {s === "pending" ? "Reopen" : s === "refunded" ? "Mark refunded" : s === "approved" ? "Approve" : "Reject"}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
