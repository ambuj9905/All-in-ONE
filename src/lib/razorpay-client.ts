export type RazorpaySuccess = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayFailureResponse = { error?: { description?: string } };
type RazorpayInstance = {
  open: () => void;
  on: (event: string, handler: (response: RazorpayFailureResponse) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

let scriptPromise: Promise<boolean> | null = null;

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout="true"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(true));
        existing.addEventListener("error", () => {
          scriptPromise = null;
          resolve(false);
        });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.dataset.razorpayCheckout = "true";
      script.onload = () => resolve(true);
      script.onerror = () => {
        scriptPromise = null;
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }
  return scriptPromise;
}

export type RazorpayCheckoutParams = {
  key_id: string;
  order_id: string;
  amount: number;
  currency?: string;
  order_number: string;
  name?: string;
  email?: string;
  phone?: string;
};

export type RazorpayPayResult =
  | { ok: true; payment: RazorpaySuccess }
  | { ok: false; cancelled?: boolean; message: string };

/** Opens Razorpay Checkout (UPI, cards, net banking) and resolves with the payment result. */
export async function payWithRazorpay(params: RazorpayCheckoutParams): Promise<RazorpayPayResult> {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    return {
      ok: false,
      message: "Razorpay checkout could not load. Please check your internet connection and try again.",
    };
  }
  return new Promise((resolve) => {
    let done = false;
    const finish = (result: RazorpayPayResult) => {
      if (done) return;
      done = true;
      resolve(result);
    };
    const rzp = new window.Razorpay!({
      key: params.key_id,
      amount: params.amount,
      currency: params.currency || "INR",
      name: "ALL IN ONE",
      description: `Order ${params.order_number}`,
      order_id: params.order_id,
      prefill: {
        name: params.name || "",
        email: params.email || "",
        contact: params.phone || "",
      },
      notes: { order_number: params.order_number },
      theme: { color: "#dd6428" },
      handler: (response: Partial<RazorpaySuccess>) => {
        finish({
          ok: true,
          payment: {
            razorpay_payment_id: String(response.razorpay_payment_id || ""),
            razorpay_order_id: String(response.razorpay_order_id || params.order_id),
            razorpay_signature: String(response.razorpay_signature || ""),
          },
        });
      },
      modal: {
        ondismiss: () =>
          finish({
            ok: false,
            cancelled: true,
            message: "Payment was cancelled. You can try again from the order confirmation page.",
          }),
      },
    });
    rzp.on("payment.failed", (response) => {
      finish({
        ok: false,
        message: response?.error?.description || "Payment failed. Please try again from the order confirmation page.",
      });
    });
    rzp.open();
  });
}
