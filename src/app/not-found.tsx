import Link from "next/link";
import { Home, Search, ShoppingBag, ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Page not found (404)",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <main style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: "60px 18px", background: "var(--cream-3)", color: "var(--ink)", fontFamily: "var(--font-sans)" }}>
      <div style={{ textAlign: "center", maxWidth: 560 }}>
        <span style={{ fontFamily: "var(--font-display)", fontSize: "clamp(80px, 18vw, 140px)", fontWeight: 700, lineHeight: 1, color: "var(--orange)" }}>404</span>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 32, margin: "8px 0 10px", color: "var(--brown)" }}>This page took a wrong turn.</h1>
        <p style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 24 }}>
          The page you are looking for was moved or never existed. Let us get you back to shopping.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn btn-primary"><Home size={16} /> Go to home</Link>
          <Link href="/catalogue" className="btn btn-outline"><ShoppingBag size={16} /> Browse catalogue</Link>
          <Link href="/track-order" className="btn btn-outline"><Search size={16} /> Track an order</Link>
        </div>
        <p style={{ marginTop: 22, fontSize: 13 }}>
          <Link href="/contact" style={{ color: "var(--orange-dark)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 5 }}>
            <ArrowLeft size={14} /> Need help? Contact us
          </Link>
        </p>
      </div>
    </main>
  );
}
