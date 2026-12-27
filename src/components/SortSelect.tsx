"use client";

import { useRouter } from "next/navigation";

export default function SortSelect({
  value,
  q,
  category,
  basePath = "/catalogue",
}: {
  value: string;
  q?: string;
  category?: string;
  basePath?: string;
}) {
  const router = useRouter();
  function change(next: string) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (next && next !== "default") params.set("sort", next);
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }
  return (
    <select className="select" value={value} onChange={(e) => change(e.target.value)} aria-label="Sort products">
      <option value="default">Sort: Featured</option>
      <option value="newest">Newest first</option>
      <option value="price-asc">Price: Low to High</option>
      <option value="price-desc">Price: High to Low</option>
      <option value="name-asc">Name: A to Z</option>
    </select>
  );
}
