import AdminEnquiriesClient from "@/components/admin/AdminEnquiriesClient";
import { getEnquiries } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "Enquiries" };

export default async function AdminEnquiriesPage() {
  return <AdminEnquiriesClient enquiries={await getEnquiries()} />;
}
