import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import AccountClient from "@/components/AccountClient";
import { getCurrentUser } from "@/lib/auth";
import { getOrdersByUser } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your ALL IN ONE wholesale account, orders and profile details.",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const orders = await getOrdersByUser(user.id);

  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 34 }}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: 16 }}>
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>My Account</span>
          </nav>
          <span className="eyebrow">Wholesale account</span>
          <h1>My account</h1>
          <p>Track orders, update your details and manage how you sign in.</p>
        </div>
      </section>
      <div className="container">
        <AccountClient user={user} orders={orders} />
      </div>
    </>
  );
}
