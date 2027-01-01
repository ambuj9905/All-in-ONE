import AdminRefundsClient from "@/components/admin/AdminRefundsClient";
import { getAllRefundRequests } from "@/lib/community";

export const dynamic = "force-dynamic";

export default async function AdminRefundsPage() {
  const requests = await getAllRefundRequests();
  return <AdminRefundsClient requests={requests} />;
}
