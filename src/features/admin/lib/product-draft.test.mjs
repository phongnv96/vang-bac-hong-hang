import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyDraft, fromProduct, keepUnfinished, preview, readUnfinished, toInput, usualPricing } from "./product-draft.ts";

const filled = (over = {}) => ({
  ...emptyDraft(), name: " Nhẫn trơn ", kind: "nhan", material: "nhan-tron", audiences: ["nu"], pricing: "weight",
  sizes: [{ label: "", quantity: "2", weight: "1,5", labour: "300.000", price: "" }], ...over,
});
const sell = { "nhan-tron": 10000000 };

test("what is typed becomes what is sent", () => {
  const { input } = toInput(filled(), ["/anh/a.jpg"]);
  assert.equal(input.name, "Nhẫn trơn");
  assert.deepEqual(input.images, ["/anh/a.jpg"]);
  assert.deepEqual(input.sizes, [{ label: "", quantity: 2, weight: 1.5, labour: 300000, price: null }]);
});

test("the first thing missing is named, in the order of the form", () => {
  const error = (over, images = ["/anh/a.jpg"]) => toInput(filled(over), images).error;
  assert.equal(error({}, []), "Chưa có ảnh");
  assert.equal(error({ name: " " }), "Chưa nhập tên món");
  assert.equal(error({ kind: null }), "Chưa chọn là món gì");
  assert.equal(error({ material: null }), "Chưa chọn chất liệu");
  assert.equal(error({ audiences: [] }), "Chưa chọn món này cho ai");
  const size = filled().sizes[0];
  assert.equal(error({ sizes: [{ ...size, quantity: "" }] }), "Chưa nhập số lượng");
  assert.equal(error({ sizes: [{ ...size, quantity: "1,5" }] }), "Số lượng phải là số nguyên");
  assert.equal(error({ sizes: [{ ...size, weight: "" }] }), "Chưa nhập trọng lượng");
  assert.equal(error({ sizes: [{ ...size, labour: "" }] }), "Chưa nhập tiền công, không lấy tiền công thì nhập 0");
  assert.equal(error({ pricing: "fixed" }), "Chưa nhập giá");
  assert.equal(error({ sizes: [size, size] }), "Mỗi cỡ cần một tên riêng");
});

test("a number that cannot be read is called that, not missing, and never dropped", () => {
  const error = (pricing, over) => toInput(filled({ pricing, sizes: [{ ...filled().sizes[0], ...over }] }), ["/anh/a.jpg"]).error;
  assert.equal(error("weight", { weight: "1 chỉ 5" }), "Trọng lượng chỉ ghi số, ví dụ 1,5");
  assert.equal(error("ask", { weight: "1,5 chỉ" }), "Trọng lượng chỉ ghi số, ví dụ 1,5");
  assert.equal(error("weight", { labour: "300k" }), "Tiền công chỉ ghi số, ví dụ 300.000");
  assert.equal(error("fixed", { price: "1,500,000" }), "Giá chỉ ghi số, ví dụ 1.500.000");
  assert.equal(error("ask", { weight: "" }), undefined);
});

test("a piece with a fixed price may say what it weighs", () => {
  const fixed = (weight) => toInput(filled({ pricing: "fixed", sizes: [{ ...filled().sizes[0], weight, price: "1.500.000" }] }), ["/anh/a.jpg"]);
  assert.deepEqual(fixed("1,5").input.sizes[0], { label: "", quantity: 2, weight: 1.5, labour: null, price: 1500000 });
  assert.equal(fixed("").input.sizes[0].weight, null);
  assert.equal(fixed("1 chỉ 5").error, "Trọng lượng chỉ ghi số, ví dụ 1,5");
});

test("every unfinished piece is kept on its own", () => {
  const store = new Map();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k),
    key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; },
  } });
  store.set("something-else", "{}");
  const work = (id, name) => ({ id, draft: filled({ name }), images: ["/anh/a.jpg"] });
  keepUnfinished(null, work(null, "món mới"));
  keepUnfinished("x", work("x", "đang sửa"));
  assert.deepEqual(readUnfinished().map((w) => [w.id, w.draft.name]), [[null, "món mới"], ["x", "đang sửa"]]);
  keepUnfinished("x", null);
  assert.deepEqual(readUnfinished(), [work(null, "món mới")]);
  store.set("hong-hang-product-draft:hong", "{");
  assert.equal(readUnfinished().length, 1, "one that cannot be read does not hide the others");
});

test("the owner sees the customer's price, or why there is none", () => {
  assert.deepEqual(preview(filled(), sell), { price: { kind: "weight", perChi: 10000000, gold: 15000000, labour: 300000, total: 15300000 }, several: false });
  assert.equal(preview(filled(), {}).reason, "Hôm nay chưa đăng giá Nhẫn Tròn");
  assert.equal(preview(filled({ sizes: [{ ...filled().sizes[0], weight: "" }] }), sell).reason, "Chưa nhập trọng lượng");
  assert.equal(preview(filled({ sizes: [{ ...filled().sizes[0], labour: "" }] }), sell).reason, "Chưa nhập tiền công");
  assert.equal(preview(filled({ pricing: "fixed" }), sell).reason, "Chưa nhập giá");
  assert.equal(preview(filled({ pricing: "ask" }), sell).reason, undefined);
});

test("gold goes by weight and the rest by a fixed price, unless the owner says otherwise", () => {
  assert.equal(usualPricing("nu-trang"), "weight");
  assert.equal(usualPricing("bac"), "fixed");
  assert.equal(usualPricing("khac"), "fixed");
});

test("a posted piece opens as it was typed", () => {
  const { input } = toInput(filled({ sizes: [{ label: "12", quantity: "2", weight: "0,875", labour: "1.500.000", price: "" }] }), ["/anh/a.jpg"]);
  const draft = fromProduct({ ...input, id: "x", code: 1, hidden: false, createdAt: "", updatedAt: "2026-12-31T00:00:00Z", sizes: [{ ...input.sizes[0], id: "s" }] });
  assert.deepEqual(draft.sizes, [{ id: "s", quantityWas: 2, label: "12", quantity: "2", weight: "0,875", labour: "1.500.000", price: "" }]);
  assert.deepEqual(toInput(draft, input.images).input, { ...input, updatedAt: "2026-12-31T00:00:00Z", sizes: [{ ...input.sizes[0], id: "s", quantityWas: 2 }] });
});
