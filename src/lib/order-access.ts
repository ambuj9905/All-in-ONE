import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { getCurrentUser } from "./auth";
import { tooMany } from "./rate-limit";
import type { Order } from "./types";

const last10 = (phone: string) => phone.replace(/\D/g, "").slice(-10);

export function orderAccess(orderNumber: string, phone: string) {
  return {
    name: `aio_o_${orderNumber}`,
    value: crypto.createHash("sha256").update(`${orderNumber}:${last10(phone)}`).digest("hex"),
  };
}

/** Admin, the signed-in owner, the browser that placed the order, or someone who knows its phone number. */
export async function canViewOrder(order: Order, phone?: string): Promise<boolean> {
  const user = await getCurrentUser();
  if (user && (user.role === "admin" || user.id === order.user_id)) return true;
  const access = orderAccess(order.order_number, order.phone);
  if ((await cookies()).get(access.name)?.value === access.value) return true;
  if (!phone) return false;
  const req = new Request("http://local", { headers: await headers() });
  if (await tooMany(req, "order-view", order.order_number)) return false;
  return last10(phone) === last10(order.phone);
}
