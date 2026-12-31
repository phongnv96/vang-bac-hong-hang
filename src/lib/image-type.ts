export type ImageType = "jpg" | "png" | "webp";

/** Looks at the bytes: a file name and a content type are whatever the sender says. */
export function imageType(bytes: Uint8Array): ImageType | null {
  const at = (start: number, text: string) => [...text].every((c, i) => bytes[start + i] === c.charCodeAt(0));
  if (at(0, "\xff\xd8\xff")) return "jpg";
  if (at(0, "\x89PNG\r\n\x1a\n")) return "png";
  if (at(0, "RIFF") && at(8, "WEBP")) return "webp";
  return null;
}

const NAME = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\\.(?:jpg|png|webp)";
export const IMAGE_NAME = new RegExp(`^${NAME}$`);
const OWN = new RegExp(`^(?:/anh|https://[a-z0-9]+\\.public\\.blob\\.vercel-storage\\.com/san-pham)/${NAME}$`);

/** An address given out by image-store.ts, and no other. */
export const isOwnImage = (url: string) => OWN.test(url);
