import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import CartClient from "@/components/CartClient";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your ALL IN ONE wholesale cart and proceed to checkout.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 34 }}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: 16 }}>
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Cart</span>
          </nav>
          <span className="eyebrow">Your wholesale order</span>
          <h1>Shopping cart</h1>
          <p>Check your products and quantities, then proceed to a secure checkout.</p>
        </div>
      </section>
      <div className="container">
        <CartClient />
      </div>
    </>
  );
}
