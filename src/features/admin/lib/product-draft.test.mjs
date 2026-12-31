import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyDraft, fromProduct, preview, toInput, usualPricing } from "./product-draft.ts";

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
  assert.equal(error({ sizes: [{ ...size, weight: "abc" }] }), "Chưa nhập trọng lượng");
  assert.equal(error({ sizes: [{ ...size, labour: "" }] }), "Chưa nhập tiền công, không lấy tiền công thì nhập 0");
  assert.equal(error({ pricing: "fixed" }), "Chưa nhập giá");
  assert.equal(error({ sizes: [size, size] }), "Mỗi cỡ cần một tên riêng");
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
  const draft = fromProduct({ ...input, id: "x", code: 1, hidden: false, createdAt: "", sizes: [{ ...input.sizes[0], id: "s" }] });
  assert.deepEqual(draft.sizes, [{ id: "s", label: "12", quantity: "2", weight: "0,875", labour: "1.500.000", price: "" }]);
  assert.deepEqual(toInput(draft, input.images).input, { ...input, sizes: [{ ...input.sizes[0], id: "s" }] });
});
