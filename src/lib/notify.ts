import "server-only";
import { sendEmail } from "./email";
import { SITE } from "./settings";

function adminRecipients(): string[] {
  const raw = (process.env.ADMIN_EMAIL || "").trim() || SITE.email;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));
}

/** Sends a simple plain-text-style email to the store admin. Best-effort. */
export async function notifyAdminEmail(subject: string, text: string, adminPath = "/admin"): Promise<boolean> {
  const to = adminRecipients();
  if (to.length === 0) return false;
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://all-in-one-wholesale-3d1635.freebuff.site").replace(/\/$/, "");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:20px;color:#3d2b1f;">
    <h1 style="font-size:18px;margin:0 0 10px;">${subject.replace(/</g, "&lt;")}</h1>
    <p style="font-size:14px;line-height:1.7;white-space:pre-line;">${text.replace(/</g, "&lt;")}</p>
    <p style="margin-top:18px;"><a href="${base}${adminPath}" style="background:#dd6428;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:700;">Open admin</a></p>
  </div>`;
  return sendEmail({ to, subject: `[ALL IN ONE] ${subject}`, html, text: `${text}\n\n${base}${adminPath}` });
}
