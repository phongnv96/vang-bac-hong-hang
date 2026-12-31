import assert from "node:assert/strict";
import { readFile, unlink } from "node:fs/promises";
import { after, before, test } from "node:test";
import { BASE, db, signIn } from "./session.mjs";

let admin;
before(async () => {
  admin = await signIn();
});
after(async () => {
  await admin.end();
  await db.end();
});

const jpeg = await readFile(new URL("../public/home/nhan-vang.jpg", import.meta.url));

function upload(bytes, { cookie = admin.cookie, name = "a.jpg" } = {}) {
  const body = new FormData();
  body.set("file", new File([bytes], name, { type: "image/jpeg" }));
  return fetch(`${BASE}/api/admin/images`, { method: "POST", body, headers: { cookie } });
}

test("a photograph is stored for the owner and comes back as it was", async () => {
  const res = await upload(jpeg);
  assert.equal(res.status, 201);
  const { url } = await res.json();
  const back = await fetch(BASE + url);
  assert.equal(back.headers.get("content-type"), "image/jpeg");
  assert.deepEqual(Buffer.from(await back.arrayBuffer()), jpeg);
  await unlink(new URL(`../uploads/${url.split("/").pop()}`, import.meta.url));
});

test("uploads are refused without a session, when too large, and when not a photograph", async () => {
  assert.equal((await upload(jpeg, { cookie: "" })).status, 401);
  assert.equal((await upload(Buffer.concat([jpeg, Buffer.alloc(4 * 1024 * 1024)]))).status, 413);
  assert.equal((await upload("<svg onload='alert(1)'>")).status, 415);
});

test("the photo address serves nothing but photographs", async () => {
  for (const name of ["..%2F.env.local", "x.jpg", "0b9f6a52-3c1e-4e0b-9a37-5d2f1c8e7a61.jpg"])
    assert.equal((await fetch(`${BASE}/anh/${name}`)).status, 404, name);
});
