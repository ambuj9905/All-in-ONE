import { tooMany } from "@/lib/rate-limit";
import { fail, readJson, str } from "@/lib/api";

/**
 * Customer password sign-in is switched off. Customers sign in with an OTP on
 * mobile or email. Admin sign-in uses /api/admin/login and is unchanged.
 */
export async function POST(req: Request) {
  const body = await readJson(req);
  const identifier = str(body.identifier, 160).toLowerCase();
  if (identifier && (await tooMany(req, "login", identifier))) {
    return fail("Too many attempts. Please try again after 15 minutes.", 429);
  }
  return fail("Password sign-in is off. Please sign in with an OTP on your mobile or email.", 403);
}
