"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowLeft, LockKeyhole, Truck, ShieldCheck, ShoppingBag } from "lucide-react";
import { useStore } from "./StoreProvider";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT, formatINR } from "@/lib/settings";
import { payWithRazorpay } from "@/lib/razorpay-client";

export default function CheckoutForm({
  defaults,
  razorpayEnabled,
}: {
  defaults: { name: string; email: string; phone: string };
  razorpayEnabled: boolean;
}) {
  const router = useRouter();
  const { cart, cartReady, cartSubtotal, cartCount, clearCart, toast } = useStore();
  const [form, setForm] = useState({
    customer_name: defaults.name,
    email: defaults.email,
    phone: defaults.phone,
    company: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
    payment_method: razorpayEnabled ? "razorpay" : "bank_transfer",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(false);

  if (!cartReady && !placed) {
    return <p style={{ color: "var(--muted)", padding: "40px 0" }}>Loading checkout…</p>;
  }

  if ((cart.length === 0 && !placed) || placed) {
    if (!placed) {
      return (
        <div className="empty-state">
          <span className="empty-icon">
            <ShoppingBag size={28} />
          </span>
          <h3>Your cart is empty</h3>
          <p>Add products to your cart before heading to checkout.</p>
          <Link href="/catalogue" className="btn btn-primary">
            Explore Catalogue
          </Link>
        </div>
      );
    }
    return <p style={{ padding: "40px 0", color: "var(--muted)" }}>Order placed. Redirecting to your confirmation…</p>;
  }

  const shipping = cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const total = cartSubtotal + shipping;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (cart.some((i) => i.quantity < 1)) {
      setError("Enter 1 or more pieces for every item in your cart.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items: cart.map((i) => ({ id: i.id, quantity: i.quantity })) }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "We could not place your order. Please try again.");

      if (!data.requires_payment) {
        setPlaced(true);
        clearCart();
        toast("Order placed successfully!");
        router.push(`/order-confirmation/${data.order_number}`);
        router.refresh();
        return;
      }

      // Order is saved as pending. The cart is cleared so the customer does not
      // create a duplicate order; an unpaid online order can be paid from its
      // confirmation page.
      setPlaced(true);
      clearCart();
      const rzp = data.razorpay;
      const pay = await payWithRazorpay({
        key_id: rzp.key_id,
        order_id: rzp.order_id,
        amount: rzp.amount,
        currency: rzp.currency || "INR",
        order_number: data.order_number,
        name: form.customer_name,
        email: form.email,
        phone: form.phone,
      });
      if (!pay.ok) {
        toast(pay.message || "Payment was not completed.", "error");
        router.push(`/order-confirmation/${data.order_number}?payment=pending`);
        router.refresh();
        return;
      }
      try {
        const verifyRes = await fetch("/api/payments/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(pay.payment),
        });
        const verify = await verifyRes.json();
        if (verifyRes.ok && verify.ok) {
          toast("Payment successful! Order confirmed.");
        } else {
          toast(verify.error || "Payment received. Confirmation is pending — please refresh the order page.", "error");
        }
      } catch {
        // The order is already saved. Show its confirmation page; the webhook or
        // the Pay now button there will settle the payment status.
        toast("Payment received. Confirmation is pending — please refresh the order page.", "error");
      }
      router.push(`/order-confirmation/${data.order_number}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not place your order. Please try again.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="checkout-layout" style={{ paddingTop: 0 }}>
      <form onSubmit={submit} noValidate={false}>
        <div className="checkout-card">
          <div className="checkout-section-title">
            <span className="step-num">1</span>
            <h2>Contact details</h2>
          </div>
          <div className="form-grid">
            <label className="field">
              <span>Full name *</span>
              <input required value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} autoComplete="name" />
            </label>
            <label className="field">
              <span>Mobile number *</span>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                autoComplete="tel"
                inputMode="tel"
                placeholder="+91 91628 19305"
              />
            </label>
            <label className="field">
              <span>Email address (optional)</span>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" placeholder="For invoice and updates" />
            </label>
            <label className="field">
              <span>Business / shop name</span>
              <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Optional" autoComplete="organization" />
            </label>
          </div>
        </div>

        <div className="checkout-card">
          <div className="checkout-section-title">
            <span className="step-num">2</span>
            <h2>Delivery address</h2>
          </div>
          <div className="form-grid">
            <label className="field field-full">
              <span>Address (house, street, area) *</span>
              <textarea
                required
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Shop no., building, street, landmark"
                autoComplete="street-address"
              />
            </label>
            <label className="field">
              <span>City *</span>
              <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} autoComplete="address-level2" />
            </label>
            <label className="field">
              <span>State *</span>
              <input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} autoComplete="address-level1" />
            </label>
            <label className="field">
              <span>PIN code *</span>
              <input
                required
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                inputMode="numeric"
                pattern="\d{6}"
                placeholder="6-digit PIN code"
                autoComplete="postal-code"
              />
            </label>
            <label className="field">
              <span>Order notes</span>
              <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Size mix, colour choices, delivery note…" />
            </label>
          </div>
        </div>

        <div className="checkout-card">
          <div className="checkout-section-title">
            <span className="step-num">3</span>
            <h2>Payment method</h2>
          </div>
          <div className="payment-options">
            {[
              {
                value: "razorpay",
                title: "Pay online — UPI, Card, Net Banking",
                desc: razorpayEnabled
                  ? "Secure payment via Razorpay. Your order is confirmed as soon as payment succeeds."
                  : "Online payment will be enabled shortly. Please choose another method for now.",
                disabled: !razorpayEnabled,
              },
              { value: "bank_transfer", title: "Bank transfer (NEFT / RTGS)", desc: "We share our account details with the order confirmation. Goods ship after payment is confirmed." },
              { value: "upi", title: "UPI payment", desc: "Pay by UPI to our business ID. Share the reference number after paying." },
              { value: "cod", title: "Cash on delivery", desc: "Available on approved orders. Our team will call to confirm before dispatch." },
              { value: "invoice", title: "Credit terms (regular buyers)", desc: "For approved repeat buyers. Our team will confirm terms after you place the order." },
            ].map((opt) => {
              const disabled = Boolean(opt.disabled);
              return (
                <label
                  key={opt.value}
                  className={`payment-option ${form.payment_method === opt.value ? "is-selected" : ""}`}
                  style={{
                    ...(form.payment_method === opt.value ? { borderColor: "var(--orange)", background: "var(--orange-wash)" } : undefined),
                    ...(disabled ? { opacity: 0.65, cursor: "not-allowed" } : undefined),
                  }}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={opt.value}
                    checked={form.payment_method === opt.value}
                    disabled={disabled}
                    onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  />
                  <span>
                    <strong>{opt.title}</strong>
                    <span>{opt.desc}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className="form-note" style={{ marginTop: 14 }}>
            <LockKeyhole size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
            {form.payment_method === "razorpay"
              ? "You will complete the payment on Razorpay's secure checkout. Card and UPI details are entered there, not on this website."
              : "No card details are collected on this website. Our team confirms payment instructions with every order."}
          </p>
        </div>

        {error && <p className="form-error" style={{ marginTop: 14 }} role="alert">{error}</p>}

        <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
            {busy
              ? form.payment_method === "razorpay"
                ? "Opening secure payment…"
                : "Placing your order…"
              : form.payment_method === "razorpay"
                ? `Pay online · ${formatINR(total)}`
                : `Place wholesale order · ${formatINR(total)}`}{" "}
            <ArrowRight size={17} />
          </button>
          <Link href="/cart" className="link-arrow">
            <ArrowLeft size={15} /> Back to cart
          </Link>
        </div>
      </form>

      <aside className="cart-summary">
        <h3>Your order</h3>
        <div className="checkout-items" style={{ marginBottom: 16 }}>
          {cart.map((item) => (
            <div className="checkout-item" key={item.id}>
              <span className="checkout-item-img">{item.image && <Image src={item.image} alt={item.name} fill sizes="56px" style={{ objectFit: "cover" }} />}</span>
              <div className="checkout-item-info">
                <strong>{item.name}</strong>
                <span>
                  {item.quantity} pcs × {formatINR(item.price)}
                </span>
              </div>
              <strong style={{ fontSize: 13.5 }}>{formatINR(item.price * item.quantity)}</strong>
            </div>
          ))}
        </div>
        <div className="summary-row" style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <span>Subtotal ({cartCount} pcs)</span>
          <strong>{formatINR(cartSubtotal)}</strong>
        </div>
        <div className="summary-row">
          <span>Shipping</span>
          <strong>{shipping === 0 ? "FREE" : formatINR(shipping)}</strong>
        </div>
        <div className="summary-total">
          <span>
            Total <small>Inclusive of all taxes</small>
          </span>
          <span>{formatINR(total)}</span>
        </div>
        <div className="summary-perks">
          <p>
            <Truck size={15} /> Dispatch after order confirmation
          </p>
          <p>
            <ShieldCheck size={15} /> Quality checked before dispatch
          </p>
          <p>
            <LockKeyhole size={15} /> Your details are kept private
          </p>
        </div>
        <p className="form-note" style={{ marginTop: 14 }}>
          By placing this order you agree to our <Link href="/terms" style={{ color: "var(--orange-dark)", fontWeight: 700 }}>Terms</Link>,{" "}
          <Link href="/shipping-policy" style={{ color: "var(--orange-dark)", fontWeight: 700 }}>Shipping Policy</Link> and{" "}
          <Link href="/return-refund-policy" style={{ color: "var(--orange-dark)", fontWeight: 700 }}>Return Policy</Link>.
        </p>
      </aside>
    </div>
  );
}
