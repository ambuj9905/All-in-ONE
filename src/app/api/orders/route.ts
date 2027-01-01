import { cookies } from "next/headers";
import { orderAccess } from "@/lib/order-access";
import crypto from "node:crypto";
import { getCurrentUser, isValidEmail, isValidPhone } from "@/lib/auth";
import { dbBatch, dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT, SITE } from "@/lib/settings";
import { createRazorpayOrder, getRazorpayKeys, isRazorpayEnabled } from "@/lib/razorpay";
import { gstRate } from "@/lib/tax";
import { notifyOrderPlaced } from "@/lib/email";
import { addNotification } from "@/lib/community";
import { logActivity } from "@/lib/otp";

type IncomingItem = { id: number; quantity: number };

const PAYMENT_METHODS = ["razorpay", "bank_transfer", "upi", "cod", "invoice"];

function orderNumber(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  // 6 random hex characters keep order numbers unguessable.
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `AIO-${ymd}-${rand}`;
}

export async function POST(req: Request) {
  const body = await readJson(req);
  const customerName = str(body.customer_name, 100);
  const email = str(body.email, 160).toLowerCase();
  const phone = str(body.phone, 30);
  const company = str(body.company, 120);
  const address = str(body.address, 400);
  const city = str(body.city, 80);
  const state = str(body.state, 80);
  const pincode = str(body.pincode, 10);
  const notes = str(body.notes, 1000);
  const paymentMethod = str(body.payment_method, 30) || "bank_transfer";

  if (!PAYMENT_METHODS.includes(paymentMethod)) return fail("Please choose a valid payment method.");
  if (paymentMethod === "razorpay" && !isRazorpayEnabled()) {
    return fail("Online payment is not enabled yet. Please choose another payment method.");
  }
  if (customerName.length < 2) return fail("Please enter the contact name.");
  if (!isValidEmail(email)) return fail("Please enter a valid email address.");
  if (!isValidPhone(phone)) return fail("Please enter a valid phone number.");
  if (address.length < 8) return fail("Please enter the full delivery address.");
  if (city.length < 2 || state.length < 2) return fail("Please enter your city and state.");
  if (!/^\d{6}$/.test(pincode)) return fail("Please enter a valid 6-digit PIN code.");

  const rawItems = Array.isArray(body.items) ? (body.items as unknown[]) : [];
  const items: IncomingItem[] = [];
  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const id = Number(r.id);
    const quantity = Math.floor(Number(r.quantity));
    if (Number.isInteger(id) && id > 0 && Number.isFinite(quantity) && quantity > 0 && quantity <= 100000) {
      const existing = items.find((i) => i.id === id);
      if (existing) existing.quantity += quantity;
      else items.push({ id, quantity });
    }
  }
  if (items.length === 0) return fail("Your cart is empty.");
  if (items.length > 100) return fail("Too many different items in one order. Please split the order.");

  const resolved: { id: number; name: string; price: number; quantity: number; image: string }[] = [];
  for (const item of items) {
    const p = await dbGet<{ id: number; name: string; price: number; images: string; moq: number; stock: number | null }>(
      "SELECT id, name, price, images, moq, stock FROM products WHERE id = ? AND in_stock = 1",
      item.id
    );
    if (!p) return fail("One of the products in your cart is no longer available.");
    if (item.quantity < Number(p.moq)) return fail(`Minimum order for ${p.name} is ${p.moq} pcs.`);
    if (p.stock !== null && item.quantity > Number(p.stock)) return fail(`Only ${Math.max(0, Number(p.stock))} pcs of ${p.name} are in stock.`);
    let image = "";
    try {
      const arr = JSON.parse(p.images);
      if (Array.isArray(arr)) image = String(arr[0] ?? "");
    } catch {
      // ignore bad image json
    }
    resolved.push({ id: Number(p.id), name: String(p.name), price: Number(p.price), quantity: item.quantity, image });
  }

  const subtotal = resolved.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const total = subtotal + shipping;
  const user = await getCurrentUser();

  let number = orderNumber();
  for (let i = 0; i < 10; i++) {
    const exists = await dbGet("SELECT id FROM orders WHERE order_number = ?", number);
    if (!exists) break;
    number = orderNumber();
  }

  const paymentStatus = paymentMethod === "razorpay" ? "pending" : "unpaid";
  let orderId = 0;
  try {
    const res = await dbRun(
      `INSERT INTO orders (order_number, user_id, customer_name, email, phone, company, address, city, state, pincode, notes, subtotal, shipping, total, status, payment_method, payment_status, tax_rate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
      number,
      user?.id ?? null,
      customerName,
      email,
      phone,
      company,
      address,
      city,
      state,
      pincode,
      notes,
      subtotal,
      shipping,
      total,
      paymentMethod,
      paymentStatus,
      gstRate()
    );
    orderId = Number(res.lastInsertRowid);
    await dbBatch(
      resolved.map((item) => ({
        sql: "INSERT INTO order_items (order_id, product_id, product_name, price, quantity, image) VALUES (?, ?, ?, ?, ?, ?)",
        params: [orderId, item.id, item.name, item.price, item.quantity, item.image],
      }))
    );
  } catch {
    if (orderId) {
      try {
        await dbRun("DELETE FROM orders WHERE id = ?", orderId);
      } catch {
        // ignore cleanup failure
      }
    }
    return fail("We could not place your order. Please try again.", 500);
  }

  const access = orderAccess(number, phone);
  (await cookies()).set(access.name, access.value, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 30 * 24 * 60 * 60 });

  if (paymentMethod === "razorpay") {
    try {
      const keys = getRazorpayKeys();
      if (!keys) throw new Error("Online payment is not configured yet.");
      const rzpOrder = await createRazorpayOrder({
        amountPaise: Math.round(total * 100),
        receipt: number,
        notes: { order_number: number },
      });
      await dbRun("UPDATE orders SET razorpay_order_id = ? WHERE id = ?", rzpOrder.id, orderId);
      // Admin gets the new-order alert now; the customer confirmation goes out after payment.
      try {
        await notifyOrderPlaced(orderId, new URL(req.url).origin);
      } catch (err) {
        console.error("Order notification failed:", err);
      }
      return ok(
        {
          order_number: number,
          subtotal,
          shipping,
          total,
          requires_payment: true,
          razorpay: {
            key_id: keys.keyId,
            order_id: rzpOrder.id,
            amount: rzpOrder.amount,
            currency: rzpOrder.currency,
            name: SITE.name,
            description: `Order ${number}`,
          },
        },
        201
      );
    } catch (err) {
      // Do not leave an unusable pending order behind if Razorpay did not accept it.
      await dbRun("DELETE FROM orders WHERE id = ?", orderId);
      return fail(
        err instanceof Error ? err.message : "Could not start online payment. Please try again or choose another payment method.",
        502
      );
    }
  }

  // Offline payment orders: send the customer confirmation and the admin alert.
  try {
    await notifyOrderPlaced(orderId, new URL(req.url).origin);
  } catch (err) {
    console.error("Order notification failed:", err);
  }

  if (user) {
    await addNotification(user.id, `Order ${number} placed`, `We received your order of ₹${total.toFixed(0)}. Our team will confirm it shortly.`, `/order-confirmation/${number}`);
  }
  await logActivity(email, "place_order", `${number} · ₹${total.toFixed(0)}`);

  return ok({ order_number: number, subtotal, shipping, total }, 201);
}
