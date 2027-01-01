"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  MessageSquareText,
  Image as ImageIcon,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Star,
  RotateCcw,
  Bell,
  FileBarChart,
} from "lucide-react";
import Logo from "./Logo";
import type { User } from "@/lib/types";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquareText },
  { href: "/admin/banners", label: "Homepage Banners", icon: ImageIcon },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/refunds", label: "Cancellations & Refunds", icon: RotateCcw },
  { href: "/admin/notifications", label: "Send Notifications", icon: Bell },
  { href: "/admin/reports", label: "Reports & Activity", icon: FileBarChart },
];

export default function AdminShell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-shell">
      {open && <div className="admin-sidebar-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`admin-sidebar ${open ? "is-open" : ""}`}>
        <div className="admin-brand">
          <Logo light />
          <button type="button" className="admin-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <span className="admin-side-label">Store management</span>
        <nav className="admin-nav" aria-label="Admin navigation">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={isActive(item.href, item.exact) ? "is-active" : ""}
              onClick={() => setOpen(false)}
            >
              <item.icon size={18} /> {item.label}
            </Link>
          ))}
        </nav>
        <div className="admin-side-foot">
          <div className="admin-user-chip">
            <span className="account-avatar" style={{ width: 36, height: 36, fontSize: 16 }}>
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <Link href="/" target="_blank" className="admin-side-link">
            <ExternalLink size={15} /> View store
          </Link>
          <button type="button" className="admin-side-link" onClick={logout} disabled={loggingOut}>
            <LogOut size={15} /> {loggingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="admin-menu-btn" onClick={() => setOpen(true)} aria-label="Open admin menu">
            <Menu size={21} />
          </button>
          <span className="admin-topbar-title">ALL IN ONE · Admin</span>
          <div className="admin-topbar-right">
            <Link href="/" target="_blank" className="btn btn-outline btn-sm">
              <ExternalLink size={14} /> View store
            </Link>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
