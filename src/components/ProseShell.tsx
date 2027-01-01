"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/faq", label: "FAQ" },
  { href: "/how-to-order", label: "How to Order" },
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/return-refund-policy", label: "Return & Refund" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/contact", label: "Contact Us" },
];

export default function ProseShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="container prose-layout">
      <aside className="prose-nav" aria-label="Help pages">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={pathname === l.href ? "is-active" : ""}>
            {l.label}
          </Link>
        ))}
      </aside>
      <article className="prose">{children}</article>
    </div>
  );
}
