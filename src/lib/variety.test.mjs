import assert from "node:assert/strict";
import { test } from "node:test";
import { variety } from "./variety.ts";

let n = 0;
const some = (kind, count, over = {}) => Array.from({ length: count }, () => ({ id: `${kind}${++n}`, kind, inStock: true, ...over }));

test("one of each kind by turns, so that the tray does not fill with rings", () => {
  const { pieces, kinds, count } = variety([...some("nhan", 20), ...some("kieng", 2), ...some("bong-tai", 5), ...some("day-chuyen", 3, { inStock: false })]);
  assert.equal(count, 27);
  assert.equal(pieces.length, 18);
  assert.deepEqual(pieces.slice(0, 7).map((p) => p.kind), ["nhan", "bong-tai", "kieng", "nhan", "bong-tai", "kieng", "nhan"]);
  assert.equal(new Set(pieces).size, 18);
  assert.ok(pieces.every((p) => p.inStock));
  assert.deepEqual(kinds, [{ kind: "nhan", count: 20 }, { kind: "bong-tai", count: 5 }, { kind: "kieng", count: 2 }]);
});

test("a tray is always full: 18, 12 or 6, and with fewer there is none", () => {
  const filled = (count) => variety([...some("nhan", count - 1), ...some("kieng", 1)])?.pieces.length;
  assert.deepEqual([40, 18, 17, 12, 11, 6].map(filled), [18, 18, 12, 12, 6, 6]);
  assert.equal(filled(5), undefined);
  assert.equal(variety(some("nhan", 30)), null, "one kind is no variety");
  assert.equal(variety([]), null);
});
