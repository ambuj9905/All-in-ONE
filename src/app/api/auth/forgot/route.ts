import { tooMany } from "@/lib/rate-limit";
import { dbGet, dbRun } from "@/lib/db";
import { fail, ok, readJson, str } from "@/lib/api";
import { hashToken, isValidEmail, newToken } from "@/lib/auth";
import { isEmailEnabled, sendEmail } from "@/lib/email";
import { SITE } from "@/lib/settings";

const GENERIC_MESSAGE = "If an account matches those details, a password reset link has been sent to the registered email address.";

export async function POST(req: Request) {
  const body = await readJson(req);
  const identifier = str(body.identifier, 160).toLowerCase();
  if (!identifier) return fail("Enter your registered email address or mobile number.");
  if (await tooMany(req, "forgot", identifier)) return fail("Too many attempts. Please try again after 15 minutes.", 429);

  let user: { id: number; email: string; name: string } | undefined;
  if (identifier.includes("@")) {
    if (!isValidEmail(identifier)) return fail("Enter a valid email address.");
    user = await dbGet<{ id: number; email: string; name: string }>("SELECT id, email, name FROM users WHERE email = ?", identifier);
  } else {
    const digits = identifier.replace(/\D/g, "");
    if (digits.length < 10) return fail("Enter a valid email address or 10-digit mobile number.");
    user = await dbGet<{ id: number; email: string; name: string }>(
      `SELECT id, email, name FROM users WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'(',''),')',''),'+','') LIKE ?`,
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

  const demoLinks = process.env.DEMO_RESET_LINKS === "true";
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === "production" ? "https://all-in-one-wholesale-3d1635.freebuff.site" : new URL(req.url).origin)).replace(/\/$/, "");
  let emailed = false;

  if (isEmailEnabled()) {
    emailed = await sendEmail({
      to: [user.email],
      subject: "Reset your ALL IN ONE password",
      html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#fff;border:1px solid #eee6d8;border-radius:14px;">
        <h1 style="font-size:20px;color:#3d2b1f;margin:0 0 10px;">Reset your password</h1>
        <p style="font-size:14.5px;color:#5c4738;line-height:1.6;">Hello ${user.name.split(" ")[0] || "there"},</p>
        <p style="font-size:14.5px;color:#5c4738;line-height:1.6;">Use this link to set a new ALL IN ONE password. It expires in 60 minutes and works once:</p>
        <p style="margin:18px 0;"><a href="${siteUrl}${resetUrl}" style="display:inline-block;background:#dd6428;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700;">Set a new password</a></p>
        <p style="font-size:13px;color:#8a6f58;line-height:1.6;">If you did not ask for this, you can ignore this email. Your password will not change.</p>
        <p style="font-size:13px;color:#8a6f58;margin-top:18px;">ALL IN ONE Wholesale Co. · ${SITE.phone} · ${SITE.email}</p>
      </div>`,
      text: `Hello,\n\nUse this link to set a new ALL IN ONE password. It expires in 60 minutes and works once:\n\n${siteUrl}${resetUrl}\n\nIf you did not ask for this, you can ignore this email.\n\nALL IN ONE Wholesale Co. · ${SITE.phone} · ${SITE.email}`,
    });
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
