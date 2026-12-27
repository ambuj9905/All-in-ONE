import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";
import { getCategories, getProductById } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "Edit Product" };

export default async function AdminEditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductById(Number(id));
  if (!product) notFound();
  const categories = await getCategories();
  return (
    <>
      <div className="admin-page-head">
        <div>
          <Link href="/admin/products" className="link-arrow" style={{ marginBottom: 12 }}>
            <ArrowLeft size={14} /> Back to products
          </Link>
          <h1>Edit product</h1>
          <p>Update “{product.name}” — changes go live as soon as you save.</p>
        </div>
        <div className="admin-head-actions">
          <Link href={`/product/${product.slug}`} target="_blank" className="btn btn-outline btn-sm">
            View on store
          </Link>
        </div>
      </div>
      <ProductForm product={product} categories={categories} />
    </>
  );
}
