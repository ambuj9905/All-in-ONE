import AdminProductsClient from "@/components/admin/AdminProductsClient";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const products = await getProducts();
  return <AdminProductsClient products={products} />;
}
