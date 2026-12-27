import AdminCategoriesClient from "@/components/admin/AdminCategoriesClient";
import { getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  return <AdminCategoriesClient categories={await getCategories()} />;
}
