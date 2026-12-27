import { redirect } from "next/navigation";
import AdminShell from "@/components/AdminShell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/admin/login");
  return <AdminShell user={user}>{children}</AdminShell>;
}
