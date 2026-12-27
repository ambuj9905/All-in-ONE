import AdminOrdersClient from "@/components/admin/AdminOrdersClient";
import { getOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  return <AdminOrdersClient orders={await getOrders()} />;
}
