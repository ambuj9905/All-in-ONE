"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Trash2, Users, ShieldCheck, UserRound } from "lucide-react";
import type { User } from "@/lib/types";
import { formatDate } from "@/lib/settings";

export default function AdminUsersClient({ users, currentAdminId }: { users: User[]; currentAdminId: number }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q);
    return matchQ && (!roleFilter || u.role === roleFilter);
  });

  async function changeRole(user: User, role: string) {
    setBusyId(user.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not update the user.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the user.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(user: User) {
    if (!window.confirm(`Delete the account for ${user.name} (${user.email})? Their orders will stay on record.`)) return;
    setBusyId(user.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not delete the user.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the user.");
    } finally {
      setBusyId(null);
    }
  }

  const customerCount = users.filter((u) => u.role === "customer").length;
  const adminCount = users.filter((u) => u.role === "admin").length;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Users</h1>
          <p>{users.length} accounts — {customerCount} customers and {adminCount} administrators.</p>
        </div>
      </div>

      {error && <p className="form-error" style={{ marginBottom: 16 }}>{error}</p>}

      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users by name, email, phone…" aria-label="Search users" />
          </div>
          <select className="select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role">
            <option value="">All roles ({users.length})</option>
            <option value="customer">Customers ({customerCount})</option>
            <option value="admin">Administrators ({adminCount})</option>
          </select>
        </div>
      </div>

      <div className="admin-card">
        {filtered.length === 0 ? (
          <div className="admin-empty">
            <span className="empty-icon"><Users size={26} /></span>
            <h3>No users found</h3>
            <p>Try a different search term or role filter.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Phone</th>
                  <th>Sign-in method</th>
                  <th>Joined</th>
                  <th>Role</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const isSelf = u.id === currentAdminId;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="table-product">
                          <span className="thumb-sm admin-user-avatar">{u.name.charAt(0).toUpperCase()}</span>
                          <div>
                            <strong>{u.name} {isSelf && <span className="badge badge-cream">You</span>}</strong>
                            <span>{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>{u.phone || "—"}</td>
                      <td>
                        <span className="table-inline">
                          {u.provider === "google" ? <ShieldCheck size={14} /> : <UserRound size={14} />} {u.provider === "google" ? "Google" : "Email & mobile"}
                        </span>
                      </td>
                      <td>{formatDate(u.created_at)}</td>
                      <td>
                        <select
                          className="select"
                          value={u.role}
                          onChange={(e) => changeRole(u, e.target.value)}
                          disabled={isSelf || busyId === u.id}
                          aria-label={`Role for ${u.name}`}
                        >
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-action danger"
                            onClick={() => remove(u)}
                            disabled={isSelf || busyId === u.id}
                            title={isSelf ? "You cannot delete your own account" : "Delete user"}
                            aria-label={`Delete ${u.name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
