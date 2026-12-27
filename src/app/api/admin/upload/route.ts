import crypto from "node:crypto";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/api";
import { saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Admin access required.", 403);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Upload failed. Please choose an image file.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return fail("Please choose an image file.");
  if (file.size === 0) return fail("The selected file is empty.");
  if (file.size > 5 * 1024 * 1024) return fail("Image must be 5 MB or smaller.");
  const ext = ALLOWED[file.type];
  if (!ext) return fail("Use a JPG, PNG, WEBP, GIF or AVIF image.");

  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  await saveUpload(filename, bytes, file.type);
  // Served by /api/uploads/[filename] so new files work without a server restart.
  return ok({ url: `/api/uploads/${filename}` }, 201);
}
