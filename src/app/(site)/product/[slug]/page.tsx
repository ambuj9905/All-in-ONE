import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ArrowRight } from "lucide-react";
import ProductPurchase from "@/components/ProductPurchase";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import ReviewSection from "@/components/ReviewSection";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { getApprovedReviews, getReviewStats } from "@/lib/community";
import { dbGet } from "@/lib/db";
import { formatPriceRange } from "@/lib/settings";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: `${product.name} — Wholesale at ${formatPriceRange(product.price, product.price_max)}`,
    description: `${product.short_description} MOQ ${product.moq} pcs. Buy wholesale online from ALL IN ONE.`,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${product.name} | ALL IN ONE Wholesale`,
      description: product.short_description,
      images: product.images[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [related, user, reviews, stats] = await Promise.all([
    getRelatedProducts(product, 4),
    getCurrentUser(),
    getApprovedReviews(product.id),
    getReviewStats(product.id),
  ]);
  const alreadyReviewed = user ? Boolean(await dbGet("SELECT id FROM reviews WHERE product_id = ? AND user_id = ?", product.id, user.id)) : false;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description,
    image: product.images,
    sku: `AIO-${String(product.id).padStart(4, "0")}`,
    brand: { "@type": "Brand", name: "ALL IN ONE" },
    category: product.category_name,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: product.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `/product/${product.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="pdp">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: 24 }}>
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <Link href="/catalogue">Catalogue</Link>
            {product.category_slug && (
              <>
                <ChevronRight size={13} />
                <Link href={`/catalogue?category=${product.category_slug}`}>{product.category_name}</Link>
              </>
            )}
            <ChevronRight size={13} />
            <span>{product.name}</span>
          </nav>

          <ProductPurchase product={product} />

          <div className="pdp-details">
            <div className="pdp-details-grid">
              <div>
                <span className="eyebrow">Product details</span>
                <h2>About this product</h2>
                <div className="description-prose">
                  {product.description.split("\n\n").map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
              <div>
                <span className="eyebrow">At a glance</span>
                <h2>Wholesale specifications</h2>
                <table className="spec-table">
                  <tbody>
                    <tr>
                      <th>SKU</th>
                      <td>AIO-{String(product.id).padStart(4, "0")}</td>
                    </tr>
                    <tr>
                      <th>Category</th>
                      <td>{product.category_name}</td>
                    </tr>
                    <tr>
                      <th>Wholesale price</th>
                      <td>{formatPriceRange(product.price, product.price_max)} per piece</td>
                    </tr>
                    <tr>
                      <th>Minimum order</th>
                      <td>{product.moq} pieces (1 carton)</td>
                    </tr>
                    <tr>
                      <th>Availability</th>
                      <td>{product.in_stock ? "In stock · ready to dispatch" : "Out of stock"}</td>
                    </tr>
                    <tr>
                      <th>Price note</th>
                      <td>Catalogue price is indicative. Final billing price is confirmed by our team.</td>
                    </tr>
                    <tr>
                      <th>Dispatch</th>
                      <td>After order confirmation</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <ReviewSection
            productId={product.id}
            productName={product.name}
            initialReviews={reviews}
            initialStats={stats}
            signedIn={Boolean(user)}
            alreadyReviewed={alreadyReviewed}
          />

          {related.length > 0 && (
            <div className="related-section">
              <div className="section-head split">
                <div>
                  <span className="eyebrow">You may also like</span>
                  <h2>More from the same range.</h2>
                </div>
                <Link href="/catalogue" className="link-arrow">
                  View catalogue <ArrowRight size={16} />
                </Link>
              </div>
              <div className="product-grid">
                {related.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 4) * 70}>
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
