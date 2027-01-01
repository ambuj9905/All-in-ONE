import Link from "next/link";
import { Download, FileText, Users, ShoppingCart, MessageSquareText, Star, RotateCcw, IndianRupee } from "lucide-react";
import { dbGet } from "@/lib/db";
import { getOrders } from "@/lib/queries";
import { getActivity } from "@/lib/community";
import { formatDate, formatINR } from "@/lib/settings";

export const dynamic = "force-dynamic";

async function count(sql: string): Promise<number> {
  const row = await dbGet<{ c: number }>(sql);
  return Number(row?.c ?? 0);
}

const REPORTS = [
  { type: "orders", label: "Orders report", note: "Every order with customer, total, payment and status", icon: ShoppingCart },
  { type: "users", label: "Customers report", note: "Registered users, phone, role and join date", icon: Users },
  { type: "enquiries", label: "Enquiries report", note: "Contact form messages and product enquiries", icon: MessageSquareText },
  { type: "reviews", label: "Reviews report", note: "All reviews with rating and status", icon: Star },
  { type: "refunds", label: "Refund requests report", note: "Cancellation and refund requests", icon: RotateCcw },
  { type: "transactions", label: "Transactions report", note: "Payments received and pending", icon: IndianRupee },
];

export default async function AdminReportsPage() {
  const [orders, activity, userCount, orderCount, paidCount] = await Promise.all([
    getOrders(),
    getActivity(80),
    count("SELECT COUNT(*) AS c FROM users WHERE role = 'customer'"),
    count("SELECT COUNT(*) AS c FROM orders"),
    count("SELECT COUNT(*) AS c FROM orders WHERE payment_status = 'paid'"),
  ]);
  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Reports &amp; activity</h1>
          <p>Download data as CSV (opens in Excel / Google Sheets) and see recent website activity.</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card"><span className="stat-icon tone-orange"><IndianRupee size={21} /></span><span className="stat-label">Total revenue</span><strong className="stat-value">{formatINR(revenue)}</strong><span className="stat-note">{orderCount} orders all time</span></div>
        <div className="stat-card"><span className="stat-icon tone-brown"><ShoppingCart size={21} /></span><span className="stat-label">Orders</span><strong className="stat-value">{orderCount}</strong><span className="stat-note">{paidCount} paid online</span></div>
        <div className="stat-card"><span className="stat-icon tone-green"><Users size={21} /></span><span className="stat-label">Registered customers</span><strong className="stat-value">{userCount}</strong><span className="stat-note">Accounts with role customer</span></div>
      </div>

      <div className="admin-card">
        <div className="admin-card-head">
          <div><h2>Download reports</h2><p>Each file is a CSV that opens in Excel or Google Sheets.</p></div>
        </div>
        <div className="admin-quick-grid">
          {REPORTS.map((r) => (
            <a key={r.type} href={`/api/admin/reports?type=${r.type}`} className="admin-quick-card">
              <span className="stat-icon tone-orange"><r.icon size={20} /></span>
              <div><strong>{r.label}</strong><span>{r.note}</span></div>
              <Download size={17} />
            </a>
          ))}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-head">
          <div><h2>Recent website activity</h2><p>Latest signups, orders, reviews and admin actions.</p></div>
        </div>
        {activity.length === 0 ? (
          <div className="admin-empty"><span className="empty-icon"><FileText size={24} /></span><h3>No activity yet</h3><p>Actions on the site will be listed here.</p></div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead>
              <tbody>
                {activity.map((a) => (
                  <tr key={a.id}>
                    <td>{formatDate(a.created_at)}</td>
                    <td>{a.actor}</td>
                    <td><span className="status-pill status-confirmed">{a.action.replace(/_/g, " ")}</span></td>
                    <td>{a.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="form-note" style={{ marginTop: 12 }}>
        Need the live store? <Link href="/" target="_blank" className="link-arrow">Open store</Link>
      </p>
    </>
  );
}
