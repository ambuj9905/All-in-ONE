import { getCurrentUser } from "@/lib/auth";
import { dbRun } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import { getNotifications, getUnreadNotificationCount } from "@/lib/community";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);
  const [notifications, unread] = await Promise.all([getNotifications(user.id), getUnreadNotificationCount(user.id)]);
  return ok({ notifications, unread });
}

export async function PATCH() {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);
  await dbRun("UPDATE notifications SET read_at = datetime('now') WHERE user_id = ? AND read_at = ''", user.id);
  return ok({ unread: 0 });
}
