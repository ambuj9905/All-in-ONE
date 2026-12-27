"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Trash2, ShoppingCart, Phone, Mail, MapPin, MessageCircle, Truck, FileText, ExternalLink, Save, CheckCircle2, PackageCheck } from "lucide-react";
import type { Order } from "@/lib/types";
import { SITE, formatDate, formatINR } from "@/lib/settings";
import { COURIERS, autoTrackingUrl, courierLabel, trackingUrlFor } from "@/lib/courier";

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

const PAYMENT_LABELS: Record<string, string> = {
  razorpay: "Razorpay (UPI / Card / Net Banking)",
  bank_transfer: "Bank transfer (NEFT / RTGS)",
  upi: "UPI payment",
  cod: "Cash on delivery",
  invoice: "Credit terms",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
  unpaid: "To be confirmed",
};

export default function AdminOrdersClient({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const filtered = orders.filter((o) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || o.order_number.toLowerCase().includes(q) || o.customer_name.toLowerCase().includes(q) || o.email.toLowerCase().includes(q) || o.phone.includes(q);
    const matchS = !statusFilter || o.status === statusFilter;
    return matchQ && matchS;
  });

  async function updateStatus(order: Order, status: string) {
    setBusyId(order.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not update the order.");
      setNotice(`Order ${order.order_number} marked ${status}. The customer sees this status on their order page.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the order.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(order: Order) {
    if (!window.confirm(`Delete order ${order.order_number}? This cannot be undone.`)) return;
    setBusyId(order.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not delete the order.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the order.");
    } finally {
      setBusyId(null);
    }
  }

  const counts = STATUSES.map((s) => ({ status: s, count: orders.filter((o) => o.status === s).length }));

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Orders</h1>
          <p>Review wholesale orders, update their status and contact customers.</p>
        </div>
      </div>

      {error && <p className="form-error" style={{ marginBottom: 16 }}>{error}</p>}
      {notice && <p className="form-success" style={{ marginBottom: 16 }}>{notice}</p>}

      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by order number, customer, email or phone…" aria-label="Search orders" />
          </div>
          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses ({orders.length})</option>
            {counts.map((c) => (
              <option key={c.status} value={c.status}>
                {c.status.charAt(0).toUpperCase() + c.status.slice(1)} ({c.count})
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-card admin-empty">
          <span className="empty-icon"><ShoppingCart size={26} /></span>
          <h3>{orders.length === 0 ? "No orders yet" : "No orders match your filters"}</h3>
          <p>{orders.length === 0 ? "When customers place orders on the store, they will appear here for you to manage." : "Try a different search term or status filter."}</p>
        </div>
      ) : (
        <div className="admin-order-list">
          {filtered.map((o) => {
            const rawDigits = o.phone.replace(/\D/g, "");
            const digits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
            const waLines = (o.items || []).map((it) => `- ${it.quantity} x ${it.product_name} = ${formatINR(it.price * it.quantity)}`);
            const waText = [
              `Hello ${o.customer_name}, this is ALL IN ONE.`,
              `Order: ${o.order_number}`,
              `Status: ${o.status}`,
              ...waLines,
              `Total: ${formatINR(o.total)}`,
              `Payment: ${PAYMENT_LABELS[o.payment_method] || o.payment_method} (${PAYMENT_STATUS_LABELS[o.payment_status] || o.payment_status})`,
              o.tracking_number ? `Tracking: ${courierLabel(o.courier_name)} - ${o.tracking_number}` : "",
              o.tracking_number ? `Track: ${trackingUrlFor(o.courier_name, o.tracking_number, o.tracking_url)}` : "",
              "",
              "Thank you for ordering from ALL IN ONE Wholesale Co.",
            ].filter((l) => l !== "").join("\n");
            return (
              <div className="admin-order-card" key={o.id}>
                <div className="admin-order-head">
                  <div>
                    <strong>{o.order_number}</strong>
                    <span>{formatDate(o.created_at)} · {o.items?.length ?? 0} product(s) · {(o.items || []).reduce((s, i) => s + i.quantity, 0)} pcs</span>
                  </div>
                  <div className="admin-order-head-right">
                    <span className={`status-pill status-${o.status}`}>{o.status}</span>
                    <strong className="admin-order-total">{formatINR(o.total)}</strong>
                  </div>
                </div>

                <div className="admin-order-grid">
                  <div>
                    <h4>Customer</h4>
                    <p><strong>{o.customer_name}</strong>{o.company ? ` · ${o.company}` : ""}</p>
                    <p><a href={`mailto:${o.email}`}><Mail size={13} /> {o.email}</a></p>
                    <p><a href={`tel:${o.phone}`}><Phone size={13} /> {o.phone}</a></p>
                    {digits.length >= 10 && (
                      <a href={`https://wa.me/${digits}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer" className="admin-wa-link">
                        <MessageCircle size={14} /> Send order details on WhatsApp
                      </a>
                    )}
                  </div>
                  <div>
                    <h4>Delivery address</h4>
                    <p><MapPin size={13} /> {o.address}</p>
                    <p style={{ paddingLeft: 20 }}>{o.city}, {o.state} — {o.pincode}</p>
                    <p style={{ marginTop: 8 }}><strong>Payment:</strong> {PAYMENT_LABELS[o.payment_method] || o.payment_method}</p>
                    <p>
                      <strong>Payment status:</strong>{" "}
                      <span
                        style={{
                          fontWeight: 800,
                          color:
                            o.payment_status === "paid"
                              ? "var(--green)"
                              : o.payment_status === "failed"
                                ? "var(--red)"
                                : o.payment_status === "pending"
                                  ? "var(--orange-dark)"
                                  : "inherit",
                        }}
                      >
                        {PAYMENT_STATUS_LABELS[o.payment_status] || o.payment_status}
                      </span>
                      {o.razorpay_payment_id ? ` · ${o.razorpay_payment_id}` : ""}
                    </p>
                    {o.notes && <p><strong>Note:</strong> {o.notes}</p>}
                  </div>
                  <div>
                    <h4>Items</h4>
                    <div className="admin-order-items">
                      {(o.items || []).map((it) => (
                        <div key={it.id}>
                          <span>{it.quantity} × {it.product_name}</span>
                          <strong>{formatINR(it.price * it.quantity)}</strong>
                        </div>
                      ))}
                      <div className="admin-order-sum">
                        <span>Subtotal</span><strong>{formatINR(o.subtotal)}</strong>
                      </div>
                      <div className="admin-order-sum">
                        <span>Shipping</span><strong>{o.shipping === 0 ? "Free" : formatINR(o.shipping)}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="admin-tracking">
                  <div className="admin-tracking-head">
                    <h4><Truck size={14} /> Courier tracking</h4>
                    {o.tracking_number && (
                      <a
                        href={trackingUrlFor(o.courier_name, o.tracking_number, o.tracking_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="link-arrow"
                      >
                        Track parcel <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                  <TrackingEditor order={o} />
                </div>

                <div className="admin-order-foot">
                  {o.status === "pending" && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => updateStatus(o, "confirmed")}
                      disabled={busyId === o.id}
                    >
                      <CheckCircle2 size={14} /> {busyId === o.id ? "Confirming…" : "Confirm order"}
                    </button>
                  )}
                  {o.status === "shipped" && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => updateStatus(o, "delivered")}
                      disabled={busyId === o.id}
                    >
                      <PackageCheck size={14} /> {busyId === o.id ? "Saving…" : "Mark delivered"}
                    </button>
                  )}
                  <label className="admin-status-select">
                    <span>Order status</span>
                    <select className="select" value={o.status} onChange={(e) => updateStatus(o, e.target.value)} disabled={busyId === o.id} aria-label={`Status for ${o.order_number}`}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </label>
                  <a href={`/invoice/${o.order_number}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                    <FileText size={14} /> GST invoice
                  </a>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => remove(o)} disabled={busyId === o.id} style={{ color: "var(--red)", borderColor: "#e8c4c0" }}>
                    <Trash2 size={14} /> Delete order
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <p className="form-note" style={{ marginTop: 14 }}>
        Need help with a customer? Call the ALL IN ONE desk at <Link href="/contact">{SITE.phone}</Link>.
      </p>
    </>
  );
}

/** Courier + tracking number form inside each admin order card. Saving marks the order shipped and emails the customer. */
function TrackingEditor({ order }: { order: Order }) {
  const router = useRouter();
  const storedAuto = autoTrackingUrl(order.courier_name, order.tracking_number);
  const [courier, setCourier] = useState(order.courier_name || "delhivery");
  const [awb, setAwb] = useState(order.tracking_number || "");
  const [customUrl, setCustomUrl] = useState(order.tracking_url && order.tracking_url !== storedAuto ? order.tracking_url : "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const preview = awb.trim() ? customUrl.trim() || autoTrackingUrl(courier, awb) : "";

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    setErr("");
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courier_name: courier, tracking_number: awb.trim(), tracking_url: customUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not save tracking details.");
      setMsg(awb.trim() ? "Tracking saved. Order marked shipped and the customer was emailed the tracking details." : "Tracking details cleared.");
      router.refresh();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not save tracking details.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-tracking-form" onSubmit={save}>
      <label className="field">
        <span>Courier</span>
        <select className="select" value={courier} onChange={(e) => setCourier(e.target.value)} aria-label={`Courier for ${order.order_number}`}>
          {COURIERS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Tracking / AWB number</span>
        <input
          value={awb}
          onChange={(e) => setAwb(e.target.value)}
          placeholder="e.g. 1234567890123"
          aria-label={`Tracking number for ${order.order_number}`}
        />
      </label>
      <label className="field">
        <span>Tracking link (optional)</span>
        <input
          value={customUrl}
          onChange={(e) => setCustomUrl(e.target.value)}
          placeholder={awb.trim() ? autoTrackingUrl(courier, awb) : "Auto link is built from courier + AWB"}
          aria-label={`Tracking link for ${order.order_number}`}
        />
      </label>
      <div className="admin-tracking-actions">
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !awb.trim()}>
          <Save size={14} /> {busy ? "Saving…" : order.tracking_number ? "Update tracking" : "Save tracking & mark shipped"}
        </button>
        {order.tracking_number && preview && (
          <span className="form-note">
            Saved: {courierLabel(order.courier_name)} · {order.tracking_number}
          </span>
        )}
      </div>
      {preview && (
        <p className="form-note" style={{ gridColumn: "1 / -1" }}>
          Customer link: <a href={preview} target="_blank" rel="noreferrer">{preview}</a>
        </p>
      )}
      {msg && <p className="form-success" style={{ gridColumn: "1 / -1" }}>{msg}</p>}
      {err && <p className="form-error" style={{ gridColumn: "1 / -1" }}>{err}</p>}
    </form>
  );
}
