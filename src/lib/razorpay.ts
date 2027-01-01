import "server-only";
import crypto from "node:crypto";

// RAZORPAY_API_BASE is an optional override for local testing with a mock server.
const API_BASE = (process.env.RAZORPAY_API_BASE || "https://api.razorpay.com").replace(/\/$/, "");

type RazorpayKeys = { keyId: string; keySecret: string };

export function getRazorpayKeys(): RazorpayKeys | null {
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  return keyId && keySecret ? { keyId, keySecret } : null;
}

export function isRazorpayEnabled(): boolean {
  return getRazorpayKeys() !== null;
}

function authHeader(keys: RazorpayKeys): string {
  return "Basic " + Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString("base64");
}

async function razorpayRequest<T>(path: string, keys: RazorpayKeys, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        Authorization: authHeader(keys),
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      cache: "no-store",
    });
  } catch {
    throw new Error("Could not reach Razorpay. Please check your internet connection and try again.");
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON error body.
  }
  if (!res.ok) {
    const description = (data as { error?: { description?: string } } | null)?.error?.description;
    throw new Error(description || "Razorpay request failed.");
  }
  return data as T;
}

export type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  receipt?: string;
  status?: string;
};

export async function createRazorpayOrder(input: {
  amountPaise: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrder> {
  const keys = getRazorpayKeys();
  if (!keys) throw new Error("Online payment is not configured yet.");
  return razorpayRequest<RazorpayOrder>("/v1/orders", keys, {
    method: "POST",
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.receipt,
      notes: input.notes || {},
    }),
  });
}

export type RazorpayPayment = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
};

export async function fetchRazorpayPayment(paymentId: string): Promise<RazorpayPayment> {
  const keys = getRazorpayKeys();
  if (!keys) throw new Error("Online payment is not configured yet.");
  return razorpayRequest<RazorpayPayment>(`/v1/payments/${encodeURIComponent(paymentId)}`, keys);
}

export async function captureRazorpayPayment(paymentId: string, amountPaise: number): Promise<RazorpayPayment> {
  const keys = getRazorpayKeys();
  if (!keys) throw new Error("Online payment is not configured yet.");
  return razorpayRequest<RazorpayPayment>(`/v1/payments/${encodeURIComponent(paymentId)}/capture`, keys, {
    method: "POST",
    body: JSON.stringify({ amount: amountPaise, currency: "INR" }),
  });
}

export async function refundRazorpayPayment(paymentId: string, amountPaise: number): Promise<void> {
  const keys = getRazorpayKeys();
  if (!keys) throw new Error("Online payment is not configured yet.");
  await razorpayRequest(`/v1/payments/${encodeURIComponent(paymentId)}/refund`, keys, {
    method: "POST",
    body: JSON.stringify({ amount: amountPaise }),
  });
}

function safeEqualHex(expected: string, received: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

/** HMAC-SHA256 check of the three values Razorpay Checkout returns on success. */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string): boolean {
  const keys = getRazorpayKeys();
  if (!keys || !orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac("sha256", keys.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/** HMAC-SHA256 check of the X-Razorpay-Signature header against the raw webhook body. */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
