import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";
import { getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "Add Product" };

export default async function AdminNewProductPage() {
  const categories = await getCategories();
  return (
    <>
      <div className="admin-page-head">
        <div>
          <Link href="/admin/products" className="link-arrow" style={{ marginBottom: 12 }}>
            <ArrowLeft size={14} /> Back to products
          </Link>
          <h1>Add a new product</h1>
          <p>Create a listing with pricing, MOQ, photos and visibility settings.</p>
        </div>
      </div>
      <ProductForm categories={categories} />
    </>
  );
}
