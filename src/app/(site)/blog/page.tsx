import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import { formatDate } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Blog & News",
  description: "Buying guides, store updates and new features from ALL IN ONE Wholesale Co.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Blog &amp; News</span>
          </nav>
          <span className="eyebrow">From the store desk</span>
          <h1>Blog &amp; news</h1>
          <p>Buying guides, store updates and new features — written for shop owners and resellers.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div style={{ display: "grid", gap: 18, maxWidth: 860 }}>
            {BLOG_POSTS.map((p) => (
              <article key={p.slug} className="account-card" style={{ margin: 0 }}>
                <span className="eyebrow">{p.tag} · {formatDate(p.date)}</span>
                <h2 style={{ marginTop: 8 }}>{p.title}</h2>
                <p className="muted" style={{ marginTop: 8 }}>{p.excerpt}</p>
                <Link href={`/blog/${p.slug}`} className="link-arrow" style={{ marginTop: 12 }}>
                  Read the article <ArrowRight size={15} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
