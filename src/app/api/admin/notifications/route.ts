import { requireAdmin } from "@/lib/auth";
import { dbAll, dbRun } from "@/lib/db";
import { fail, ok, num, readJson, str } from "@/lib/api";
import { logActivity } from "@/lib/otp";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  const body = await readJson(req);
  const title = str(body.title, 150);
  const text = str(body.body, 800);
  const link = str(body.link, 200);
  const userId = num(body.user_id, 0);
  if (title.length < 3) return fail("Please enter a notification title.");

  let ids: number[] = [];
  if (userId > 0) {
    const row = await dbAll<{ id: number }>("SELECT id FROM users WHERE id = ?", userId);
    ids = row.map((r) => Number(r.id));
  } else {
    const rows = await dbAll<{ id: number }>("SELECT id FROM users WHERE role = 'customer'");
    ids = rows.map((r) => Number(r.id));
  }
  if (ids.length === 0) return fail("No customers to notify.");
  for (const id of ids) {
    await dbRun("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)", id, title, text, link);
  }
  await logActivity(admin.email, "send_notification", `${title} → ${ids.length} customer(s)`);
  return ok({ sent: ids.length, message: `Notification sent to ${ids.length} customer(s).` }, 201);
}
