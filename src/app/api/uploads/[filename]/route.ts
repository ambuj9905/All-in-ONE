import { NextResponse } from "next/server";
import { readUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export async function GET(_req: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif|avif)$/i.test(filename)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const ext = filename.split(".").pop()!.toLowerCase();
  const data = await readUpload(filename);
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(data, {
    status: 200,
    headers: {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Content-Length": String(data.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
