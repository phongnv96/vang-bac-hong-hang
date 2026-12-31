import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import type { ImageType } from "@/lib/image-type";

export const UPLOADS = path.join(process.cwd(), "uploads");
export const CONTENT_TYPE: Record<ImageType, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** On the disk while developing; in Vercel Blob where BLOB_READ_WRITE_TOKEN is set. Returns the address. */
export async function storeImage(bytes: Uint8Array, type: ImageType): Promise<string> {
  const name = `${randomUUID()}.${type}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { url } = await put(`san-pham/${name}`, Buffer.from(bytes), {
      access: "public",
      contentType: CONTENT_TYPE[type],
      addRandomSuffix: false,
    });
    return url;
  }
  // Vercel's disk forgets: the photograph would be gone after a while
  if (process.env.VERCEL) throw new Error("BLOB_READ_WRITE_TOKEN is required to store photographs.");
  await mkdir(UPLOADS, { recursive: true });
  await writeFile(path.join(UPLOADS, name), bytes);
  return `/anh/${name}`;
}

export async function removeImage(url: string): Promise<void> {
  if (url.startsWith("https://")) await del(url);
  else await unlink(path.join(UPLOADS, path.basename(url)));
}

/** After a save. A photograph that stays behind costs a little space; a failed save would cost the owner their work. */
export async function dropImages(urls: string[]): Promise<void> {
  for (const result of await Promise.allSettled(urls.map(removeImage)))
    if (result.status === "rejected") console.error("[image-store] photograph not removed:", result.reason);
}
