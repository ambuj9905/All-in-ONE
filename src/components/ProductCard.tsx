"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, MessageSquareText } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPriceRange } from "@/lib/settings";
import { useStore } from "./StoreProvider";
import EnquiryModal from "./EnquiryModal";

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [enquire, setEnquire] = useState(false);
  const wished = isWishlisted(product.id);

  return (
    <>
      <article className="product-card">
        <div className="product-media">
          <Link href={`/product/${product.slug}`} aria-label={product.name}>
            {product.images[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                priority={priority}
                className="product-img"
              />
            ) : (
              <span className="img-fallback">ALL IN ONE</span>
            )}
          </Link>
          <div className="product-badges">
            {product.badge && <span className="badge badge-orange">{product.badge}</span>}
          </div>
          <button
            type="button"
            className={`wish-btn ${wished ? "is-active" : ""}`}
            onClick={() => toggleWishlist(product)}
            aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={wished}
          >
            <Heart size={18} fill={wished ? "currentColor" : "none"} />
          </button>
          {!product.in_stock && <span className="sold-out">Out of stock</span>}
        </div>
        <div className="product-body">
          <span className="product-cat">{product.category_name || "Wholesale"}</span>
          <h3 className="product-title">
            <Link href={`/product/${product.slug}`}>{product.name}</Link>
          </h3>
          <div className="product-price-row">
            <div>
              <span className="price">{formatPriceRange(product.price, product.price_max)}</span>
              <span className="price-unit"> / pc</span>
            </div>
            {typeof product.stock === "number" && product.stock <= 10 && product.in_stock && (
              <span className="moq">{Math.max(0, product.stock)} pcs left</span>
            )}
          </div>
          <div className="product-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => addToCart(product)}
              disabled={!product.in_stock}
            >
              <ShoppingBag size={15} /> Add to Cart
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEnquire(true)}>
              <MessageSquareText size={15} /> Enquire
            </button>
          </div>
        </div>
      </article>
      <EnquiryModal open={enquire} onClose={() => setEnquire(false)} product={{ id: product.id, name: product.name }} />
    </>
  );
}
