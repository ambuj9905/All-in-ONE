import "server-only";
import crypto from "node:crypto";
import { dbGet, dbRun } from "./db";
import { sendEmail } from "./email";
import { SITE } from "./settings";

const OTP_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const RESEND_SECONDS = 45;

export type OtpPurpose = "signup" | "login" | "reset";
export type OtpChannel = "email" | "sms";

function hashOtp(target: string, code: string): string {
  return crypto.createHash("sha256").update(`${target.toLowerCase()}:${code}`).digest("hex");
}

function normalizeTarget(channel: OtpChannel, target: string): string {
  if (channel === "email") return target.trim().toLowerCase();
  const digits = target.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function isSmsEnabled(): boolean {
  return Boolean((process.env.FAST2SMS_API_KEY || "").trim());
}

async function sendSms(mobile: string, code: string): Promise<boolean> {
  const key = (process.env.FAST2SMS_API_KEY || "").trim();
  if (!key) return false;
  const digits = mobile.replace(/\D/g, "").slice(-10);
  try {
    const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: { authorization: key, "Content-Type": "application/json" },
      body: JSON.stringify({
        route: "q",
        message: `${code} is your ALL IN ONE verification code. Valid for ${OTP_MINUTES} minutes. Do not share it.`,
        language: "english",
        flash: 0,
        numbers: digits,
      }),
    });
    let data: { return?: boolean; message?: unknown } | null = null;
    try {
      data = (await res.json()) as { return?: boolean; message?: unknown };
    } catch {
      data = null;
    }
    if (!res.ok || data?.return !== true) {
      const detail = data && data.message !== undefined ? JSON.stringify(data.message).slice(0, 200) : "no body";
      console.error("SMS OTP failed:", res.status, detail);
      return false;
    }
    return true;
  } catch (err) {
    console.error("SMS OTP error:", err instanceof Error ? err.message : err);
    return false;
  }
}

async function sendOtpEmail(email: string, code: string, purpose: OtpPurpose): Promise<boolean> {
  const label =
    purpose === "signup"
      ? "Confirm your ALL IN ONE account"
      : purpose === "reset"
        ? "Reset your ALL IN ONE password"
        : "Your ALL IN ONE sign-in code";
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f1e7;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #eee6d8;border-radius:14px;overflow:hidden;">
    <div style="background:#3d2b1f;padding:18px 24px;color:#fff;font-size:19px;font-weight:800;">ALL IN ONE <span style="font-weight:400;color:#e9c9a8;">Wholesale Co.</span></div>
    <div style="padding:26px 24px;">
      <h1 style="margin:0 0 8px;font-size:20px;color:#3d2b1f;">${label}</h1>
      <p style="margin:0 0 16px;font-size:14.5px;color:#5c4738;line-height:1.6;">Use this code to continue. It is valid for ${OTP_MINUTES} minutes and works only once.</p>
      <div style="font-size:34px;font-weight:800;letter-spacing:10px;color:#dd6428;padding:14px 0;">${code}</div>
      <p style="margin:0;font-size:13px;color:#8a6f58;line-height:1.6;">If you did not ask for this code, ignore this email. Never share this code with anyone — ALL IN ONE staff will never ask you for it.</p>
    </div>
    <div style="background:#faf5ec;padding:14px 24px;font-size:12px;color:#8a6f58;border-top:1px solid #eee6d8;">${SITE.phone} · ${SITE.email}</div>
  </div></body></html>`;
  const text = `${label}\n\nYour code: ${code}\n\nValid for ${OTP_MINUTES} minutes. Do not share it with anyone.\n\nALL IN ONE Wholesale Co. · ${SITE.phone} · ${SITE.email}`;
  return sendEmail({ to: [email], subject: `${label} — code ${code}`, html, text });
}

export interface OtpSendResult {
  ok: boolean;
  channel?: OtpChannel;
  message: string;
  retryAfter?: number;
}

/** Creates and sends a fresh OTP. Rate-limited per target. */
export async function sendOtp(opts: {
  userId?: number | null;
  purpose: OtpPurpose;
  email?: string;
  phone?: string;
  /** Try this channel first. If it fails, the other available channel is used. */
  prefer?: "sms" | "email";
}): Promise<OtpSendResult> {
  const now = Date.now();
  const emailTarget = opts.email ? normalizeTarget("email", opts.email) : "";
  const phoneTarget = opts.phone && isSmsEnabled() ? normalizeTarget("sms", opts.phone) : "";
  const channels: { channel: OtpChannel; target: string }[] = [];
  if (opts.prefer === "sms") {
    if (phoneTarget) channels.push({ channel: "sms", target: phoneTarget });
    if (emailTarget) channels.push({ channel: "email", target: emailTarget });
  } else {
    if (emailTarget) channels.push({ channel: "email", target: emailTarget });
    if (phoneTarget) channels.push({ channel: "sms", target: phoneTarget });
  }
  if (channels.length === 0) {
    return {
      ok: false,
      message: "Mobile OTP is not available right now, and this account has no email. Please add an email or contact us on WhatsApp.",
    };
  }

  // Rate limit: one code per target in RESEND_SECONDS.
  for (const c of channels) {
    const recent = await dbGet<{ created_at: string }>(
      "SELECT created_at FROM otp_codes WHERE target = ? AND purpose = ? ORDER BY id DESC LIMIT 1",
      c.target,
      opts.purpose
    );
    if (recent) {
      const created = new Date(recent.created_at.includes("T") ? recent.created_at : recent.created_at.replace(" ", "T") + "Z").getTime();
      const wait = RESEND_SECONDS - Math.floor((now - created) / 1000);
      if (wait > 0) {
        return { ok: false, message: `Please wait ${wait} seconds, then ask for a new code.`, retryAfter: wait };
      }
    }
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const expires = new Date(now + OTP_MINUTES * 60 * 1000).toISOString();

  let sentChannel: OtpChannel | null = null;
  for (const c of channels) {
    if (c.channel === "email") {
      const okEmail = await sendOtpEmail(emailTarget, code, opts.purpose);
      if (okEmail) {
        sentChannel = "email";
        break;
      }
    } else if (phoneTarget) {
      const okSms = await sendSms(phoneTarget, code);
      if (okSms) {
        sentChannel = "sms";
        break;
      }
    }
  }
  if (!sentChannel) {
    return {
      ok: false,
      message: "We could not send the code. Please try again in a minute or use email OTP.",
    };
  }

  const target = sentChannel === "email" ? emailTarget : phoneTarget;
  await dbRun(
    "INSERT INTO otp_codes (user_id, channel, target, purpose, code_hash, expires_at) VALUES (?, ?, ?, ?, ?, ?)",
    opts.userId ?? null,
    sentChannel,
    target,
    opts.purpose,
    hashOtp(target, code),
    expires
  );
  const viaSms = sentChannel === "sms";
  return {
    ok: true,
    channel: sentChannel,
    message: viaSms
      ? `We sent a 6-digit code to your mobile number ending ${phoneTarget.slice(-4)}.`
      : `We emailed a 6-digit code to ${emailTarget}.`,
  };
}

export interface OtpVerifyResult {
  ok: boolean;
  userId?: number;
  channel?: OtpChannel;
  message: string;
}

/** Checks the newest unused code for this target and purpose. */
export async function verifyOtp(opts: {
  purpose: OtpPurpose;
  email?: string;
  phone?: string;
  code: string;
}): Promise<OtpVerifyResult> {
  const code = opts.code.replace(/\D/g, "");
  if (code.length !== 6) return { ok: false, message: "Enter the 6-digit code." };

  const targets: { target: string; channel: OtpChannel }[] = [];
  if (opts.email) targets.push({ target: normalizeTarget("email", opts.email), channel: "email" });
  if (opts.phone) targets.push({ target: normalizeTarget("sms", opts.phone), channel: "sms" });

  for (const t of targets) {
    const row = await dbGet<{
      id: number;
      user_id: number | null;
      code_hash: string;
      expires_at: string;
      attempts: number;
    }>(
      "SELECT id, user_id, code_hash, expires_at, attempts FROM otp_codes WHERE target = ? AND purpose = ? AND used = 0 ORDER BY id DESC LIMIT 1",
      t.target,
      opts.purpose
    );
    if (!row) continue;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      await dbRun("UPDATE otp_codes SET used = 1 WHERE id = ?", row.id);
      return { ok: false, message: "This code is expired. Please ask for a new code." };
    }
    if (Number(row.attempts) >= MAX_ATTEMPTS) {
      await dbRun("UPDATE otp_codes SET used = 1 WHERE id = ?", row.id);
      return { ok: false, message: "Too many wrong tries. Please ask for a new code." };
    }
    if (row.code_hash === hashOtp(t.target, code)) {
      await dbRun("UPDATE otp_codes SET used = 1 WHERE id = ?", row.id);
      return { ok: true, userId: row.user_id === null ? undefined : Number(row.user_id), channel: t.channel, message: "Code verified." };
    }
    await dbRun("UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?", row.id);
    return { ok: false, message: "Wrong code. Please check and try again." };
  }
  return { ok: false, message: "No code found. Please ask for a new code." };
}

/** Blocks OTP verification for a user's pending session helper: nothing extra needed. */
export async function logActivity(actor: string, action: string, detail = ""): Promise<void> {
  try {
    await dbRun("INSERT INTO activity_log (actor, action, detail) VALUES (?, ?, ?)", actor, action, detail);
  } catch {
    // activity log is best-effort
  }
}
