"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { payWithRazorpay } from "@/lib/razorpay-client";

export default function RazorpayPayNow({ orderNumber, amountLabel }: { orderNumber: string; amountLabel: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/payments/razorpay/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_number: orderNumber }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not start online payment. Please try again.");

      const rzp = data.razorpay;
      const payResult = await payWithRazorpay({
        key_id: rzp.key_id,
        order_id: rzp.order_id,
        amount: rzp.amount,
        currency: rzp.currency || "INR",
        order_number: orderNumber,
      });
      if (!payResult.ok) {
        if (payResult.cancelled) {
          setError(payResult.message);
          return;
        }
        throw new Error(payResult.message || "Payment failed. Please try again.");
      }

      const verifyRes = await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payResult.payment),
      });
      const verify = await verifyRes.json();
      if (!verifyRes.ok || !verify.ok) {
        throw new Error(verify.error || "Payment received, but confirmation is pending. Please refresh this page in a moment.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ maxWidth: 340 }}>
      <button type="button" className="btn btn-primary" onClick={pay} disabled={busy}>
        {busy ? "Opening secure payment…" : <>Pay now · {amountLabel} <ArrowRight size={16} /></>}
      </button>
      <p className="form-note" style={{ marginTop: 8 }}>
        <ShieldCheck size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
        UPI, card and net banking via Razorpay
      </p>
      {error && (
        <p className="form-error" role="alert" style={{ marginTop: 8 }}>
          {error}
        </p>
      )}
    </div>
  );
}
