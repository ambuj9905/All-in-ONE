"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import AuthShell from "./AuthShell";
import { useStore } from "./StoreProvider";

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  );
}

export default function SignupForm({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const router = useRouter();
  const { toast } = useStore();
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [agree, setAgree] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!agree) {
      setError("Please accept the Terms & Conditions and Privacy Policy.");
      return;
    }
    if (!form.email.trim()) {
      setError("Enter your email address to get the OTP.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, phone: form.phone, email: form.email }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not create your account. Please try again.");
      toast(data.message || "Account created. Check your email for the OTP.");
      router.push(
        `/verify-otp?identifier=${encodeURIComponent(data.identifier || form.email)}&purpose=signup&message=${encodeURIComponent(data.message || "")}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Your wholesale account, in two minutes."
      text="Create a free account with your mobile number and email. Verify your email with a one-time code and start ordering."
      points={["Free to join — no membership fee", "Order 1 piece or more", "Order online and get a GST invoice"]}
      image="/images/catalogue/888-solar-light.webp"
    >
      <h1>Create your account</h1>
      <p>Sign up with your mobile number and email. We send the OTP to your email.</p>
      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span>Full name *</span>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" autoComplete="name" />
        </label>
        <label className="field">
          <span>Mobile number *</span>
          <input
            required
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="10-digit mobile number"
            autoComplete="tel"
          />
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
        <p className="form-note">We email a 6-digit OTP to this address. Check your inbox and spam folder.</p>
        <label className="check-line">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>
            I agree to the <Link href="/terms">Terms &amp; Conditions</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.
          </span>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
          {busy ? "Sending OTP…" : "Send OTP & create account"} <ArrowRight size={15} />
        </button>
      </form>
      {googleEnabled && (
        <>
          <div className="divider">or sign up with</div>
          <a href="/api/auth/google" className="google-btn">
            <GoogleIcon /> Continue with Google
          </a>
        </>
      )}
      <p className="auth-switch">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}
