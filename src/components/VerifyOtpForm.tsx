"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MailCheck } from "lucide-react";
import AuthShell from "./AuthShell";
import { useStore } from "./StoreProvider";

export default function VerifyOtpForm({
  initialIdentifier = "",
  purpose = "signup",
  initialMessage = "",
}: {
  initialIdentifier?: string;
  purpose?: "signup" | "login";
  initialMessage?: string;
}) {
  const router = useRouter();
  const { toast } = useStore();
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(initialMessage);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), code, purpose, remember: true }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not check the code. Please try again.");
      toast(`Welcome to ALL IN ONE, ${data.user.name.split(" ")[0]}!`);
      router.push(data.user.role === "admin" ? "/admin" : "/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check the code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setSending(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), purpose }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not send a new code. Please try again.");
      setMessage(data.message || "A new code has been sent.");
      toast("New code sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send a new code. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <AuthShell
      title="One quick step to confirm it is you."
      text="We email a 6-digit code to your email address so every account is real and safe."
      points={["Code valid for 10 minutes", "Works only once", "Never share your code with anyone"]}
      image="/images/catalogue/swastik-diya-gold-silver-german-silver.webp"
    >
      <h1>{purpose === "signup" ? "Verify your account" : "Verify your sign-in"}</h1>
      <p>Enter the 6-digit code we emailed you. Check your inbox and spam folder.</p>
      <form className="auth-form" onSubmit={verify}>
        <label className="field">
          <span>Email address</span>
          <input
            required
            type="email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@business.com"
            autoComplete="username"
          />
        </label>
        <label className="field">
          <span>6-digit code</span>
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
        {message && <p className="form-success">{message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-block" type="submit" disabled={busy || code.length !== 6}>
          {busy ? "Checking…" : "Verify & continue"} <ArrowRight size={15} />
        </button>
        <button type="button" className="btn btn-outline btn-block btn-sm" onClick={resend} disabled={sending}>
          <MailCheck size={15} /> {sending ? "Sending…" : "Send a new code"}
        </button>
      </form>
      <p className="auth-switch">
        Wrong details? <Link href="/signup">Create the account again</Link> or <Link href="/login">sign in</Link>.
      </p>
    </AuthShell>
  );
}
