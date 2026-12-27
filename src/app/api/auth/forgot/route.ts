import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { hashToken, isValidEmail, newToken } from "@/lib/auth";

const GENERIC_MESSAGE = "If an account matches those details, a password reset link has been sent to the registered email address.";

function isLocalHost(host: string): boolean {
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
}

export async function POST(req: Request) {
  const body = await readJson(req);
  const identifier = str(body.identifier, 160).toLowerCase();
  if (!identifier) return fail("Enter your registered email address or mobile number.");

  let user: { id: number; email: string } | undefined;
  if (identifier.includes("@")) {
    if (!isValidEmail(identifier)) return fail("Enter a valid email address.");
    user = await dbGet<{ id: number; email: string }>("SELECT id, email FROM users WHERE email = ?", identifier);
  } else {
    const digits = identifier.replace(/\D/g, "");
    if (digits.length < 10) return fail("Enter a valid email address or 10-digit mobile number.");
    user = await dbGet<{ id: number; email: string }>(
      `SELECT id, email FROM users WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'(',''),')',''),'+','') LIKE ?`,
      `%${digits.slice(-10)}`
    );
  }

  // Always answer the same way so the endpoint cannot be used to discover accounts.
  if (!user) return ok({ sent: true, resetUrl: null, message: GENERIC_MESSAGE });

  const token = newToken();
  const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  await dbRun("UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0", user.id);
  await dbRun("INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)", user.id, hashToken(token), expires);
  const resetUrl = `/reset-password?token=${token}`;

  // Demo/local mode shows the link directly (no email provider connected).
  // Production sends it by email through Resend when RESEND_API_KEY is set.
  const demoLinks = process.env.DEMO_RESET_LINKS === "true" || isLocalHost(req.headers.get("host") || "");
  const apiKey = process.env.RESEND_API_KEY;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
  let emailed = false;

  if (apiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "ALL IN ONE <onboarding@resend.dev>",
          to: [user.email],
          subject: "Reset your ALL IN ONE password",
          text: `Hello,\n\nUse this link to set a new ALL IN ONE password. It expires in 60 minutes and works once:\n\n${siteUrl}${resetUrl}\n\nIf you did not ask for this, you can ignore this email.`,
        }),
      });
      emailed = res.ok;
    } catch {
      emailed = false;
    }
  }

  if (demoLinks && !emailed) {
    return ok({
      sent: true,
      resetUrl,
      message: "Your reset link is ready. It expires in 60 minutes and works once.",
      demo: true,
    });
  }

  return ok({ sent: true, resetUrl: null, message: GENERIC_MESSAGE });
}
