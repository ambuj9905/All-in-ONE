import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", background: "var(--cream)", textAlign: "center" }}>
      <div style={{ maxWidth: 520 }}>
        <span className="eyebrow" style={{ justifyContent: "center" }}>Error 404</span>
        <h1 style={{ fontSize: "clamp(2.4rem, 7vw, 4rem)", marginBottom: 14 }}>This aisle seems empty.</h1>
        <p style={{ color: "var(--muted)", marginBottom: 26, fontSize: 15.5 }}>
          The page you are looking for has moved, sold out or never existed. Let&apos;s get you back to the good stuff.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn btn-primary btn-lg">
            Back to home <ArrowRight size={17} />
          </Link>
          <Link href="/catalogue" className="btn btn-outline btn-lg">
            <Search size={17} /> Browse catalogue
          </Link>
        </div>
      </div>
    </div>
  );
}
