"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, MessageSquareText, Heart, Truck, BadgeCheck, IndianRupee, PackageCheck } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatINR, formatPriceRange } from "@/lib/settings";
import { useStore } from "./StoreProvider";
import EnquiryModal from "./EnquiryModal";

export default function ProductPurchase({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [active, setActive] = useState(0);
  const [qtyInput, setQtyInput] = useState("0");
  const [enquire, setEnquire] = useState(false);
  const images = product.images.length > 0 ? product.images : [""];
  const wished = isWishlisted(product.id);
  const qtyCount = Math.max(0, Math.floor(Number(qtyInput)) || 0);
  const hasRange = product.price_max > product.price;
  const stockLeft = typeof product.stock === "number" ? Math.max(0, product.stock) : null;
  const overStock = stockLeft !== null && qtyCount > stockLeft;
  const soldOut = !product.in_stock || stockLeft === 0;
  const canAdd = !soldOut && qtyCount > 0 && !overStock;

  function setQty(n: number) {
    setQtyInput(String(Math.max(0, Math.min(100000, Math.floor(n) || 0))));
  }

  return (
    <>
      <div className="pdp-grid">
        <div className="gallery">
          <div className="gallery-main">
            {images[active] ? (
              <Image
                src={images[active]}
                alt={`${product.name} — image ${active + 1}`}
                fill
                priority
                sizes="(max-width: 980px) 92vw, 46vw"
              />
            ) : (
              <span className="img-fallback">ALL IN ONE</span>
            )}
            <div className="product-badges">
              {product.badge && <span className="badge badge-orange">{product.badge}</span>}
            </div>
          </div>
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  className={`gallery-thumb ${i === active ? "is-active" : ""}`}
                  onClick={() => setActive(i)}
                  aria-label={`View image ${i + 1} of ${images.length}`}
                  aria-pressed={i === active}
                >
                  <Image src={src} alt="" fill sizes="120px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <span className="product-cat">{product.category_name || "Wholesale"}</span>
          <h1 className="pdp-title">{product.name}</h1>
          <p className="pdp-lead">{product.short_description}</p>

          <div className="pdp-price-box">
            <span className="price">{formatPriceRange(product.price, product.price_max)}</span>
            {hasRange && <span className="pdp-save">Variant price range</span>}
            <span className="pdp-tax">
              Wholesale price per piece · Order 1 piece or more · GST invoice available
              {stockLeft !== null ? ` · ${stockLeft} pcs in stock` : ""}
            </span>
          </div>

          <div className="pdp-buy-row">
            <div className="qty-stepper" aria-label="Quantity">
              <button type="button" onClick={() => setQty(qtyCount - 1)} aria-label="Decrease quantity" disabled={qtyCount <= 0}>
                <Minus size={15} />
              </button>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
                onBlur={() => setQty(qtyCount)}
                aria-label="Quantity in pieces"
              />
              <button type="button" onClick={() => setQty(qtyCount + 1)} aria-label="Increase quantity">
                <Plus size={15} />
              </button>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => addToCart(product, qtyCount)}
              disabled={!canAdd}
            >
              <ShoppingBag size={17} /> {soldOut ? "Out of Stock" : overStock ? "Above stock" : qtyCount < 1 ? "Enter quantity" : "Add to Cart"}
            </button>
          </div>
          {overStock && <p className="form-error" style={{ marginBottom: 10 }}>Only {stockLeft} pcs in stock.</p>}
          {qtyCount < 1 && !soldOut && <p className="form-note" style={{ marginBottom: 10 }}>Enter 1 or more pieces to add this product.</p>}

          <div className="pdp-secondary-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEnquire(true)}>
              <MessageSquareText size={15} /> Enquire Now
            </button>
            <button type="button" className={`btn btn-ghost btn-sm ${wished ? "is-wished" : ""}`} onClick={() => toggleWishlist(product)}>
              <Heart size={15} fill={wished ? "currentColor" : "none"} /> {wished ? "Saved to Wishlist" : "Add to Wishlist"}
            </button>
          </div>
          <p className="form-note" style={{ marginBottom: 16 }}>
            Total for {qtyCount} pcs: <strong style={{ color: "var(--brown)" }}>{formatINR(qtyCount * product.price)}</strong> before
            shipping{hasRange ? " (at the starting catalogue price; the exact variant price is confirmed by our team)" : ""}. You can adjust
            quantities in the cart. Need a custom mix? Add a note at checkout.
          </p>

          <div className="pdp-perks">
            <div className="pdp-perk">
              <BadgeCheck size={16} />
              <div>
                <strong>Checked before dispatch</strong>
                <span>Every order is packed and checked by our team</span>
              </div>
            </div>
            <div className="pdp-perk">
              <Truck size={16} />
              <div>
                <strong>Quick dispatch</strong>
                <span>Free shipping on orders above ₹5,000</span>
              </div>
            </div>
            <div className="pdp-perk">
              <IndianRupee size={16} />
              <div>
                <strong>GST invoice</strong>
                <span>Input credit for registered businesses</span>
              </div>
            </div>
            <div className="pdp-perk">
              <PackageCheck size={16} />
              <div>
                <strong>Careful packing</strong>
                <span>Packed to protect your goods in transit</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <EnquiryModal open={enquire} onClose={() => setEnquire(false)} product={{ id: product.id, name: product.name }} />
    </>
  );
}
