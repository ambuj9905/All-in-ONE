import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import CheckoutForm from "@/components/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";
import { isRazorpayEnabled } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description: "Complete your ALL IN ONE wholesale order.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 34 }}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: 16 }}>
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <Link href="/cart">Cart</Link>
            <ChevronRight size={13} />
            <span>Checkout</span>
          </nav>
          <span className="eyebrow">Secure checkout</span>
          <h1>Almost there — let&apos;s place your order.</h1>
          <p>Enter your contact and delivery details. Our team confirms every wholesale order before dispatch.</p>
        </div>
      </section>
      <div className="container">
        <CheckoutForm
          defaults={{ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" }}
          razorpayEnabled={isRazorpayEnabled()}
        />
      </div>
    </>
  );
}
