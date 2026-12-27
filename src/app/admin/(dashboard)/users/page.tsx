import { redirect } from "next/navigation";
import AdminUsersClient from "@/components/admin/AdminUsersClient";
import { getCurrentUser } from "@/lib/auth";
import { getUsers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "admin") redirect("/admin/login");
  return <AdminUsersClient users={await getUsers()} currentAdminId={admin.id} />;
}
