import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/queries";
import { BLOG_POSTS } from "@/lib/blog";

const BASE = (process.env.NEXT_PUBLIC_SITE_URL || "https://all-in-one-wholesale-3d1635.freebuff.site").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/catalogue`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/categories`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/new-arrivals`, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/services`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/faq`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/blog`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${BASE}/how-to-order`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/track-order`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE}/shipping-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/return-refund-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/privacy-policy`, changeFrequency: "yearly", priority: 0.3 },
    ...BLOG_POSTS.map((p) => ({ url: `${BASE}/blog/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
  try {
    const [categories, products] = await Promise.all([getCategories(), getProducts()]);
    return [
      ...staticRoutes,
      ...categories.map((c) => ({ url: `${BASE}/catalogue?category=${c.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
      ...products.map((p) => ({ url: `${BASE}/product/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ];
  } catch {
    return staticRoutes;
  }
}
