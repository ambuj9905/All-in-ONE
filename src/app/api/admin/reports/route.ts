import { requireAdmin } from "@/lib/auth";
import { dbAll } from "@/lib/db";
import { fail } from "@/lib/api";

export const dynamic = "force-dynamic";

function csvEscape(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  return "\uFEFF" + [headers, ...rows].map((r) => r.map(csvEscape).join(",")).join("\r\n");
}

// Strip characters that could be used for spreadsheet formula injection.
function safe(value: unknown): unknown {
  if (typeof value !== "string") return value;
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const type = new URL(req.url).searchParams.get("type") || "orders";
  let csv = "";
  let filename = "report.csv";

  if (type === "orders") {
    const rows = await dbAll<Record<string, unknown>>("SELECT * FROM orders ORDER BY id DESC");
    csv = toCsv(
      ["Order number", "Date", "Customer", "Email", "Phone", "City", "State", "Pincode", "Subtotal", "Shipping", "Total", "Status", "Payment method", "Payment status", "Tracking number", "Courier"],
      rows.map((r) => [safe(r.order_number), r.created_at, safe(r.customer_name), safe(r.email), safe(r.phone), safe(r.city), safe(r.state), r.pincode, r.subtotal, r.shipping, r.total, r.status, r.payment_method, r.payment_status, r.tracking_number, r.courier_name])
    );
    filename = "orders-report.csv";
  } else if (type === "users") {
    const rows = await dbAll<Record<string, unknown>>("SELECT id, name, email, phone, role, provider, email_verified, created_at FROM users ORDER BY id DESC");
    csv = toCsv(
      ["ID", "Name", "Email", "Phone", "Role", "Sign-in method", "Email verified", "Joined"],
      rows.map((r) => [r.id, safe(r.name), safe(r.email), safe(r.phone), r.role, r.provider, Number(r.email_verified) ? "Yes" : "No", r.created_at])
    );
    filename = "customers-report.csv";
  } else if (type === "enquiries") {
    const rows = await dbAll<Record<string, unknown>>("SELECT * FROM enquiries ORDER BY id DESC");
    csv = toCsv(
      ["ID", "Date", "Name", "Email", "Phone", "Company", "Type", "Status", "Message"],
      rows.map((r) => [r.id, r.created_at, safe(r.name), safe(r.email), safe(r.phone), safe(r.company), r.type, r.status, safe(r.message)])
    );
    filename = "enquiries-report.csv";
  } else if (type === "reviews") {
    const rows = await dbAll<Record<string, unknown>>(
      "SELECT r.id, r.created_at, p.name AS product, r.name AS customer, r.rating, r.title, r.body, r.status FROM reviews r JOIN products p ON p.id = r.product_id ORDER BY r.id DESC"
    );
    csv = toCsv(
      ["ID", "Date", "Product", "Customer", "Rating", "Title", "Review", "Status"],
      rows.map((r) => [r.id, r.created_at, safe(r.product), safe(r.customer), r.rating, safe(r.title), safe(r.body), r.status])
    );
    filename = "reviews-report.csv";
  } else if (type === "refunds") {
    const rows = await dbAll<Record<string, unknown>>("SELECT * FROM refund_requests ORDER BY id DESC");
    csv = toCsv(
      ["ID", "Date", "Order", "Customer", "Email", "Phone", "Type", "Reason", "Details", "Status", "Admin note"],
      rows.map((r) => [r.id, r.created_at, r.order_number, safe(r.name), safe(r.email), safe(r.phone), r.kind, safe(r.reason), safe(r.details), r.status, safe(r.admin_note)])
    );
    filename = "refund-requests-report.csv";
  } else if (type === "transactions") {
    const rows = await dbAll<Record<string, unknown>>("SELECT order_number, created_at, customer_name, total, payment_method, payment_status, razorpay_payment_id, paid_at FROM orders ORDER BY id DESC");
    csv = toCsv(
      ["Order", "Date", "Customer", "Amount", "Method", "Payment status", "Payment ID", "Paid at"],
      rows.map((r) => [r.order_number, r.created_at, safe(r.customer_name), r.total, r.payment_method, r.payment_status, r.razorpay_payment_id, r.paid_at])
    );
    filename = "transactions-report.csv";
  } else {
    return fail("Unknown report type.");
  }

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
