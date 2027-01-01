"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, Truck, ShieldCheck, BadgeCheck, LockKeyhole, ArrowLeft } from "lucide-react";
import { useStore } from "./StoreProvider";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT, formatINR } from "@/lib/settings";

export default function CartClient() {
  const { cart, cartReady, updateQuantity, removeFromCart, cartSubtotal, cartCount, toast } = useStore();

  if (!cartReady) {
    return <p style={{ color: "var(--muted)", padding: "40px 0" }}>Loading your cart…</p>;
  }

  if (cart.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">
          <ShoppingBag size={28} />
        </span>
        <h3>Your cart is waiting for stock</h3>
        <p>Add your first wholesale product and it will appear here. You can change quantities before checkout.</p>
        <Link href="/catalogue" className="btn btn-primary">
          Explore Catalogue <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  const hasZeroQty = cart.some((i) => i.quantity < 1);
  const shipping = cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const total = cartSubtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const savings = cart.reduce((sum, i) => sum + Math.max(0, i.mrp - i.price) * i.quantity, 0);

  return (
    <div className="cart-layout">
      <div>
        <div className="cart-list">
          {cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <Link href={`/product/${item.slug}`} className="cart-item-img">
                {item.image && <Image src={item.image} alt={item.name} fill sizes="104px" />}
              </Link>
              <div className="cart-item-info">
                <h3>
                  <Link href={`/product/${item.slug}`}>{item.name}</Link>
                </h3>
                <p className="cart-item-meta">
                  {formatINR(item.price)} / pc
                </p>
                <div className="cart-item-controls">
                  <div className="qty-stepper" aria-label={`Quantity for ${item.name}`}>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, Math.max(0, item.quantity - 1))}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
                      onBlur={() => updateQuantity(item.id, item.quantity)}
                      aria-label={`Quantity of ${item.name} in pieces`}
                    />
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => {
                      removeFromCart(item.id);
                      toast(`${item.name} removed from cart.`, "info");
                    }}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
              <div className="cart-item-price">
                <span className="price">{formatINR(item.price * item.quantity)}</span>
                <span>{item.quantity} pcs</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 18 }}>
          <Link href="/catalogue" className="link-arrow">
            <ArrowLeft size={15} /> Continue shopping
          </Link>
        </div>
      </div>

      <aside className="cart-summary">
        <h3>Order summary</h3>
        <div className="summary-row">
          <span>Subtotal ({cartCount} pcs)</span>
          <strong>{formatINR(cartSubtotal)}</strong>
        </div>
        {savings > 0 && (
          <div className="summary-row">
            <span>You save vs. MRP</span>
            <strong style={{ color: "var(--green)" }}>{formatINR(savings)}</strong>
          </div>
        )}
        <div className="summary-row">
          <span>Shipping</span>
          <strong>{shipping === 0 ? "FREE" : formatINR(shipping)}</strong>
        </div>
        <div className="free-ship-bar">
          {remaining > 0 ? (
            <>
              Add <strong>{formatINR(remaining)}</strong> more to unlock <strong>free shipping</strong>.
            </>
          ) : (
            <>
              <strong>Free shipping unlocked!</strong> Your order ships free.
            </>
          )}
          <div className="free-ship-track">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="summary-total">
          <span>
            Total <small>Inclusive of all taxes</small>
          </span>
          <span>{formatINR(total)}</span>
        </div>
        {hasZeroQty ? (
          <>
            <button type="button" className="btn btn-primary btn-block" disabled>
              Proceed to Checkout <ArrowRight size={17} />
            </button>
            <p className="form-note" style={{ marginTop: 8 }}>Enter 1 or more pieces for every item to continue.</p>
          </>
        ) : (
          <Link href="/checkout" className="btn btn-primary btn-lg btn-block">
            Proceed to Checkout <ArrowRight size={17} />
          </Link>
        )}
        <div className="summary-perks">
          <p>
            <Truck size={15} /> Dispatch after order confirmation
          </p>
          <p>
            <ShieldCheck size={15} /> Damage-safe, retail-ready packing
          </p>
          <p>
            <BadgeCheck size={15} /> Quality checked before dispatch
          </p>
          <p>
            <LockKeyhole size={15} /> Secure checkout · GST invoice available
          </p>
        </div>
      </aside>
    </div>
  );
}
