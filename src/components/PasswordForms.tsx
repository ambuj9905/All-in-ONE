"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, KeyRound, CheckCircle2 } from "lucide-react";
import AuthShell from "./AuthShell";

export function ForgotForm() {
  const [identifier, setIdentifier] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ message: string; resetUrl: string | null } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not create a reset link.");
      setResult({ message: data.message, resetUrl: data.resetUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create a reset link.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Forgot your password? It happens."
      text="Enter your registered email or mobile number and we will create a secure link so you can set a new password."
      points={["Reset links expire after 60 minutes", "One-time use for extra safety", "Your order history stays safe"]}
      image="/images/catalogue/888-solar-light.webp"
    >
      <h1>Reset your password</h1>
      <p>We will use your registered email address or mobile number to find your account.</p>
      {result ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <p className="form-success">{result.message}</p>
          {result.resetUrl ? (
            <>
              <Link href={result.resetUrl} className="btn btn-primary btn-block btn-lg">
                Open reset link <ArrowRight size={17} />
              </Link>
              <p className="form-note">
                Demo mode: the reset link is shown here because no email or SMS service is connected. In production, send
                this link by email or SMS. It expires in 60 minutes.
              </p>
            </>
          ) : (
            <p className="form-note">For your security, the link is not shown on screen. Open the email we sent to your registered address. It expires in 60 minutes. If nothing arrives, check your spam folder or contact support.</p>
          )}
          <button type="button" className="btn btn-outline btn-block" onClick={() => setResult(null)}>
            Try another email or mobile
          </button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          <label className="field">
            <span>Email address or mobile number</span>
            <input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@business.com or 90000 12345"
              autoComplete="username"
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
            {busy ? "Creating link…" : "Create reset link"} <KeyRound size={17} />
          </button>
        </form>
      )}
      <p className="auth-switch">
        <Link href="/login" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <ArrowLeft size={14} /> Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not reset your password.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset your password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Set a new password. Get back to business."
      text="Choose a strong password you have not used before. For safety, other devices will be signed out."
      points={["At least 8 characters", "Include one letter and one number", "Never share your password with anyone"]}
      image="/images/catalogue/1200-ml-tumbler.webp"
    >
      <h1>Choose a new password</h1>
      <p>Your reset link is valid for 60 minutes and works only once.</p>
      {!token ? (
        <p className="form-error">This reset link is incomplete. Please request a new one.</p>
      ) : done ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span className="success-ring" style={{ alignSelf: "flex-start" }}>
            <CheckCircle2 size={34} />
          </span>
          <p className="form-success">Your password has been updated. You can sign in with your new password now.</p>
          <Link href="/login" className="btn btn-primary btn-lg">
            Sign in <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          <label className="field">
            <span>New password *</span>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
            />
          </label>
          <label className="field">
            <span>Confirm new password *</span>
            <input
              required
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat new password"
              autoComplete="new-password"
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
            {busy ? "Updating password…" : "Update password"} <KeyRound size={17} />
          </button>
        </form>
      )}
      <p className="auth-switch">
        <Link href="/forgot-password">Request a new reset link</Link> · <Link href="/login">Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
