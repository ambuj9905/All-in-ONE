import AdminBannersClient from "@/components/admin/AdminBannersClient";
import { getBanners } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "Homepage Banners" };

export default async function AdminBannersPage() {
  return <AdminBannersClient banners={await getBanners(false)} />;
}
