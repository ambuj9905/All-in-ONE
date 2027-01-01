import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSession, newToken } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const expectedState = jar.get("aio_oauth_state")?.value;
  const origin = process.env.NEXT_PUBLIC_SITE_URL || url.origin;

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(new URL("/login?error=google", req.url));
  }
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return NextResponse.redirect(new URL("/login?error=google", req.url));

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin.replace(/\/$/, "")}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) throw new Error("token exchange failed");
    const tokens = (await tokenRes.json()) as { access_token?: string };
    if (!tokens.access_token) throw new Error("missing access token");

    const infoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!infoRes.ok) throw new Error("userinfo failed");
    const info = (await infoRes.json()) as { email?: string; name?: string; email_verified?: boolean };
    if (!info.email || info.email_verified !== true) throw new Error("missing verified email");

    let user = await dbGet<{ id: number; role: string; email_verified?: number }>("SELECT id, role, email_verified FROM users WHERE email = ?", info.email.toLowerCase());
    if (user && !user.email_verified) {
      if (user.role !== "admin") {
        await dbRun("UPDATE users SET password_hash = '' WHERE id = ?", user.id);
        await dbRun("DELETE FROM sessions WHERE user_id = ?", user.id);
      }
      await dbRun("UPDATE users SET email_verified = 1 WHERE id = ?", user.id);
    }
    if (!user) {
      const result = await dbRun(
        "INSERT INTO users (name, email, phone, password_hash, role, provider, email_verified) VALUES (?, ?, '', ?, 'customer', 'google', 1)",
        info.name || info.email.split("@")[0],
        info.email.toLowerCase(),
        newToken()
      );
      user = { id: Number(result.lastInsertRowid), role: "customer" };
    }
    await createSession(user.id);
    jar.set("aio_oauth_state", "", { path: "/", maxAge: 0 });
    return NextResponse.redirect(new URL("/account", req.url));
  } catch {
    return NextResponse.redirect(new URL("/login?error=google", req.url));
  }
}
