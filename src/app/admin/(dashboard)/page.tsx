import Link from "next/link";
import { Package, Tags, ShoppingCart, MessageSquareText, Users, Image as ImageIcon, ArrowRight, IndianRupee, AlertCircle } from "lucide-react";
import { dbGet } from "@/lib/db";
import { getEnquiries, getOrders } from "@/lib/queries";
import { formatDate, formatINR } from "@/lib/settings";

export const dynamic = "force-dynamic";

async function count(sql: string): Promise<number> {
  const row = await dbGet<{ c: number }>(sql);
  return Number(row?.c ?? 0);
}

export default async function AdminDashboardPage() {
  const [orders, enquiries, productCount, categoryCount, customerCount, bannerCount] = await Promise.all([
    getOrders(),
    getEnquiries(),
    count("SELECT COUNT(*) AS c FROM products"),
    count("SELECT COUNT(*) AS c FROM categories"),
    count("SELECT COUNT(*) AS c FROM users WHERE role = 'customer'"),
    count("SELECT COUNT(*) AS c FROM banners WHERE active = 1"),
  ]);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const newEnquiries = enquiries.filter((e) => e.status === "new").length;
  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);

  const stats = [
    { label: "Total revenue", value: formatINR(revenue), icon: IndianRupee, href: "/admin/orders", tone: "orange", note: `${orders.length} orders in total` },
    { label: "Orders to confirm", value: String(pendingOrders), icon: ShoppingCart, href: "/admin/orders", tone: "brown", note: `${orders.length} orders all time` },
    { label: "New enquiries", value: String(newEnquiries), icon: MessageSquareText, href: "/admin/enquiries", tone: "green", note: `${enquiries.length} enquiries in total` },
    { label: "Live products", value: String(productCount), icon: Package, href: "/admin/products", tone: "orange", note: `${categoryCount} categories` },
  ];

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Here is what is happening at ALL IN ONE today.</p>
        </div>
        <div className="admin-head-actions">
          <Link href="/admin/products/new" className="btn btn-primary">
            <Package size={16} /> Add product
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <Link href={s.href} key={s.label} className="stat-card">
            <span className={`stat-icon tone-${s.tone}`}>
              <s.icon size={21} />
            </span>
            <span className="stat-label">{s.label}</span>
            <strong className="stat-value">{s.value}</strong>
            <span className="stat-note">{s.note}</span>
          </Link>
        ))}
      </div>

      <div className="admin-two-col">
        <div className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Recent orders</h2>
              <p>Latest wholesale orders placed on the store.</p>
            </div>
            <Link href="/admin/orders" className="link-arrow">
              All orders <ArrowRight size={14} />
            </Link>
          </div>
          {orders.length === 0 ? (
            <AdminEmpty icon={<ShoppingCart size={24} />} title="No orders yet" text="New wholesale orders will show up here." />
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 6).map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link href="/admin/orders" className="table-strong">{o.order_number}</Link>
                      </td>
                      <td>{o.customer_name}</td>
                      <td>{formatDate(o.created_at)}</td>
                      <td className="table-strong">{formatINR(o.total)}</td>
                      <td>
                        <span className={`status-pill status-${o.status}`}>{o.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Latest enquiries</h2>
              <p>Customer questions and quote requests.</p>
            </div>
            <Link href="/admin/enquiries" className="link-arrow">
              All enquiries <ArrowRight size={14} />
            </Link>
          </div>
          {enquiries.length === 0 ? (
            <AdminEmpty icon={<MessageSquareText size={24} />} title="No enquiries yet" text="Messages from the contact form, product enquirers and chat will appear here." />
          ) : (
            <div className="admin-enquiry-list">
              {enquiries.slice(0, 5).map((e) => (
                <div key={e.id} className="admin-enquiry-row">
                  <div className="admin-enquiry-top">
                    <strong>{e.name}</strong>
                    <span className={`status-pill status-${e.status}`}>{e.status.replace("_", " ")}</span>
                  </div>
                  <p>{e.message.length > 110 ? `${e.message.slice(0, 110)}…` : e.message}</p>
                  <span className="admin-enquiry-meta">
                    {[e.phone, e.email].filter(Boolean).join(" · ")} · {formatDate(e.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="admin-quick-grid">
        <Link href="/admin/products/new" className="admin-quick-card">
          <span className="stat-icon tone-orange"><Package size={20} /></span>
          <div><strong>Add a product</strong><span>Create a listing, set price and upload photos</span></div>
          <ArrowRight size={17} />
        </Link>
        <Link href="/admin/categories" className="admin-quick-card">
          <span className="stat-icon tone-brown"><Tags size={20} /></span>
          <div><strong>Manage categories</strong><span>{categoryCount} categories with images</span></div>
          <ArrowRight size={17} />
        </Link>
        <Link href="/admin/banners" className="admin-quick-card">
          <span className="stat-icon tone-green"><ImageIcon size={20} /></span>
          <div><strong>Homepage banners</strong><span>{bannerCount} active slides in the hero</span></div>
          <ArrowRight size={17} />
        </Link>
        <Link href="/admin/users" className="admin-quick-card">
          <span className="stat-icon tone-orange"><Users size={20} /></span>
          <div><strong>Manage users</strong><span>{customerCount} customer accounts</span></div>
          <ArrowRight size={17} />
        </Link>
      </div>
    </>
  );
}

function AdminEmpty({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="admin-empty">
      <span className="empty-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
