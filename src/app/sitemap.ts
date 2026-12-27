import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();
  const staticPaths = [
    "",
    "/catalogue",
    "/new-arrivals",
    "/about",
    "/contact",
    "/how-to-order",
    "/shipping-policy",
    "/return-refund-policy",
    "/terms",
    "/privacy-policy",
  ];
  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${base}${p || "/"}`,
    lastModified: now,
    changeFrequency: p === "" || p === "/catalogue" || p === "/new-arrivals" ? "daily" : "monthly",
    priority: p === "" ? 1 : p === "/catalogue" ? 0.9 : 0.6,
  }));
  try {
    for (const c of await getCategories()) {
      entries.push({ url: `${base}/catalogue?category=${c.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
    }
    for (const p of await getProducts()) {
      entries.push({ url: `${base}/product/${p.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.8 });
    }
  } catch {
    // database not ready during build
  }
  return entries;
}
