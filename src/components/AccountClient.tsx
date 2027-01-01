"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard, ShoppingBag, UserRound, ShieldCheck, LogOut, Heart, ArrowRight, Mail, Phone, MapPin,
  Truck, FileText, Bell, IndianRupee, RotateCcw, Star, Camera, CheckCircle2,
} from "lucide-react";
import type { Notification, Order, RefundRequest, Review, User } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/settings";
import { courierLabel, trackingUrlFor } from "@/lib/courier";
import { useStore } from "./StoreProvider";

type Tab = "overview" | "orders" | "transactions" | "requests" | "notifications" | "reviews" | "profile" | "security";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "overview" },
  { id: "orders", label: "orders" },
  { id: "transactions", label: "transactions" },
  { id: "requests", label: "requests" },
  { id: "notifications", label: "notifications" },
  { id: "reviews", label: "reviews" },
  { id: "profile", label: "profile" },
  { id: "security", label: "security" },
];

const PAY_METHODS: Record<string, string> = {
  razorpay: "Online (Razorpay)",
  upi: "UPI",
  bank_transfer: "Bank transfer",
  cod: "Cash on delivery",
  invoice: "Credit terms",
};

const REQUEST_STATUS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  refunded: "Refunded",
};

export default function AccountClient({
  user,
  orders,
  notifications,
  refunds,
  reviews,
  initialTab,
}: {
  user: User;
  orders: Order[];
  notifications: Notification[];
  refunds: RefundRequest[];
  reviews: (Review & { product_name?: string; product_slug?: string })[];
  initialTab?: string;
}) {
  const router = useRouter();
  const { wishlistCount, toast } = useStore();
  const [tab, setTab] = useState<Tab>(() => (TABS.some((t) => t.id === initialTab) ? (initialTab as Tab) : "overview"));
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone });
  const [pBusy, setPBusy] = useState(false);
  const [pMsg, setPMsg] = useState("");
  const [pErr, setPErr] = useState("");
  const [avatarBusy, setAvatarBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [requestFor, setRequestFor] = useState<Order | null>(null);
  const [reqKind, setReqKind] = useState("cancellation");
  const [reqReason, setReqReason] = useState("");
  const [reqDetails, setReqDetails] = useState("");
  const [reqBusy, setReqBusy] = useState(false);
  const [reqMsg, setReqMsg] = useState("");
  const [reqErr, setReqErr] = useState("");
  const [unread, setUnread] = useState(notifications.filter((n) => !n.read_at).length);

  const spent = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const activeOrders = orders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length;
  const paidOrders = orders.filter((o) => o.payment_status === "paid");
  const initial = user.name.trim().charAt(0).toUpperCase() || "A";
  const pendingRequestOrders = new Set(refunds.filter((r) => r.status === "pending").map((r) => r.order_id));

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setPBusy(true);
    setPMsg("");
    setPErr("");
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not update your profile.");
      setPMsg("Profile updated successfully.");
      toast("Profile updated.");
      router.refresh();
    } catch (err) {
      setPErr(err instanceof Error ? err.message : "Could not update your profile.");
    } finally {
      setPBusy(false);
    }
  }

  async function uploadAvatar(file: File) {
    setAvatarBusy(true);
    setPErr("");
    setPMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/auth/avatar", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not upload the photo.");
      toast("Profile photo updated.");
      router.refresh();
    } catch (err) {
      setPErr(err instanceof Error ? err.message : "Could not upload the photo.");
    } finally {
      setAvatarBusy(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");
    if (pw.newPassword !== pw.confirm) {
      setPwErr("The two new passwords do not match.");
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: pw.currentPassword, newPassword: pw.newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not change your password.");
      setPwMsg("Password changed successfully.");
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      toast("Password changed.");
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : "Could not change your password.");
    } finally {
      setPwBusy(false);
    }
  }

  async function markRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    setUnread(0);
    router.refresh();
  }

  async function submitRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!requestFor) return;
    setReqBusy(true);
    setReqErr("");
    setReqMsg("");
    try {
      const res = await fetch("/api/refunds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: requestFor.id, kind: reqKind, reason: reqReason, details: reqDetails }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not send your request.");
      setReqMsg(data.message || "Request sent.");
      toast("Request sent to our team.");
      setRequestFor(null);
      setReqReason("");
      setReqDetails("");
      router.refresh();
    } catch (err) {
      setReqErr(err instanceof Error ? err.message : "Could not send your request.");
    } finally {
      setReqBusy(false);
    }
  }

  function OrderCard({ order }: { order: Order }) {
    const canRequest = order.status !== "cancelled" && !pendingRequestOrders.has(order.id);
    return (
      <div className="order-card">
        <div className="order-head">
          <div>
            <strong>{order.order_number}</strong>
            <span className="date">{formatDate(order.created_at)}</span>
          </div>
          <span className={`status-pill status-${order.status}`}>{order.status}</span>
        </div>
        {order.tracking_number && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", padding: "0 0 12px", fontSize: 12.5, color: "var(--brown-2)" }}>
            <Truck size={14} />
            <span>
              {order.courier_name ? courierLabel(order.courier_name) : "Courier"} · AWB <strong>{order.tracking_number}</strong>
            </span>
            <a href={trackingUrlFor(order.courier_name, order.tracking_number, order.tracking_url)} target="_blank" rel="noreferrer" style={{ color: "var(--orange-dark)", fontWeight: 700 }}>
              Track parcel
            </a>
          </div>
        )}
        <div className="order-body">
          <div className="order-thumbs">
            {(order.items || []).slice(0, 4).map((item) => (
              <span className="thumb" key={item.id}>
                {item.image && <Image src={item.image} alt={item.product_name} fill sizes="46px" style={{ objectFit: "cover" }} />}
              </span>
            ))}
            {(order.items || []).length > 4 && <span className="more">+{(order.items || []).length - 4} more</span>}
            <span className="more">{(order.items || []).reduce((s, i) => s + i.quantity, 0)} pcs</span>
          </div>
          <div className="order-total">
            <strong>{formatINR(order.total)}</strong>
            <span>Incl. {order.shipping === 0 ? "free shipping" : `${formatINR(order.shipping)} shipping`}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="account-layout">
      <aside className="account-side">
        <div className="account-user">
          {user.avatar ? (
            <span className="account-avatar" style={{ overflow: "hidden", position: "relative" }}>
              <Image src={user.avatar} alt={user.name} fill sizes="44px" style={{ objectFit: "cover" }} />
            </span>
          ) : (
            <span className="account-avatar">{initial}</span>
          )}
          <div>
            <strong>{user.name}</strong>
            <span>{user.email || user.phone || "Wholesale customer"}</span>
          </div>
        </div>
        <nav className="account-nav" aria-label="Account menu">
          <button type="button" className={tab === "overview" ? "is-active" : ""} onClick={() => setTab("overview")}>
            <LayoutDashboard size={17} /> Overview
          </button>
          <button type="button" className={tab === "orders" ? "is-active" : ""} onClick={() => setTab("orders")}>
            <ShoppingBag size={17} /> My Orders ({orders.length})
          </button>
          <button type="button" className={tab === "transactions" ? "is-active" : ""} onClick={() => setTab("transactions")}>
            <IndianRupee size={17} /> Transactions ({orders.length})
          </button>
          <button type="button" className={tab === "requests" ? "is-active" : ""} onClick={() => setTab("requests")}>
            <RotateCcw size={17} /> Cancel / Refund ({refunds.length})
          </button>
          <button type="button" className={tab === "notifications" ? "is-active" : ""} onClick={() => setTab("notifications")}>
            <Bell size={17} /> Notifications{unread > 0 ? ` (${unread})` : ""}
          </button>
          <button type="button" className={tab === "reviews" ? "is-active" : ""} onClick={() => setTab("reviews")}>
            <Star size={17} /> My Reviews ({reviews.length})
          </button>
          <button type="button" className={tab === "profile" ? "is-active" : ""} onClick={() => setTab("profile")}>
            <UserRound size={17} /> Edit Profile
          </button>
          <button type="button" className={tab === "security" ? "is-active" : ""} onClick={() => setTab("security")}>
            <ShieldCheck size={17} /> Password &amp; Security
          </button>
          <Link href="/wishlist">
            <Heart size={17} /> My Wishlist ({wishlistCount})
          </Link>
          <button type="button" className="logout-btn" onClick={logout} disabled={loggingOut}>
            <LogOut size={17} /> {loggingOut ? "Signing out…" : "Sign out"}
          </button>
        </nav>
      </aside>

      <div className="account-main">
        {tab === "overview" && (
          <>
            <div className="account-card">
              <h2>Hello, {user.name.split(" ")[0]} 👋</h2>
              <p className="muted">Here is a quick look at your wholesale account with ALL IN ONE.</p>
              <div className="account-stats">
                <div className="account-stat"><strong>{orders.length}</strong><span>Total orders</span></div>
                <div className="account-stat"><strong>{formatINR(spent)}</strong><span>Total order value</span></div>
                <div className="account-stat"><strong>{activeOrders}</strong><span>Active orders</span></div>
                <div className="account-stat"><strong>{wishlistCount}</strong><span>Wishlist items</span></div>
              </div>
            </div>
            <div className="account-card">
              <h2>Recent orders</h2>
              <p className="muted">Your latest wholesale purchases and their current status.</p>
              {orders.length === 0 ? (
                <div className="empty-state" style={{ padding: "36px 18px" }}>
                  <span className="empty-icon"><ShoppingBag size={26} /></span>
                  <h3>No orders yet</h3>
                  <p>When you place your first wholesale order, it will appear here.</p>
                  <Link href="/catalogue" className="btn btn-primary">Start shopping <ArrowRight size={16} /></Link>
                </div>
              ) : (
                orders.slice(0, 3).map((o) => <OrderCard key={o.id} order={o} />)
              )}
              {orders.length > 3 && (
                <button type="button" className="link-arrow" onClick={() => setTab("orders")} style={{ marginTop: 8 }}>
                  View all {orders.length} orders <ArrowRight size={15} />
                </button>
              )}
            </div>
          </>
        )}

        {tab === "orders" && (
          <div className="account-card">
            <h2>My orders</h2>
            <p className="muted">Track every wholesale order. You can ask for a cancellation or refund from any active order.</p>
            {orders.length === 0 ? (
              <div className="empty-state" style={{ padding: "36px 18px" }}>
                <span className="empty-icon"><ShoppingBag size={26} /></span>
                <h3>No orders yet</h3>
                <p>Browse the catalogue and place your first order — it only takes a few minutes.</p>
                <Link href="/catalogue" className="btn btn-primary">Explore Catalogue</Link>
              </div>
            ) : (
              orders.map((o) => (
                <div key={o.id} style={{ marginBottom: 18 }}>
                  <OrderCard order={o} />
                  <div style={{ padding: "4px 6px 0", fontSize: 12.5, color: "var(--muted)", lineHeight: 1.7 }}>
                    {(o.items || []).map((it) => (
                      <div key={it.id}>{it.quantity} × {it.product_name} — {formatINR(it.price * it.quantity)}</div>
                    ))}
                    <div style={{ marginTop: 4 }}>
                      Ship to: {o.customer_name}, {o.address}, {o.city}, {o.state} {o.pincode}
                    </div>
                    <div style={{ marginTop: 8, display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
                      <Link href={`/order-confirmation/${o.order_number}`} style={{ color: "var(--orange-dark)", fontWeight: 700 }}>View order</Link>
                      <Link href={`/invoice/${o.order_number}`} style={{ color: "var(--orange-dark)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <FileText size={13} /> GST invoice
                      </Link>
                      {o.status !== "cancelled" && !pendingRequestOrders.has(o.id) && (
                        <button
                          type="button"
                          onClick={() => {
                            setRequestFor(o);
                            setReqKind(["shipped", "delivered"].includes(o.status) ? "refund" : "cancellation");
                            setReqReason("");
                            setReqDetails("");
                            setReqErr("");
                            setReqMsg("");
                          }}
                          style={{ color: "var(--orange-dark)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 5 }}
                        >
                          <RotateCcw size={13} /> Cancel / Refund
                        </button>
                      )}
                      {pendingRequestOrders.has(o.id) && (
                        <span style={{ color: "var(--muted)" }}>Request pending — we will contact you</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}

            {requestFor && (
              <div className="account-card" style={{ marginTop: 18, border: "1.5px solid var(--orange)" }}>
                <h3>Request for order {requestFor.order_number}</h3>
                <form className="auth-form" onSubmit={submitRequest} style={{ maxWidth: 560 }}>
                  <label className="field">
                    <span>What do you need?</span>
                    <select className="select" value={reqKind} onChange={(e) => setReqKind(e.target.value)}>
                      <option value="cancellation" disabled={["shipped", "delivered"].includes(requestFor.status)}>Cancel this order</option>
                      <option value="refund">Refund / return request</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Reason</span>
                    <select className="select" required value={reqReason} onChange={(e) => setReqReason(e.target.value)}>
                      <option value="">Choose a reason</option>
                      <option>Ordered by mistake</option>
                      <option>Found a better price</option>
                      <option>Delivery is taking too long</option>
                      <option>Product damaged or wrong</option>
                      <option>Product not as described</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>More details (optional)</span>
                    <textarea rows={3} value={reqDetails} onChange={(e) => setReqDetails(e.target.value)} placeholder="Tell us a little more…" />
                  </label>
                  {reqErr && <p className="form-error">{reqErr}</p>}
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button className="btn btn-primary" type="submit" disabled={reqBusy}>
                      {reqBusy ? "Sending…" : "Send request"}
                    </button>
                    <button className="btn btn-outline" type="button" onClick={() => setRequestFor(null)}>Close</button>
                  </div>
                </form>
              </div>
            )}
            {reqMsg && <p className="form-success" style={{ marginTop: 12 }}>{reqMsg}</p>}
          </div>
        )}

        {tab === "transactions" && (
          <div className="account-card">
            <h2>Transaction history</h2>
            <p className="muted">Every order with its payment method and payment status. Total paid online: {formatINR(paidOrders.reduce((s, o) => s + o.total, 0))}.</p>
            {orders.length === 0 ? (
              <p className="muted">No transactions yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Order</th><th>Date</th><th>Method</th><th>Payment</th><th>Amount</th></tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td><Link href={`/order-confirmation/${o.order_number}`} className="table-strong">{o.order_number}</Link></td>
                        <td>{formatDate(o.created_at)}</td>
                        <td>{PAY_METHODS[o.payment_method] || o.payment_method}</td>
                        <td>
                          <span className={`status-pill status-${o.payment_status === "paid" ? "delivered" : o.payment_status === "failed" ? "cancelled" : "pending"}`}>
                            {o.payment_status === "unpaid" ? "to be confirmed" : o.payment_status}
                          </span>
                        </td>
                        <td className="table-strong">{formatINR(o.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "requests" && (
          <div className="account-card">
            <h2>Cancellation &amp; refund requests</h2>
            <p className="muted">Track the requests you sent to our team. You can create a new request from the Orders tab.</p>
            {refunds.length === 0 ? (
              <div className="empty-state" style={{ padding: "30px 18px" }}>
                <span className="empty-icon"><RotateCcw size={24} /></span>
                <h3>No requests yet</h3>
                <p>Need to cancel an order or ask for a refund? Open the Orders tab and choose Cancel / Refund.</p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Order</th><th>Type</th><th>Reason</th><th>Status</th><th>Our note</th></tr>
                  </thead>
                  <tbody>
                    {refunds.map((r) => (
                      <tr key={r.id}>
                        <td className="table-strong">{r.order_number}</td>
                        <td>{r.kind === "refund" ? "Refund / return" : "Cancellation"}</td>
                        <td>{r.reason}{r.details ? ` — ${r.details}` : ""}</td>
                        <td><span className={`status-pill status-${r.status === "pending" ? "pending" : r.status === "rejected" ? "cancelled" : "delivered"}`}>{REQUEST_STATUS[r.status] || r.status}</span></td>
                        <td>{r.admin_note || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "notifications" && (
          <div className="account-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div>
                <h2>Notifications</h2>
                <p className="muted">Order updates, requests and messages from ALL IN ONE.</p>
              </div>
              {unread > 0 && (
                <button type="button" className="btn btn-outline btn-sm" onClick={markRead}>
                  <CheckCircle2 size={14} /> Mark all as read ({unread})
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <div className="empty-state" style={{ padding: "30px 18px" }}>
                <span className="empty-icon"><Bell size={24} /></span>
                <h3>No notifications yet</h3>
                <p>Order updates and messages from our team will show up here.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                {notifications.map((n) => (
                  <div key={n.id} style={{ padding: "14px 16px", borderRadius: 12, border: "1px solid var(--line)", background: n.read_at ? "transparent" : "var(--orange-wash)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                      <strong>{n.title}</strong>
                      <span style={{ fontSize: 12, color: "var(--muted)" }}>{formatDate(n.created_at)}</span>
                    </div>
                    {n.body && <p style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 4 }}>{n.body}</p>}
                    {n.link && (
                      <Link href={n.link} style={{ color: "var(--orange-dark)", fontWeight: 700, fontSize: 13, display: "inline-flex", alignItems: "center", gap: 4, marginTop: 6 }}>
                        Open <ArrowRight size={13} />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "reviews" && (
          <div className="account-card">
            <h2>My reviews</h2>
            <p className="muted">Reviews you wrote for products. Reviews appear on the product page after our team approves them.</p>
            {reviews.length === 0 ? (
              <div className="empty-state" style={{ padding: "30px 18px" }}>
                <span className="empty-icon"><Star size={24} /></span>
                <h3>No reviews yet</h3>
                <p>Open any product page and share your experience to help other shop owners.</p>
                <Link href="/catalogue" className="btn btn-primary">Browse products</Link>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
                {reviews.map((r) => (
                  <div key={r.id} style={{ padding: "14px 16px", borderRadius: 12, border: "1px solid var(--line)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                      <strong>
                        {r.product_slug ? <Link href={`/product/${r.product_slug}`} style={{ color: "var(--orange-dark)" }}>{r.product_name}</Link> : r.product_name}
                      </strong>
                      <span className={`status-pill status-${r.status === "approved" ? "delivered" : r.status === "rejected" ? "cancelled" : "pending"}`}>{r.status}</span>
                    </div>
                    <div style={{ color: "var(--orange)", marginTop: 4 }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
                    {r.title && <strong style={{ display: "block", marginTop: 4 }}>{r.title}</strong>}
                    <p style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 4 }}>{r.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "profile" && (
          <div className="account-card">
            <h2>Edit profile</h2>
            <p className="muted">Keep your photo and contact details up to date so orders and invoices reach you quickly.</p>
            <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "8px 0 20px", flexWrap: "wrap" }}>
              {user.avatar ? (
                <span className="account-avatar" style={{ width: 74, height: 74, fontSize: 28, overflow: "hidden", position: "relative" }}>
                  <Image src={user.avatar} alt={user.name} fill sizes="74px" style={{ objectFit: "cover" }} />
                </span>
              ) : (
                <span className="account-avatar" style={{ width: 74, height: 74, fontSize: 28 }}>{initial}</span>
              )}
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadAvatar(f);
                    e.target.value = "";
                  }}
                />
                <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()} disabled={avatarBusy}>
                  <Camera size={15} /> {avatarBusy ? "Uploading…" : "Change profile photo"}
                </button>
                <p className="form-note" style={{ marginTop: 6 }}>JPG, PNG or WEBP, up to 2 MB.</p>
              </div>
            </div>
            <form className="form-grid" onSubmit={saveProfile}>
              <label className="field">
                <span>Full name</span>
                <input required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </label>
              <label className="field">
                <span>Mobile number</span>
                <input required value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} inputMode="tel" />
              </label>
              <label className="field">
                <span>Email address (used to sign in)</span>
                <input value={user.email} disabled readOnly style={{ background: "var(--cream-3)", color: "var(--muted)" }} />
              </label>
              <label className="field">
                <span>Account type</span>
                <input value={user.role === "admin" ? "Administrator" : "Wholesale customer"} disabled readOnly style={{ background: "var(--cream-3)", color: "var(--muted)" }} />
              </label>
              {pErr && <p className="form-error field-full">{pErr}</p>}
              {pMsg && <p className="form-success field-full">{pMsg}</p>}
              <div className="field-full" style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                <button className="btn btn-primary" type="submit" disabled={pBusy}>{pBusy ? "Saving…" : "Save changes"}</button>
                <span className="form-note">Member since {formatDate(user.created_at)}</span>
              </div>
            </form>
          </div>
        )}

        {tab === "security" && (
          <div className="account-card">
            <h2>Password &amp; security</h2>
            <p className="muted">Change the password you use to sign in to your ALL IN ONE account.</p>
            {user.provider === "google" ? (
              <p className="form-success">You signed in with Google. Manage your password in your Google account.</p>
            ) : (
              <form className="auth-form" onSubmit={changePassword} style={{ maxWidth: 480 }}>
                <label className="field">
                  <span>Current password</span>
                  <input required type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" />
                </label>
                <label className="field">
                  <span>New password</span>
                  <input required type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} placeholder="Min. 8 characters with a letter and number" autoComplete="new-password" />
                </label>
                <label className="field">
                  <span>Confirm new password</span>
                  <input required type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" />
                </label>
                {pwErr && <p className="form-error">{pwErr}</p>}
                {pwMsg && <p className="form-success">{pwMsg}</p>}
                <button className="btn btn-primary" type="submit" disabled={pwBusy} style={{ alignSelf: "flex-start" }}>
                  {pwBusy ? "Updating…" : "Change password"}
                </button>
              </form>
            )}
            <div style={{ marginTop: 26, paddingTop: 20, borderTop: "1px solid var(--line)", display: "flex", gap: 18, flexWrap: "wrap", fontSize: 13, color: "var(--muted)" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                <Mail size={15} /> {user.email ? `${user.email} ${user.email_verified ? "· verified" : "· not verified"}` : "No email added"}
              </span>
              {user.phone && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                  <Phone size={15} /> {user.phone}
                </span>
              )}
              <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                <MapPin size={15} /> {user.provider === "google" ? "Google sign-in" : "Email & mobile sign-in"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
