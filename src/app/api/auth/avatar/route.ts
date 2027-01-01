import crypto from "node:crypto";
import { getCurrentUser } from "@/lib/auth";
import { dbRun } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import { saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Upload failed. Please choose an image file.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return fail("Please choose an image file.");
  if (file.size === 0) return fail("The selected file is empty.");
  if (file.size > 2 * 1024 * 1024) return fail("Profile photo must be 2 MB or smaller.");
  const ext = ALLOWED[file.type];
  if (!ext) return fail("Use a JPG, PNG or WEBP image.");
  const filename = `avatar-${user.id}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}.${ext}`;
  await saveUpload(filename, new Uint8Array(await file.arrayBuffer()), file.type);
  const url = `/api/uploads/${filename}`;
  await dbRun("UPDATE users SET avatar = ? WHERE id = ?", url, user.id);
  return ok({ avatar: url }, 201);
}
