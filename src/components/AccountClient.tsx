"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, ShoppingBag, UserRound, ShieldCheck, LogOut, Heart, ArrowRight, Mail, Phone, MapPin, Truck, FileText } from "lucide-react";
import type { Order, User } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/settings";
import { courierLabel, trackingUrlFor } from "@/lib/courier";
import { useStore } from "./StoreProvider";

type Tab = "overview" | "orders" | "profile" | "security";

export default function AccountClient({ user, orders }: { user: User; orders: Order[] }) {
  const router = useRouter();
  const { wishlistCount, toast } = useStore();
  const [tab, setTab] = useState<Tab>("overview");
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone });
  const [pBusy, setPBusy] = useState(false);
  const [pMsg, setPMsg] = useState("");
  const [pErr, setPErr] = useState("");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const spent = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const activeOrders = orders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length;
  const initial = user.name.trim().charAt(0).toUpperCase() || "A";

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

  function OrderCard({ order }: { order: Order }) {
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
            <span className="more">
              {(order.items || []).reduce((s, i) => s + i.quantity, 0)} pcs
            </span>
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
          <span className="account-avatar">{initial}</span>
          <div>
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
        </div>
        <nav className="account-nav" aria-label="Account menu">
          <button type="button" className={tab === "overview" ? "is-active" : ""} onClick={() => setTab("overview")}>
            <LayoutDashboard size={17} /> Overview
          </button>
          <button type="button" className={tab === "orders" ? "is-active" : ""} onClick={() => setTab("orders")}>
            <ShoppingBag size={17} /> My Orders ({orders.length})
          </button>
          <button type="button" className={tab === "profile" ? "is-active" : ""} onClick={() => setTab("profile")}>
            <UserRound size={17} /> Profile Details
          </button>
          <button type="button" className={tab === "security" ? "is-active" : ""} onClick={() => setTab("security")}>
            <ShieldCheck size={17} /> Login &amp; Security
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
                <div className="account-stat">
                  <strong>{orders.length}</strong>
                  <span>Total orders</span>
                </div>
                <div className="account-stat">
                  <strong>{formatINR(spent)}</strong>
                  <span>Total order value</span>
                </div>
                <div className="account-stat">
                  <strong>{activeOrders}</strong>
                  <span>Active orders</span>
                </div>
              </div>
            </div>
            <div className="account-card">
              <h2>Recent orders</h2>
              <p className="muted">Your latest wholesale purchases and their current status.</p>
              {orders.length === 0 ? (
                <div className="empty-state" style={{ padding: "36px 18px" }}>
                  <span className="empty-icon">
                    <ShoppingBag size={26} />
                  </span>
                  <h3>No orders yet</h3>
                  <p>When you place your first wholesale order, it will appear here.</p>
                  <Link href="/catalogue" className="btn btn-primary">
                    Start shopping <ArrowRight size={16} />
                  </Link>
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
            <p className="muted">Track every wholesale order you have placed with ALL IN ONE.</p>
            {orders.length === 0 ? (
              <div className="empty-state" style={{ padding: "36px 18px" }}>
                <span className="empty-icon">
                  <ShoppingBag size={26} />
                </span>
                <h3>No orders yet</h3>
                <p>Browse the catalogue and place your first order — it only takes a few minutes.</p>
                <Link href="/catalogue" className="btn btn-primary">
                  Explore Catalogue
                </Link>
              </div>
            ) : (
              orders.map((o) => (
                <div key={o.id} style={{ marginBottom: 18 }}>
                  <OrderCard order={o} />
                  <div style={{ padding: "4px 6px 0", fontSize: 12.5, color: "var(--muted)", lineHeight: 1.7 }}>
                    {(o.items || []).map((it) => (
                      <div key={it.id}>
                        {it.quantity} × {it.product_name} — {formatINR(it.price * it.quantity)}
                      </div>
                    ))}
                    <div style={{ marginTop: 4 }}>
                      Ship to: {o.customer_name}, {o.address}, {o.city}, {o.state} {o.pincode}
                    </div>
                    <div style={{ marginTop: 8, display: "flex", gap: 16, flexWrap: "wrap" }}>
                      <Link href={`/order-confirmation/${o.order_number}`} style={{ color: "var(--orange-dark)", fontWeight: 700 }}>
                        View order
                      </Link>
                      <Link href={`/invoice/${o.order_number}`} style={{ color: "var(--orange-dark)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <FileText size={13} /> GST invoice
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "profile" && (
          <div className="account-card">
            <h2>Profile details</h2>
            <p className="muted">Keep your contact details up to date so orders and invoices reach you quickly.</p>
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
                <button className="btn btn-primary" type="submit" disabled={pBusy}>
                  {pBusy ? "Saving…" : "Save changes"}
                </button>
                <span className="form-note">Member since {formatDate(user.created_at)}</span>
              </div>
            </form>
          </div>
        )}

        {tab === "security" && (
          <div className="account-card">
            <h2>Login &amp; security</h2>
            <p className="muted">Change the password you use to sign in to your ALL IN ONE account.</p>
            {user.provider === "google" ? (
              <p className="form-success">You signed in with Google. Manage your password in your Google account.</p>
            ) : (
              <form className="auth-form" onSubmit={changePassword} style={{ maxWidth: 480 }}>
                <label className="field">
                  <span>Current password</span>
                  <input
                    required
                    type="password"
                    value={pw.currentPassword}
                    onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
                    autoComplete="current-password"
                  />
                </label>
                <label className="field">
                  <span>New password</span>
                  <input
                    required
                    type="password"
                    value={pw.newPassword}
                    onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
                    placeholder="Min. 8 characters with a letter and number"
                    autoComplete="new-password"
                  />
                </label>
                <label className="field">
                  <span>Confirm new password</span>
                  <input
                    required
                    type="password"
                    value={pw.confirm}
                    onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                    autoComplete="new-password"
                  />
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
                <Mail size={15} /> {user.email}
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
