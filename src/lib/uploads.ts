import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { cloudflareEnv } from "./db";

interface R2ObjectLike {
  arrayBuffer(): Promise<ArrayBuffer>;
}
interface R2BucketLike {
  put(key: string, value: Uint8Array, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(key: string): Promise<R2ObjectLike | null>;
}

async function bucket(): Promise<R2BucketLike | null> {
  const env = await cloudflareEnv();
  return (env?.FILES as R2BucketLike | undefined) ?? null;
}

/** Saves an uploaded image. Uses R2 on Sites hosting and the local disk on a VPS / dev machine. */
export async function saveUpload(filename: string, bytes: Uint8Array, contentType: string): Promise<void> {
  const r2 = await bucket();
  if (r2) {
    await r2.put(filename, bytes, { httpMetadata: { contentType } });
    return;
  }
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), bytes);
}

export async function readUpload(filename: string): Promise<ArrayBuffer | null> {
  const r2 = await bucket();
  if (r2) {
    const obj = await r2.get(filename);
    if (!obj) return null;
    return await obj.arrayBuffer();
  }
  try {
    const data = await fs.readFile(path.join(process.cwd(), "public", "uploads", filename));
    const copy = new Uint8Array(data.byteLength);
    copy.set(data);
    return copy.buffer;
  } catch {
    return null;
  }
}
