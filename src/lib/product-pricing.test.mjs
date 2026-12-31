import assert from "node:assert/strict";
import { test } from "node:test";
import { formatCode, formatWeight, lowest, parseCode, parseMoney, parseWeight, priceOf, sellPrices, weightText } from "./product-pricing.ts";

const gold = { pricing: "weight", material: "nu-trang" };
const sell = new Map([["nu-trang", 17300000]]);
const size = (weight, labour) => ({ weight, labour, price: null });

test("weight times today's price plus labour, and the parts add up", () => {
  assert.deepEqual(priceOf(gold, size(1.5, 300000), sell), {
    kind: "weight", perChi: 17300000, gold: 25950000, labour: 300000, total: 26250000,
  });
  const odd = priceOf(gold, size(0.777, 0), sell);
  assert.equal(odd.gold, 13442000); // 13.442.100, to the thousand
  assert.equal(odd.gold + odd.labour, odd.total);
});

test("anything missing means ask", () => {
  assert.deepEqual(priceOf(gold, size(1, 0), new Map()), { kind: "ask" });
  assert.deepEqual(priceOf(gold, size(1, 0), new Map([["nu-trang", 0]])), { kind: "ask" });
  assert.deepEqual(priceOf(gold, size(1, null), sell), { kind: "ask" });
  assert.deepEqual(priceOf(gold, size(null, 0), sell), { kind: "ask" });
  assert.deepEqual(priceOf({ pricing: "weight", material: "bac" }, size(1, 0), new Map([["bac", 1600000]])), { kind: "ask" });
  assert.deepEqual(priceOf({ pricing: "ask", material: "khac" }, size(1, 0), sell), { kind: "ask" });
});

test("a fixed price does not follow the gold price", () => {
  const silver = { pricing: "fixed", material: "bac" };
  assert.deepEqual(priceOf(silver, { weight: null, labour: null, price: 450000 }, sell), { kind: "fixed", total: 450000 });
  assert.deepEqual(priceOf(silver, { weight: null, labour: null, price: null }, sell), { kind: "ask" });
});

test("from: the cheapest size in stock, of all sizes when none is", () => {
  const s = (inStock, total) => ({ inStock, price: { kind: "fixed", total } });
  assert.deepEqual(lowest([s(false, 1), s(true, 3), s(true, 2)]), { price: { kind: "fixed", total: 2 }, several: true });
  assert.equal(lowest([s(false, 3), s(false, 2)]).price.total, 2);
  assert.equal(lowest([s(true, 5)]).several, false);
  assert.equal(lowest([s(true, 5), s(true, 5)]).several, false);
  assert.deepEqual(lowest([{ inStock: true, price: { kind: "ask" } }]), { price: { kind: "ask" }, several: false });
});

test("numbers as people here type them", () => {
  for (const [text, n] of [["1,5", 1.5], ["1.5", 1.5], ["0,777", 0.777], ["2", 2], [" 2 ", 2], ["", null], ["abc", null], ["0", null], ["-1", null], ["1,2,3", null]])
    assert.equal(parseWeight(text), n, text);
  for (const [text, n] of [["1.500.000", 1500000], ["1500000", 1500000], ["300.000 đ", 300000], ["0", 0], ["", null], ["liên hệ", null], ["-5", null]])
    assert.equal(parseMoney(text), n, text);
});

test("the gold is what a hand calculation gives, however the fraction is stored", () => {
  // Every weight to a thousandth of a chỉ against whole-number arithmetic, half a thousand rounding up
  for (const perChi of [17300000, 17400000, 7690000, 13390000, 16855000])
    for (let w = 1; w <= 20000; w++) {
      const exact = Number((BigInt(perChi) * BigInt(w) + 500000n) / 1000000n) * 1000;
      const { gold: got } = priceOf(gold, size(w / 1000, 0), new Map([["nu-trang", perChi]]));
      if (got !== exact) assert.fail(`${w / 1000} chỉ × ${perChi}: ${got}, by hand ${exact}`);
    }
});

test("a weight is kept to a thousandth, as the scale and the database have it", () => {
  assert.equal(parseWeight("1,0667"), 1.067);
  assert.equal(parseWeight("0,0004"), null);
});

test("codes", () => {
  assert.equal(formatCode(12), "HH-012");
  assert.equal(formatCode(1234), "HH-1234");
  for (const text of ["HH-012", "hh-12", "HH012"]) assert.equal(parseCode(text), 12);
  for (const text of ["nhan-kim-cuong-1", "HH-0", "HH-99999999999"]) assert.equal(parseCode(text), null);
});

test("the board's selling prices by material, only those that are prices", () => {
  const board = [
    { name: "Nhẫn Tròn", buy: "17.000.000", sell: "17.400.000" },
    { name: "Nữ Trang", buy: "16.800.000", sell: "" },
    { name: "Vàng Tây 10K", buy: "", sell: "Liên hệ" },
    { name: "Vàng lạ", buy: "", sell: "1.000.000" },
  ];
  assert.deepEqual([...sellPrices(board)], [["nhan-tron", 17400000]]);
});

test("the weight of a piece is that of its sizes in stock", () => {
  const of = (...sizes) => weightText({ inStock: sizes.some(([, inStock]) => inStock), sizes: sizes.map(([weight, inStock]) => ({ weight, inStock })) });
  assert.equal(formatWeight(1.5), "1,5 chỉ");
  assert.equal(of([1.5, true]), "1,5 chỉ");
  assert.equal(of([2, true], [1, true], [9, false]), "1 đến 2 chỉ");
  assert.equal(of([2, true], [2, true]), "2 chỉ");
  assert.equal(of([1, false], [2, false]), "1 đến 2 chỉ");
  assert.equal(of([null, true]), null);
  assert.equal(of([null, true], [2, false]), null);
});
