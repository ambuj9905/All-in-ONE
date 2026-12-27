"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowLeft, ShieldCheck, Eye, EyeOff } from "lucide-react";
import Logo from "./Logo";

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Sign in failed.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-wrap">
        <div className="admin-login-card">
          <div className="admin-login-head">
            <Logo />
            <span className="admin-badge">
              <ShieldCheck size={14} /> Secure admin area
            </span>
            <h1>Admin sign in</h1>
            <p>Manage products, orders, banners and customers for ALL IN ONE.</p>
          </div>
          <form className="auth-form" onSubmit={submit}>
            <label className="field">
              <span>Admin email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="allinonewholesale20@gmail.com"
                autoComplete="username"
              />
            </label>
            <label className="field">
              <span>Password</span>
              <span style={{ position: "relative", display: "block" }}>
                <input
                  required
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  style={{ paddingRight: 46 }}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Hide password" : "Show password"}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
              {busy ? "Signing in…" : "Sign in to dashboard"} <ArrowRight size={17} />
            </button>
          </form>
          <p className="auth-switch">
            <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ArrowLeft size={14} /> Back to ALL IN ONE store
            </Link>
          </p>
        </div>
        <div className="admin-login-side">
          <span className="eyebrow eyebrow-light">Store control room</span>
          <h2>Run your wholesale business from one place.</h2>
          <ul>
            <li>Add products and upload images</li>
            <li>Manage prices, categories and banners</li>
            <li>Track orders and reply to enquiries</li>
            <li>Manage customer accounts and roles</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
