"use client";

import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "./StoreProvider";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";

export default function WishlistClient({ products }: { products: Product[] }) {
  const { wishlist, wishlistCount, cartReady } = useStore();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Wishlist</span>
          </nav>
          <span className="eyebrow">Saved for later</span>
          <h1>Your wishlist</h1>
          <p>Keep your favourite products close. Add them to your cart when you are ready to stock up.</p>
          <span className="page-hero-count">
            <Heart size={15} /> {cartReady ? wishlistCount : 0} {wishlistCount === 1 ? "item" : "items"} saved
          </span>
        </div>
      </section>

      <section className="container wishlist-grid">
        {!cartReady ? (
          <p style={{ color: "var(--muted)", padding: "30px 0" }}>Loading your wishlist…</p>
        ) : saved.length > 0 ? (
          <div className="product-grid">
            {saved.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 60}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">
              <Heart size={28} />
            </span>
            <h3>Your wishlist is empty</h3>
            <p>Tap the heart on any product to save it here for later. Your wishlist stays on this device.</p>
            <Link href="/catalogue" className="btn btn-primary">
              Explore Catalogue <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
