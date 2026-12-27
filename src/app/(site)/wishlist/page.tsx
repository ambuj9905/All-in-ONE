import type { Metadata } from "next";
import WishlistClient from "@/components/WishlistClient";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Wishlist",
  description: "Products you saved on ALL IN ONE Wholesale.",
  robots: { index: false, follow: false },
};

export default async function WishlistPage() {
  const products = await getProducts();
  return <WishlistClient products={products} />;
}
