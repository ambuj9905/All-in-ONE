import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import AccountClient from "@/components/AccountClient";
import { getCurrentUser } from "@/lib/auth";
import { getOrdersByUser } from "@/lib/queries";
import { getNotifications, getRefundRequestsByUser, getReviewsByUser } from "@/lib/community";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your ALL IN ONE wholesale account, orders and profile details.",
  robots: { index: false, follow: false },
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const sp = await searchParams;
  const [orders, notifications, refunds, reviews] = await Promise.all([
    getOrdersByUser(user.id),
    getNotifications(user.id),
    getRefundRequestsByUser(user.id),
    getReviewsByUser(user.id),
  ]);

  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 34 }}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: 16 }}>
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>My Account</span>
          </nav>
          <span className="eyebrow">Wholesale dashboard</span>
          <h1>My dashboard</h1>
          <p>Track orders, see payments, manage requests and update your profile — all in one place.</p>
        </div>
      </section>
      <div className="container">
        <AccountClient
          user={user}
          orders={orders}
          notifications={notifications}
          refunds={refunds}
          reviews={reviews}
          initialTab={sp.tab}
        />
      </div>
    </>
  );
}
