"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import AuthShell from "./AuthShell";
import { useStore } from "./StoreProvider";

export default function SignupForm() {
  const router = useRouter();
  const { toast } = useStore();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [agree, setAgree] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("The two passwords do not match.");
      return;
    }
    if (!agree) {
      setError("Please accept the Terms & Conditions and Privacy Policy.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not create your account.");
      toast(data.otp_sent ? "Account created. Enter the code we emailed you." : "Account created.");
      router.push(`/verify-otp?email=${encodeURIComponent(form.email.trim().toLowerCase())}&purpose=signup`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Your wholesale account, in two minutes."
      text="Create a free account to order online, save your favourite products and keep every invoice and order in one place."
      points={["Free to join — no membership fee", "MOQ shown on every product", "Order online and get a GST invoice"]}
      image="/images/catalogue/888-solar-light.webp"
    >
      <h1>Create your account</h1>
      <p>Sign up with your email and mobile number. It takes less than two minutes.</p>
      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span>Full name *</span>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" autoComplete="name" />
        </label>
        <label className="field">
          <span>Email address *</span>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@business.com"
            autoComplete="email"
          />
        </label>
        <label className="field">
          <span>Mobile number *</span>
          <input
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 91628 19305"
            autoComplete="tel"
            inputMode="tel"
          />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Password *</span>
            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
            />
          </label>
          <label className="field">
            <span>Confirm password *</span>
            <input
              required
              type="password"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              placeholder="Repeat password"
              autoComplete="new-password"
            />
          </label>
        </div>
        <p className="form-note">Use at least 8 characters with one letter and one number.</p>
        <p className="form-note">We will email you a 6-digit code to verify your account.</p>
        <label style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: 12.5, color: "var(--muted)", lineHeight: 1.55 }}>
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 3, accentColor: "var(--orange)" }} />
          <span>
            I agree to the <Link href="/terms" style={{ color: "var(--orange-dark)", fontWeight: 700 }}>Terms &amp; Conditions</Link> and{" "}
            <Link href="/privacy-policy" style={{ color: "var(--orange-dark)", fontWeight: 700 }}>Privacy Policy</Link>.
          </span>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
          {busy ? "Creating account…" : "Create account"} <ArrowRight size={17} />
        </button>
      </form>
      <div className="divider">or sign up with</div>
      <a href="/api/auth/google" className="google-btn">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8L6.2 33C9.6 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.3-.4-3.5z" />
        </svg>
        Continue with Google
      </a>
      <p className="auth-switch">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}
