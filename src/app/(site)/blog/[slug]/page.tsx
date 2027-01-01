import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ArrowRight } from "lucide-react";
import { BLOG_POSTS, getPost } from "@/lib/blog";
import { formatDate } from "@/lib/settings";

export const dynamic = "force-static";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { title: post.title, description: post.excerpt, type: "article" },
  };
}

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const others = BLOG_POSTS.filter((p) => p.slug !== slug);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <Link href="/blog">Blog &amp; News</Link>
            <ChevronRight size={13} />
            <span>{post.title}</span>
          </nav>
          <span className="eyebrow">{post.tag} · {formatDate(post.date)}</span>
          <h1 style={{ maxWidth: 820 }}>{post.title}</h1>
        </div>
      </section>
      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="description-prose">
            {post.body.map((para, i) => (
              <p key={i} style={{ fontSize: 16, lineHeight: 1.8, marginBottom: 16 }}>{para}</p>
            ))}
          </div>
          <div style={{ marginTop: 28 }}>
            <Link href="/catalogue" className="btn btn-primary">Browse the catalogue <ArrowRight size={16} /></Link>
          </div>
          <h2 style={{ marginTop: 44 }}>More articles</h2>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {others.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="link-arrow">
                {p.title} <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
