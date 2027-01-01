"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MailCheck } from "lucide-react";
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

export default function LoginForm({ initialError = "", googleEnabled = false }: { initialError?: string; googleEnabled?: boolean }) {
  const router = useRouter();
  const { toast } = useStore();
  const [identifier, setIdentifier] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [otpSent, setOtpSent] = useState(false);
  const [otpIdentifier, setOtpIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [info, setInfo] = useState("");
  const [remember, setRemember] = useState(true);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), purpose: "login" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not send the code. Please try again.");
      setOtpIdentifier(identifier.trim());
      setOtpSent(true);
      setInfo(data.message || "We emailed you a 6-digit code.");
      toast("OTP sent to your email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: otpIdentifier, code, purpose: "login", remember }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not check the code. Please try again.");
      toast(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      router.push(data.user.role === "admin" ? "/admin" : "/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check the code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back to ALL IN ONE."
      text="Sign in with your email. We send a 6-digit code to your inbox. No password needed."
      points={["All your wholesale orders in one place", "Faster checkout with saved details", "Save products to your wishlist"]}
      image="/images/catalogue/1200-ml-tumbler.webp"
    >
      <h1>Sign in</h1>
      <p>Enter your email. We send a 6-digit code to your inbox.</p>
      {initialError && !otpSent && <p className="form-error" style={{ marginBottom: 12 }}>{initialError}</p>}

      {!otpSent && (
        <form className="auth-form" onSubmit={sendCode}>
          <label className="field">
            <span>Email address</span>
            <input
              required
              type="email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@business.com"
              autoComplete="email"
            />
          </label>
          <p className="form-note">We email a 6-digit code. It works for 10 minutes and only once.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            <MailCheck size={15} /> {busy ? "Sending…" : "Send OTP"}
          </button>
        </form>
      )}

      {otpSent && (
        <form className="auth-form" onSubmit={verifyCode}>
          {info && <p className="form-success">{info}</p>}
          <label className="field">
            <span>6-digit code sent to {otpIdentifier}</span>
            <input
              required
              className="otp-input"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="••••••"
              inputMode="numeric"
              autoComplete="one-time-code"
            />
          </label>
          <label className="check-line">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me for 30 days
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block" type="submit" disabled={busy || code.length !== 6}>
            {busy ? "Checking…" : "Verify & sign in"} <ArrowRight size={15} />
          </button>
          <button
            type="button"
            className="btn btn-outline btn-block btn-sm"
            onClick={() => {
              setOtpSent(false);
              setCode("");
              setError("");
              setInfo("");
            }}
          >
            Use a different email
          </button>
        </form>
      )}

      {googleEnabled && (
        <>
          <div className="divider">or continue with</div>
          <a href="/api/auth/google" className="google-btn">
            <GoogleIcon /> Continue with Google
          </a>
        </>
      )}
      <p className="auth-switch">
        New to ALL IN ONE? <Link href="/signup">Create an account</Link>
      </p>
    </AuthShell>
  );
}
