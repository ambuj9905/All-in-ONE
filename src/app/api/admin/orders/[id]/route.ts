import { requireAdmin } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { isHttpUrl, trackingUrlFor } from "@/lib/courier";
import { notifyOrderShipped } from "@/lib/email";

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

type OrderRow = {
  id: number;
  order_number: string;
  status: string;
  courier_name: string;
  tracking_number: string;
  tracking_url: string;
};

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const body = await readJson(req);
  const existing = await dbGet<OrderRow>(
    "SELECT id, order_number, status, courier_name, tracking_number, tracking_url FROM orders WHERE id = ?",
    id
  );
  if (!existing) return fail("Order not found.", 404);

  const hasStatus = body.status !== undefined && body.status !== null && body.status !== "";
  const hasTracking =
    body.courier_name !== undefined || body.tracking_number !== undefined || body.tracking_url !== undefined;

  let nextStatus = "";
  if (hasStatus) {
    nextStatus = str(body.status, 30);
    if (!STATUSES.includes(nextStatus)) return fail("Invalid order status.");
  }

  let trackingChanged = false;
  let newTrackingNumber = existing.tracking_number;

  if (hasTracking) {
    const courierName = str(body.courier_name, 60);
    const trackingNumber = str(body.tracking_number, 80);
    const customUrl = str(body.tracking_url, 500);

    if (trackingNumber.length === 1) return fail("Please enter a valid tracking number.");
    if (customUrl && !isHttpUrl(customUrl)) {
      return fail("Tracking link must start with http:// or https://");
    }

    // Compute the final tracking link: custom link if given, else the courier's public link.
    let trackingUrl = "";
    if (trackingNumber) {
      trackingUrl = trackingUrlFor(courierName, trackingNumber, customUrl);
      if (!trackingUrl) return fail("Could not build a tracking link. Please paste the courier tracking link.");
    }

    trackingChanged =
      courierName !== existing.courier_name ||
      trackingNumber !== existing.tracking_number ||
      trackingUrl !== existing.tracking_url;
    newTrackingNumber = trackingNumber;

    const res = await dbRun(
      `UPDATE orders
       SET courier_name = ?, tracking_number = ?, tracking_url = ?, courier_updated_at = datetime('now')
       WHERE id = ?`,
      trackingNumber ? courierName : "",
      trackingNumber,
      trackingUrl,
      id
    );
    if (Number(res.changes) === 0) return fail("Order not found.", 404);

    // If the tracking details changed, allow the shipping email to go out again.
    if (trackingChanged) {
      await dbRun("UPDATE orders SET shipped_email_at = '' WHERE id = ?", id);
    }

    // Saving a tracking number marks the order as shipped unless the order is already delivered or cancelled.
    if (trackingNumber && !hasStatus && existing.status !== "delivered" && existing.status !== "cancelled") {
      nextStatus = "shipped";
    }
  }

  if (hasStatus) {
    await dbRun("UPDATE orders SET status = ? WHERE id = ?", nextStatus, id);
  } else if (nextStatus) {
    await dbRun("UPDATE orders SET status = ? WHERE id = ?", nextStatus, id);
  }

  const finalStatus = hasStatus ? nextStatus : nextStatus || existing.status;

  // Email the customer the tracking details once per tracking update.
  if (
    hasTracking &&
    newTrackingNumber &&
    finalStatus !== "cancelled" &&
    (!hasStatus || finalStatus === "shipped" || finalStatus === "delivered")
  ) {
    try {
      await notifyOrderShipped(id, new URL(req.url).origin);
    } catch (err) {
      console.error("Shipping email failed:", err);
    }
  }

  return ok({ tracking_changed: trackingChanged, status: finalStatus });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const id = Number((await params).id);
  const res = await dbRun("DELETE FROM orders WHERE id = ?", id);
  if (Number(res.changes) === 0) return fail("Order not found.", 404);
  return ok({});
}
