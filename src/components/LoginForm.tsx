"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, MailCheck } from "lucide-react";
import AuthShell from "./AuthShell";
import { useStore } from "./StoreProvider";

export default function LoginForm({ initialError = "" }: { initialError?: string }) {
  const router = useRouter();
  const { toast } = useStore();
  const [mode, setMode] = useState<"password" | "otp">("password");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  // OTP mode
  const [otpSent, setOtpSent] = useState(false);
  const [otpIdentifier, setOtpIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [info, setInfo] = useState("");

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password, remember }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Sign in failed.");
      toast(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      router.push(data.user.role === "admin" ? "/admin" : "/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, purpose: "login" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not send the code.");
      setOtpIdentifier(identifier.trim().toLowerCase());
      setOtpSent(true);
      setInfo(data.message || "We sent you a 6-digit code.");
      toast("Code sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the code.");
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
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not verify the code.");
      toast(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      router.push(data.user.role === "admin" ? "/admin" : "/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify the code.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back to ALL IN ONE."
      text="Sign in to track orders, save your favourite products and reorder your bestsellers in a few clicks."
      points={["See all your wholesale orders in one place", "Faster checkout with saved details", "Save products to your wishlist"]}
      image="/images/catalogue/1200-ml-tumbler.webp"
    >
      <h1>Sign in</h1>
      <p>Use your password, or get a one-time code on your email or mobile.</p>
      <div className="auth-tabs" role="tablist" aria-label="Sign in method" style={{ display: "flex", gap: 8, margin: "4px 0 16px" }}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "password"}
          className={`btn btn-sm ${mode === "password" ? "btn-primary" : "btn-outline"}`}
          onClick={() => {
            setMode("password");
            setError("");
          }}
        >
          Password
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "otp"}
          className={`btn btn-sm ${mode === "otp" ? "btn-primary" : "btn-outline"}`}
          onClick={() => {
            setMode("otp");
            setError("");
          }}
        >
          OTP on email / mobile
        </button>
      </div>
      {initialError && <p className="form-error" style={{ marginBottom: 14 }}>{initialError}</p>}

      {mode === "password" && (
        <form className="auth-form" onSubmit={submitPassword}>
          <label className="field">
            <span>Email or mobile number</span>
            <input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@business.com or 91628 19305"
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
          <div className="auth-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "var(--muted)" }}>
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} style={{ accentColor: "var(--orange)" }} />
              Remember me for 30 days
            </label>
            <Link href="/forgot-password">Forgot password?</Link>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"} <ArrowRight size={17} />
          </button>
        </form>
      )}

      {mode === "otp" && !otpSent && (
        <form className="auth-form" onSubmit={sendCode}>
          <label className="field">
            <span>Email or mobile number</span>
            <input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@business.com or 91628 19305"
              autoComplete="username"
            />
          </label>
          <p className="form-note">We will send a 6-digit code. It works for 10 minutes and only once.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
            <MailCheck size={17} /> {busy ? "Sending…" : "Send code"}
          </button>
        </form>
      )}

      {mode === "otp" && otpSent && (
        <form className="auth-form" onSubmit={verifyCode}>
          {info && <p className="form-success">{info}</p>}
          <label className="field">
            <span>6-digit code sent to {otpIdentifier}</span>
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="••••••"
              inputMode="numeric"
              autoComplete="one-time-code"
              style={{ letterSpacing: 8, fontSize: 20, fontWeight: 700 }}
            />
          </label>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "var(--muted)" }}>
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} style={{ accentColor: "var(--orange)" }} />
            Remember me for 30 days
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy || code.length !== 6}>
            {busy ? "Checking…" : "Verify & sign in"} <ArrowRight size={17} />
          </button>
          <button
            type="button"
            className="btn btn-outline btn-block"
            onClick={() => {
              setOtpSent(false);
              setCode("");
              setError("");
              setInfo("");
            }}
          >
            Use a different email or mobile
          </button>
        </form>
      )}

      <div className="divider">or continue with</div>
      <a href="/api/auth/google" className="google-btn">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.3-.4-3.5z" />
        </svg>
        Continue with Google
      </a>
      <p className="auth-switch">
        New to ALL IN ONE? <Link href="/signup">Create a wholesale account</Link>
      </p>
    </AuthShell>
  );
}
