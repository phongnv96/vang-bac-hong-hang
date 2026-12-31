import { readFile } from "node:fs/promises";
import path from "node:path";
import { CONTENT_TYPE, UPLOADS } from "@/lib/image-store";
import { IMAGE_NAME, type ImageType } from "@/lib/image-type";

/** Photographs on the disk of a development machine. In production they come from Vercel Blob. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const bytes = IMAGE_NAME.test(name) ? await readFile(path.join(UPLOADS, name)).catch(() => null) : null;
  if (!bytes) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": CONTENT_TYPE[name.split(".")[1] as ImageType],
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
