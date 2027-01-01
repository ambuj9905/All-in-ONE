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
  const [qty, setQty] = useState(product.moq || 1);
  const [enquire, setEnquire] = useState(false);
  const images = product.images.length > 0 ? product.images : [""];
  const wished = isWishlisted(product.id);
  const qtyCount = Math.max(1, Math.floor(qty) || 1);
  const hasRange = product.price_max > product.price;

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
            <span className="pdp-tax">Wholesale price per piece · MOQ {product.moq} pcs (1 carton) · GST invoice available</span>
          </div>

          <div className="pdp-buy-row">
            <div className="qty-stepper" aria-label="Quantity">
              <button type="button" onClick={() => setQty(Math.max(product.moq || 1, qtyCount - (product.moq || 1)))} aria-label="Decrease quantity">
                <Minus size={15} />
              </button>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value)) || 1))}
                aria-label="Quantity in pieces"
              />
              <button type="button" onClick={() => setQty(qtyCount + product.moq || qtyCount + 1)} aria-label="Increase quantity">
                <Plus size={15} />
              </button>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => addToCart(product, qtyCount)}
              disabled={!product.in_stock}
            >
              <ShoppingBag size={18} /> {product.in_stock ? "Add to Cart" : "Out of Stock"}
            </button>
          </div>

          <div className="pdp-secondary-actions">
            <button type="button" className="btn btn-outline" onClick={() => setEnquire(true)}>
              <MessageSquareText size={17} /> Enquire Now
            </button>
            <button type="button" className={`btn btn-ghost ${wished ? "is-wished" : ""}`} onClick={() => toggleWishlist(product)}>
              <Heart size={17} fill={wished ? "currentColor" : "none"} /> {wished ? "Saved to Wishlist" : "Add to Wishlist"}
            </button>
          </div>
          <p className="form-note" style={{ marginBottom: 20 }}>
            Total for {qtyCount} pcs: <strong style={{ color: "var(--brown)" }}>{formatINR(qtyCount * product.price)}</strong> before
            shipping{hasRange ? " (at the starting catalogue price; the exact variant price is confirmed by our team)" : ""}. You can adjust
            quantities in the cart. Need a custom mix? Add a note at checkout.
          </p>

          <div className="pdp-perks">
            <div className="pdp-perk">
              <BadgeCheck size={18} />
              <div>
                <strong>Checked before dispatch</strong>
                <span>Every order is packed and checked by our team</span>
              </div>
            </div>
            <div className="pdp-perk">
              <Truck size={18} />
              <div>
                <strong>Quick dispatch</strong>
                <span>Free shipping on orders above ₹5,000</span>
              </div>
            </div>
            <div className="pdp-perk">
              <IndianRupee size={18} />
              <div>
                <strong>GST invoice</strong>
                <span>Input credit for registered businesses</span>
              </div>
            </div>
            <div className="pdp-perk">
              <PackageCheck size={18} />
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
