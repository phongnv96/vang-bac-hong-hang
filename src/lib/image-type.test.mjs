import assert from "node:assert/strict";
import { test } from "node:test";
import { imageType, isOwnImage } from "./image-type.ts";

const bytes = (...parts) => new Uint8Array(Buffer.concat(parts.map((p) => Buffer.from(p))));

test("a photograph is known by its bytes", () => {
  assert.equal(imageType(bytes([0xff, 0xd8, 0xff, 0xe0], "JFIF")), "jpg");
  assert.equal(imageType(bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "IHDR")), "png");
  assert.equal(imageType(bytes("RIFF", [1, 2, 3, 4], "WEBPVP8 ")), "webp");
});

test("anything else is refused, whatever its name says", () => {
  for (const text of ["<svg xmlns='http://www.w3.org/2000/svg'>", "GIF89a", "", "<!doctype html>", "RIFF1234WAVE"])
    assert.equal(imageType(bytes(text)), null, text);
});

test("only addresses the shop's own store gives out are taken", () => {
  const id = "0b9f6a52-3c1e-4e0b-9a37-5d2f1c8e7a61";
  assert.ok(isOwnImage(`/anh/${id}.jpg`));
  assert.ok(isOwnImage(`https://abc123.public.blob.vercel-storage.com/san-pham/${id}.webp`));
  for (const url of ["/anh/../.env.local", `/anh/${id}.svg`, "https://example.com/a.jpg", `https://evil.com/?.public.blob.vercel-storage.com/san-pham/${id}.jpg`, ""])
    assert.ok(!isOwnImage(url), url);
});
