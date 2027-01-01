import assert from "node:assert/strict";
import { test } from "node:test";
import { applyFilters, filterHref, isFiltered, optionsIn, readFilters } from "./product-filters.ts";

const NONE = readFilters({});
const read = (href) => readFilters(Object.fromEntries(new URL(href, "http://x").searchParams));
let n = 0;
const piece = (over = {}) => {
  const { totals = [1e6], stock = totals.map(() => true), ...rest } = over;
  const sizes = totals.map((total, i) => ({ id: `${i}`, label: "", weight: null, inStock: stock[i], price: total ? { kind: "fixed", total } : { kind: "ask" } }));
  return {
    id: `p${++n}`, kind: "nhan", material: "bac", audiences: ["nu"], collectionIds: [], featured: false,
    createdAt: "2026-12-01T00:00:00Z", sizes, inStock: stock.some(Boolean), ...rest,
  };
};
const ids = (products, filters) => applyFilters(products, { ...NONE, ...filters }).items.map((p) => p.id);

test("an address nobody should have typed is an address without filters", () => {
  assert.deepEqual(readFilters({ gia: "abc", loai: "<script>", xem: "-5", cho: ["nu", "nam"], "chat-lieu": "toString", dip: "../x", nang: "3", "con-hang": "co", la: "1" }), NONE);
  assert.equal(NONE.shown, 24);
  assert.ok(!isFiltered(NONE));
  for (const [typed, shown] of [["30", 48], ["48", 48], ["99999", 240], ["0", 24], ["1e2", 24]]) assert.equal(readFilters({ xem: typed }).shown, shown, typed);
});

test("a link reads back as the filters it was made from", () => {
  const all = { ...NONE, kind: "lac-vong", material: "vang", audience: "tre-em", band: "duoi-2", weight: "2-5", collection: "tet-2027", inStock: true };
  assert.deepEqual(read(filterHref(NONE, all)), all);
  assert.equal(filterHref(all, { kind: undefined, material: undefined, audience: undefined, band: undefined, weight: undefined, collection: undefined, inStock: false }), "/san-pham");
  assert.equal(filterHref(NONE, { weight: "1-2" }, "/do-cuoi"), "/do-cuoi?nang=1-2");
  assert.equal(filterHref(NONE, {}, "/do-cuoi"), "/do-cuoi");
  assert.ok(isFiltered({ ...NONE, weight: "1-2" }));
  assert.deepEqual(read(filterHref({ ...all, shown: 72 }, { band: "2-5" })), { ...all, band: "2-5" }, "a new filter starts from the top");
  assert.equal(read(filterHref(all, { shown: 48 })).shown, 48);
});

test("filters work together", () => {
  const wanted = piece({ kind: "lac-vong", audiences: ["tre-em"], totals: [450000], collectionIds: ["c1"] });
  const others = [piece({ audiences: ["tre-em"] }), piece({ kind: "lac-vong" }), piece({ kind: "lac-vong", audiences: ["tre-em"], material: "nu-trang" }), piece({ kind: "lac-vong", audiences: ["tre-em"], totals: [3e6] })];
  assert.deepEqual(ids([...others, wanted], { kind: "lac-vong", material: "bac", audience: "tre-em", band: "duoi-2" }), [wanted.id]);
  assert.deepEqual(applyFilters([...others, wanted], { ...NONE, collection: "do-cuoi" }, "c1").items, [wanted]);
  assert.deepEqual(applyFilters([wanted], { ...NONE, collection: "khong-co" }).items, []);
});

test("gold is all three golds", () => {
  const golds = ["nhan-tron", "nu-trang", "vang-10k"].map((material) => piece({ material }));
  assert.deepEqual(ids([...golds, piece(), piece({ material: "khac" })], { material: "vang" }).sort(), golds.map((p) => p.id).sort());
});

test("a price band takes its lower end and leaves its upper", () => {
  const two = piece({ totals: [2e6] });
  assert.deepEqual(ids([two], { band: "duoi-2" }), []);
  assert.deepEqual(ids([two], { band: "2-5" }), [two.id]);
  assert.equal(ids([piece({ totals: [9e9] })], { band: "tu-15" }).length, 1);
});

test("of several sizes one in stock has to be in the band; of a piece sold out, any", () => {
  const sizes = piece({ totals: [1e6, 3e6], stock: [false, true] });
  assert.deepEqual(ids([sizes], { band: "duoi-2" }), []);
  assert.deepEqual(ids([sizes], { band: "2-5" }), [sizes.id]);
  assert.equal(ids([piece({ totals: [1e6], stock: [false] })], { band: "duoi-2" }).length, 1);
});

test("pieces without a price are in no band, and are counted when the rest fits", () => {
  const products = [piece({ totals: [0] }), piece({ totals: [0], kind: "kieng" }), piece()];
  const { items, unpriced } = applyFilters(products, { ...NONE, kind: "nhan", band: "duoi-2" });
  assert.deepEqual([items.length, unpriced], [1, 1]);
  assert.equal(applyFilters(products, NONE).unpriced, 0);
});

test("a weight band looks at the sizes in stock, and counts the pieces that have no weight", () => {
  const ring = (weights, stock) => { const p = piece({ totals: weights.map(() => 1e6), stock }); p.sizes.forEach((s, i) => { s.weight = weights[i]; }); return p; };
  const found = (p, weight) => applyFilters([p], { ...NONE, weight }).items.length;
  const two = ring([1, 2], [true, false]);
  assert.deepEqual([found(two, "1-2"), found(two, "2-5")], [1, 0]);
  assert.equal(found(ring([2], [false]), "2-5"), 1, "sold out: any size, to ask for one like it");
  assert.deepEqual([found(ring([5]), "2-5"), found(ring([5]), "tu-5"), found(ring([0.5]), "duoi-1")], [0, 1, 1]);
  const { items, unweighed } = applyFilters([ring([1]), piece(), piece({ kind: "kieng" })], { ...NONE, kind: "nhan", weight: "1-2" });
  assert.deepEqual([items.length, unweighed], [1, 1]);
  assert.equal(applyFilters([piece()], NONE).unweighed, 0);
});

test("in stock first, then featured, then new", () => {
  const old = piece({ createdAt: "2026-01-01T00:00:00Z" });
  const recent = piece();
  const featured = piece({ featured: true, createdAt: "2026-01-01T00:00:00Z" });
  const gone = piece({ featured: true, stock: [false] });
  assert.deepEqual(ids([gone, old, recent, featured], {}), [featured, recent, old, gone].map((p) => p.id));
  assert.deepEqual(ids([gone, old], { inStock: true }), [old.id]);
});

test("only what the shop has is offered as a choice", () => {
  assert.deepEqual(optionsIn([piece(), piece({ kind: "kieng", material: "nu-trang", audiences: ["tre-em", "nu"] })]), {
    kinds: ["nhan", "kieng"], materials: ["vang", "nu-trang", "bac"], audiences: ["nu", "tre-em"],
  });
  assert.deepEqual(optionsIn([]), { kinds: [], materials: [], audiences: [] });
});
