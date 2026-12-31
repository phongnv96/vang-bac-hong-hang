import assert from "node:assert/strict";
import { readFile, unlink } from "node:fs/promises";
import { after, before, test } from "node:test";
import { priceOf, sellPrices } from "../src/lib/product-pricing.ts";
import { BASE, db, signIn } from "./session.mjs";

let admin;
before(async () => {
  admin = await signIn();
});
after(async () => {
  // Only what these tests made
  const { rows } = await db.query("SELECT id FROM products WHERE name LIKE $1", [`${MARK}%`]);
  for (const { id } of rows) {
    await api("PATCH", `/products/${id}`, { hidden: true });
    await api("DELETE", `/products/${id}`);
  }
  await db.query("DELETE FROM collections WHERE name LIKE $1 AND NOT builtin", [`${MARK}%`]);
  for (const url of uploaded) await unlink(new URL(`..${url.replace("/anh", "/uploads")}`, import.meta.url)).catch(() => {});
  await admin.end();
  await db.end();
});

/** In the name of every piece made here. */
const MARK = `Thử ${Date.now()}`;

async function api(method, path, body, cookie = admin.cookie) {
  const res = await fetch(`${BASE}/api/admin${path}`, {
    method,
    headers: { cookie, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const jpeg = await readFile(new URL("../public/home/tho-kim-hoan.jpg", import.meta.url));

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

const uploaded = [];
const photo = async () => {
  const { url } = await (await upload(jpeg)).json();
  uploaded.push(url);
  return url;
};
const size = (over = {}) => ({ label: "", quantity: 1, weight: 1.5, labour: 300000, price: null, ...over });
const piece = async (over = {}) => ({
  name: `${MARK} nhẫn`, kind: "nhan", material: "nu-trang", materialNote: "", audiences: ["nu"], pricing: "weight",
  stone: "", description: "", featured: false, collectionIds: [], updatedAt: null, images: [await photo()], sizes: [size()], ...over,
});
const read = async (id) => (await api("GET", "/products")).body.products.find((p) => p.id === id);
const create = async (over) => {
  const { status, body } = await api("POST", "/products", await piece(over));
  assert.equal(status, 201, JSON.stringify(body));
  return body.id;
};

test("nothing is written without a session", async () => {
  const id = await create();
  const before = await read(id);
  const sizeId = before.sizes[0].id;
  for (const [method, path, body] of [
    ["GET", "/products"], ["POST", "/products", await piece()], ["PUT", `/products/${id}`, await piece({ name: `${MARK} khác` })],
    ["PATCH", `/products/${id}`, { hidden: true }], ["DELETE", `/products/${id}`], ["POST", `/products/${id}/sold`, { sizeId }],
  ]) assert.equal((await api(method, path, body, "")).status, 401, `${method} ${path}`);
  assert.deepEqual(await read(id), before);
});

test("a piece reads back as it was posted, and again after an edit", async () => {
  const { rows } = await db.query("SELECT id FROM collections WHERE slug = 'do-cuoi'");
  const input = await piece({
    images: [await photo(), await photo()], audiences: ["nam", "tre-em"], collectionIds: [rows[0].id], featured: true,
    sizes: [size({ label: "12", quantity: 2, weight: 0.875 }), size({ label: "14", labour: 0 })],
  });
  const { body } = await api("POST", "/products", input);
  const saved = await read(body.id);
  const { code, hidden, createdAt, updatedAt } = saved;
  const sizes = input.sizes.map((s, i) => ({ id: saved.sizes[i].id, ...s }));
  assert.deepEqual(saved, { ...input, id: body.id, code, hidden, createdAt, updatedAt, sizes });
  assert.ok(code > 0 && !hidden && Date.parse(createdAt) > Date.now() - 60_000);

  const [first, second] = saved.sizes;
  const changed = { ...input, updatedAt, images: [input.images[1]], sizes: [second, size({ label: "16" }), { ...first, quantity: 9 }] };
  assert.equal((await api("PUT", `/products/${body.id}`, changed)).status, 200);
  const after = await read(body.id);
  assert.deepEqual(after.images, [input.images[1]]);
  assert.deepEqual(after.sizes.map((s) => [s.label, s.quantity]), [["14", 1], ["16", 1], ["12", 9]]);
  assert.equal(after.sizes[0].id, second.id);
  assert.equal(after.sizes[2].id, first.id);
  assert.equal((await fetch(BASE + input.images[0])).status, 404, "the photograph taken out is gone");
});

test("silver with a fixed price keeps its weight", async () => {
  const id = await create({ material: "bac", pricing: "fixed", sizes: [size({ labour: null, price: 350000 })] });
  assert.deepEqual((await read(id)).sizes.map((s) => [s.weight, s.price]), [[1.5, 350000]]);
});

test("a piece that could not be shown properly is refused", async () => {
  const many = await Promise.all(Array.from({ length: 7 }, photo));
  for (const [why, over] of Object.entries({
    "no photograph": { images: [] },
    "too many photographs": { images: many },
    "nobody it is for": { audiences: [] },
    "no name": { name: " " },
    "silver by weight": { material: "bac" },
    "no labour": { sizes: [size({ labour: null })] },
    "no weight": { sizes: [size({ weight: null })] },
    "fixed without a price": { pricing: "fixed" },
    "a photograph from elsewhere": { images: ["https://example.com/a.jpg"] },
    "sizes nobody can tell apart": { sizes: [size(), size()] },
    "stock below zero": { sizes: [size({ quantity: -1 })] },
    "a collection that is not there": { collectionIds: ["0b9f6a52-3c1e-4e0b-9a37-5d2f1c8e7a61"] },
  })) {
    const { status, body } = await api("POST", "/products", await piece(over));
    assert.equal(status, 400, why);
    assert.ok(body.error, why);
  }
  const { rows } = await db.query("SELECT url FROM product_images WHERE url = ANY($1)", [many]);
  assert.equal(rows.length, 0);
});

test("ten sales at once of the last three: three go through and the stock ends at zero", async () => {
  const id = await create({ sizes: [size({ quantity: 3 })] });
  const sizeId = (await read(id)).sizes[0].id;
  const results = await Promise.all(Array.from({ length: 10 }, () => api("POST", `/products/${id}/sold`, { sizeId })));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 200, 200, ...Array(7).fill(409)]);
  assert.equal((await read(id)).sizes[0].quantity, 0);
});

test("a piece on show cannot be deleted, a hidden one can", async () => {
  const id = await create();
  assert.equal((await api("DELETE", `/products/${id}`)).status, 409);
  assert.equal((await api("PATCH", `/products/${id}`, { hidden: true })).status, 200);
  const { images } = await read(id);
  assert.equal((await api("DELETE", `/products/${id}`)).status, 200);
  assert.equal(await read(id), undefined);
  assert.equal((await fetch(BASE + images[0])).status, 404);
  assert.equal((await api("PATCH", `/products/${id}`, { hidden: false })).status, 404);
  assert.equal((await api("DELETE", "/products/khong-phai-uuid")).status, 404);
});

test("what visitors are sent holds neither the stock, nor the labour, nor hidden pieces", async () => {
  const wedding = await db.query("SELECT id FROM collections WHERE slug = 'do-cuoi'");
  const shown = await create({ name: `${MARK} đang bày`, collectionIds: [wedding.rows[0].id], sizes: [size({ quantity: 91357, labour: 731951 })] });
  const hidden = await create({ name: `${MARK} đã giấu`, collectionIds: [wedding.rows[0].id] });
  await api("PATCH", `/products/${hidden}`, { hidden: true });
  const code = `HH-${String((await read(shown)).code).padStart(3, "0")}`;
  const hiddenCode = `HH-${String((await read(hidden)).code).padStart(3, "0")}`;
  for (const path of ["/san-pham", "/san-pham?loai=nhan", "/do-cuoi?loai=nhan", "/trang-suc-vang?loai=nhan", `/san-pham/${code}`]) {
    const html = await (await fetch(BASE + path)).text();
    assert.ok(html.includes(`${MARK} đang bày`), path);
    // As a number of its own: any four digits turn up in some photograph's name sooner or later
    for (const secret of [/(?<![\w-])91357(?![\w-])/, /quantity/, /đã giấu/, /labour/i, /731.?951/]) assert.doesNotMatch(html, secret, path);
  }
  assert.equal((await fetch(`${BASE}/san-pham/${hiddenCode}`)).status, 404);
});

const collection = (over = {}) => ({ name: `${MARK} bộ`, intro: "Một câu", coverUrl: null, startsOn: null, endsOn: null, productIds: [], ...over });
const readCollection = async (id) => (await api("GET", "/collections")).body.collections.find((c) => c.id === id);

test("a collection is made, changed and deleted, and its pieces stay", async () => {
  const [a, b] = [await create(), await create()];
  const cover = await photo();
  const made = await api("POST", "/collections", collection({ productIds: [a], startsOn: "2027-01-20", endsOn: "2027-02-10", coverUrl: cover }));
  assert.equal(made.status, 201, JSON.stringify(made.body));
  const { id } = made.body;
  const saved = await readCollection(id);
  assert.deepEqual([saved.startsOn, saved.endsOn, saved.coverUrl, saved.productIds, saved.builtin], ["2027-01-20", "2027-02-10", cover, [a], false]);
  assert.ok((await read(a)).collectionIds.includes(id));

  assert.equal((await api("PUT", `/collections/${id}`, collection({ name: `${MARK} tên khác`, productIds: [b] }))).status, 200);
  const changed = await readCollection(id);
  assert.deepEqual([changed.slug, changed.productIds, changed.startsOn], [saved.slug, [b], null], "its address does not change with its name");
  assert.equal((await fetch(BASE + cover)).status, 404, "the cover taken off is gone");

  const twin = await api("POST", "/collections", collection());
  assert.equal(twin.status, 201, "a second one of the same name gets an address of its own");
  assert.notEqual((await readCollection(twin.body.id)).slug, saved.slug);

  assert.equal((await api("DELETE", `/collections/${id}`)).status, 200);
  assert.ok(await read(b));
});

test("collections are refused without a session, with dates the wrong way round, and the built-in ones stay", async () => {
  for (const [method, path] of [["GET", ""], ["POST", ""]]) assert.equal((await api(method, `/collections${path}`, method === "POST" ? collection() : undefined, "")).status, 401);
  assert.equal((await api("POST", "/collections", collection({ startsOn: "2027-02-10", endsOn: "2027-01-20" }))).status, 400);
  assert.equal((await api("POST", "/collections", collection({ name: "" }))).status, 400);
  const builtin = (await api("GET", "/collections")).body.collections.find((c) => c.slug === "do-cuoi");
  assert.equal((await api("DELETE", `/collections/${builtin.id}`)).status, 409);
  assert.equal((await api("DELETE", `/collections/${builtin.id}`, undefined, "")).status, 401);
});

test("a collection in season leads the list, and its address shows only its pieces", async () => {
  const [inside, outside] = [await create({ name: `${MARK} trong bộ` }), await create({ name: `${MARK} ngoài bộ` })];
  const { body } = await api("POST", "/collections", collection({ name: `${MARK} mùa này`, productIds: [inside], endsOn: "2999-01-01" }));
  const { slug } = await readCollection(body.id);
  // Between tags: what is on the page, not what React keeps beside it while developing
  const page = async (path) => (await fetch(BASE + path)).text();
  assert.match(await page("/san-pham"), new RegExp(`>${MARK} mùa này<`));
  const own = await page(`/san-pham?dip=${slug}`);
  assert.match(own, new RegExp(`>${MARK} trong bộ<`));
  assert.doesNotMatch(own, new RegExp(`>${MARK} ngoài bộ<`));

  await api("PATCH", `/products/${inside}`, { hidden: true });
  assert.doesNotMatch(await page("/san-pham"), new RegExp(`>${MARK} mùa này<`), "nothing on show in it");
  assert.ok(outside);
});

test("the price a visitor reads is the one the owner was shown", async () => {
  const { prices } = await (await fetch(`${BASE}/api/prices`)).json();
  const sell = sellPrices(prices);
  const cases = [
    { material: "nu-trang", sizes: [size({ weight: 0.777, labour: 0 })] },
    { material: "vang-10k", sizes: [size({ weight: 2.055, labour: 123000 })] },
    { material: "nhan-tron", sizes: [size({ weight: 0.0005 * 1000, labour: 1 })] },
    { material: "bac", pricing: "fixed", sizes: [size({ labour: null, price: 350000 })] },
    { material: "nu-trang", pricing: "ask", sizes: [size({ labour: null })] },
  ];
  for (const over of cases) {
    const { code } = await read(await create(over));
    const html = await (await fetch(`${BASE}/san-pham/HH-${String(code).padStart(3, "0")}`)).text();
    const price = priceOf({ pricing: "weight", ...over }, over.sizes[0], sell);
    const said = price.kind === "ask" ? "Nhắn Zalo hỏi giá" : `${price.total.toLocaleString("vi-VN")}\u00a0đ`;
    assert.ok(html.includes(said), `${JSON.stringify(over)}: ${said}`);
  }
});

test("the home page always has its four doors", async () => {
  const html = await (await fetch(BASE)).text();
  for (const door of ["tich-tru", "do-cuoi", "trang-suc-vang", "trang-suc-bac"]) assert.ok(html.includes(`href="/${door}"`), door);
});

test("a sale made while the form was open is not undone by saving it", async () => {
  const id = await create({ sizes: [size({ quantity: 3 })] });
  const opened = await read(id);
  const [first] = opened.sizes;
  const save = (quantity) => api("PUT", `/products/${id}`, { ...opened, name: `${MARK} sửa tên`, sizes: [{ ...first, quantity, quantityWas: 3 }] });
  await api("POST", `/products/${id}/sold`, { sizeId: first.id });
  assert.equal((await save(3)).status, 200, "a sale is no conflict");
  assert.equal((await read(id)).sizes[0].quantity, 2);

  const again = await read(id);
  await api("POST", `/products/${id}/sold`, { sizeId: first.id });
  await api("PUT", `/products/${id}`, { ...again, sizes: [{ ...first, quantity: 7, quantityWas: 2 }] });
  assert.equal((await read(id)).sizes[0].quantity, 6, "five came in, one was sold");
});

test("a form opened before somebody else's change does not overwrite it", async () => {
  const id = await create();
  const opened = await read(id);
  assert.equal((await api("PUT", `/products/${id}`, { ...opened, name: `${MARK} mới hơn` })).status, 200);
  const late = await api("PUT", `/products/${id}`, { ...opened, name: `${MARK} cũ` });
  assert.equal(late.status, 409);
  assert.equal((await read(id)).name, `${MARK} mới hơn`);
});

test("posting again after a lost answer does not make a second piece", async () => {
  const body = await piece();
  const [a, b] = [await api("POST", "/products", body), await api("POST", "/products", { ...body, name: `${MARK} gửi lại` })];
  assert.equal(a.body.id, b.body.id);
  assert.equal((await read(a.body.id)).name, `${MARK} gửi lại`);
  assert.equal((await fetch(BASE + body.images[0])).status, 200);
});

test("a photograph goes only when nothing uses it any more", async () => {
  const shared = await photo();
  const [a, b] = [await create({ images: [await photo(), shared] }), await create({ images: [await photo(), shared] })];
  const { body } = await api("POST", "/collections", collection({ coverUrl: shared }));
  await api("PATCH", `/products/${a}`, { hidden: true });
  await api("DELETE", `/products/${a}`);
  assert.equal((await fetch(BASE + shared)).status, 200);
  const other = await read(b);
  await api("PUT", `/products/${b}`, { ...other, images: [other.images[0]] });
  assert.equal((await fetch(BASE + shared)).status, 200, "still a cover");
  await api("DELETE", `/collections/${body.id}`);
  assert.equal((await fetch(BASE + shared)).status, 404);
});

test("a link to a collection is introduced by its own name and picture", async () => {
  const cover = await photo();
  const { body } = await api("POST", "/collections", collection({ name: `${MARK} chia sẻ`, coverUrl: cover, productIds: [await create()] }));
  const { slug } = await readCollection(body.id);
  const og = async (path) => {
    const html = await (await fetch(BASE + path)).text();
    return (name) => html.match(new RegExp(`<meta property="og:${name}" content="([^"]*)"`))?.[1] ?? "";
  };
  const shared = await og(`/san-pham?dip=${slug}`);
  assert.match(shared("title"), new RegExp(`${MARK} chia sẻ`));
  assert.ok(shared("image").endsWith(cover), shared("image"));
  assert.ok(shared("url").endsWith(`/san-pham?dip=${slug}`), shared("url"));
  assert.match((await og("/san-pham"))("title"), /Trang sức tại tiệm/);
});
