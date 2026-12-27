import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/AdminLoginForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user?.role === "admin") redirect("/admin");
  return <AdminLoginForm />;
}
