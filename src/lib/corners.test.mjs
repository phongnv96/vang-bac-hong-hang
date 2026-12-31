import assert from "node:assert/strict";
import { test } from "node:test";
import { answerOf, choicesOf, cornerFilters, CORNERS, doorsOf, groupsOf, inCorner, savings, takenApart } from "./corners.ts";
import { readFilters } from "./product-filters.ts";

const NONE = readFilters({});
let n = 0;
/** `sizes` as [weight, price, in stock]; a price of 0 is one to ask for */
const piece = (over = {}, sizes = [[null, 1e6, true]]) => {
  const made = sizes.map(([weight, total, inStock], i) => ({
    id: `${i}`, label: "", weight, inStock, price: total ? { kind: "fixed", total } : { kind: "ask" },
  }));
  return {
    id: `p${++n}`, kind: "nhan", material: "bac", audiences: ["nu"], collectionIds: [], featured: false,
    createdAt: "2026-12-01T00:00:00Z", sizes: made, inStock: made.some((s) => s.inStock), ...over,
  };
};
const ids = (pieces) => pieces.map((p) => p.id);
const answer = (id, pieces, more) => {
  const { answer, note } = answerOf(id, pieces, more);
  return note ? [answer, note] : [answer];
};

test("a piece finds its corner from its material, and the wedding one from its collection", () => {
  const ring = piece({ material: "nhan-tron" });
  const lady = piece({ material: "nu-trang" });
  const tenK = piece({ material: "vang-10k", collectionIds: ["w"] });
  const silver = piece({ collectionIds: ["w"] });
  const other = piece({ material: "khac" });
  const all = [ring, lady, tenK, silver, other];
  assert.deepEqual(CORNERS.map((id) => ids(inCorner(id, all, "w"))), [ids([ring]), ids([tenK, silver]), ids([lady, tenK]), ids([silver])]);
  assert.deepEqual(inCorner("do-cuoi", all, undefined), [], "without the collection no piece is a wedding piece");
});

test("savings: one chỉ at today's price, or a call", () => {
  assert.deepEqual(answer("tich-tru", [], { sell: 17400000 }), ["17.400.000 đ", "giá tiệm đăng hôm nay"]);
  assert.deepEqual(answer("tich-tru", [piece()], { sell: null }), ["Gọi tiệm hỏi giá"]);
});

test("wedding: how many chỉ there are, of sizes in stock only", () => {
  const pieces = [piece({}, [[1, 1e6, true], [2.5, 1e6, true], [9, 1e6, false]]), piece({}, [[4.5, 1e6, true]]), piece({}, [[7, 1e6, false]])];
  assert.deepEqual(answer("do-cuoi", pieces), ["1 đến 4,5 chỉ", "2 món đang có"]);
  assert.deepEqual(answer("do-cuoi", [piece({}, [[2, 1e6, true]])]), ["2 chỉ", "1 món đang có"]);
  assert.deepEqual(answer("do-cuoi", [piece()]), ["1 món đang có"], "no weight written down");
  const filters = { ...NONE, weight: "2-5" };
  assert.deepEqual(answer("do-cuoi", pieces, { filters }), ["2 món, 2 đến dưới 5 chỉ"], "says the band that was asked for");
});

test("gold: the lowest price, and whether it is an estimate", () => {
  const byWeight = piece({ material: "nu-trang" });
  byWeight.sizes[0].price = { kind: "weight", perChi: 1, gold: 1, labour: 0, total: 1900000 };
  assert.deepEqual(answer("trang-suc-vang", [piece({}, [[1, 5e6, true]]), byWeight]), ["Khoảng 1.900.000 đ", "2 món đang có"]);
  assert.deepEqual(answer("trang-suc-vang", [piece({}, [[1, 5e6, true], [1, 1e6, false]])]), ["5.000.000 đ", "1 món đang có"], "not the price of a size that is gone");
  assert.deepEqual(answer("trang-suc-vang", [piece({}, [[1, 0, true]])]), ["1 món đang có"]);
});

test("silver: for children first, and the question fits the answer", () => {
  const child = piece({ audiences: ["tre-em"] }, [[null, 250000, true]]);
  const both = piece({ audiences: ["nu", "nam", "tre-em"] }, [[null, 0, true]]);
  const lady = piece({}, [[null, 100000, true]]);
  const pieces = [child, both, lady];
  assert.equal(answerOf("trang-suc-bac", pieces).question, "Có đồ bạc cho bé không?");
  assert.deepEqual(answer("trang-suc-bac", pieces), ["2 món cho bé", "từ 250.000 đ"]);
  assert.equal(answerOf("trang-suc-bac", [lady]).question, "Có những đồ bạc nào?");
  assert.deepEqual(answer("trang-suc-bac", [lady]), ["1 món đang có", "từ 100.000 đ"]);
  const filters = { ...NONE, audience: "nam" };
  assert.deepEqual([answerOf("trang-suc-bac", [both], { filters }).question, ...answer("trang-suc-bac", [both], { filters })], ["Có những đồ bạc nào?", "1 món đang có"]);
});

test("once the pieces are filtered, the answer is about the ones in the list", () => {
  const child = piece({ audiences: ["tre-em"] }, [[null, 500000, true]]);
  const lady = piece({}, [[null, 200000, true]]);
  const by = (over) => { const { question, answer, note } = answerOf("trang-suc-bac", [child, lady], { filters: { ...NONE, ...over } }); return [question, answer, note]; };
  assert.deepEqual(by({ kind: "nhan" }), ["Có những đồ bạc nào?", "2 món đang có", "từ 200.000 đ"]);
  assert.deepEqual(by({ inStock: true })[1], "2 món đang có");
  assert.deepEqual(by({ audience: "tre-em" }).slice(0, 2), ["Có đồ bạc cho bé không?", "1 món cho bé"]);
  assert.equal(by({})[1], "1 món cho bé");
  const two = piece({ material: "nu-trang" }, [[1, 3e6, true], [2, 6e6, true]]);
  assert.deepEqual(answer("trang-suc-vang", [two], { filters: { ...NONE, band: "5-15" } }), ["6.000.000 đ", "1 món đang có"], "a price inside the band that was asked for");
});

test("nothing in stock is never answered with no", () => {
  for (const id of CORNERS.slice(1)) {
    assert.deepEqual(answer(id, []), ["Nhắn Zalo hỏi tiệm"], id);
    assert.deepEqual(answer(id, [piece({}, [[1, 1e6, false]])]), ["Nhắn Zalo hỏi tiệm"], id);
  }
});

test("the choices under a door are those that lead somewhere, in the order of the corner", () => {
  const pieces = [piece({ audiences: ["nam", "tre-em"], kind: "nhan" }), piece({ audiences: ["nu"], kind: "kieng" })];
  const labels = (id, p = pieces) => choicesOf(id, p).map((c) => c.label);
  assert.deepEqual(labels("trang-suc-vang"), ["Nữ", "Nam", "Bé"]);
  assert.deepEqual(labels("trang-suc-bac"), ["Bé", "Nữ", "Nam"]);
  assert.deepEqual(labels("trang-suc-bac", [pieces[1]]), ["Nữ"]);
  assert.deepEqual(labels("do-cuoi"), ["Kiềng", "Nhẫn"]);
  assert.deepEqual(choicesOf("trang-suc-bac", pieces)[0].href, "/trang-suc-bac?cho=tre-em");
  assert.deepEqual(choicesOf("do-cuoi", pieces)[0].href, "/do-cuoi?loai=kieng");
  assert.equal(choicesOf("tich-tru", []).length, 1);
  assert.deepEqual(choicesOf("do-cuoi", []), []);
});

test("a piece for the whole family stands in every group it is for", () => {
  const all = piece({ audiences: ["nu", "nam", "tre-em"] });
  const man = piece({ audiences: ["nam"] });
  const groups = groupsOf("trang-suc-bac", [all, man]);
  assert.deepEqual(groups.map((g) => [g.name, ids(g.items)]), [["Cho bé", ids([all])], ["Cho nữ", ids([all])], ["Cho nam", ids([all, man])]]);
  assert.deepEqual(groupsOf("do-cuoi", [piece({ kind: "bong-tai" }), piece({ kind: "kieng" })]).map((g) => g.name), ["Kiềng", "Bông tai"]);
  assert.deepEqual(groupsOf("tich-tru", [all]), []);
});

test("a corner leaves out the filters it does not have", () => {
  const all = readFilters({ dip: "qua-tang", loai: "nhan", "chat-lieu": "bac", cho: "nam", gia: "2-5", nang: "1-2", "con-hang": "1", xem: "48" });
  const kept = (id) => { const { inStock, shown, ...rest } = cornerFilters(id, all); assert.deepEqual([inStock, shown], [true, 48]); return rest; };
  assert.deepEqual(kept("do-cuoi"), { kind: "nhan", material: "bac", weight: "1-2" });
  assert.deepEqual(kept("trang-suc-vang"), { kind: "nhan", audience: "nam", band: "2-5" }, "silver is no gold");
  assert.deepEqual(kept("trang-suc-bac"), { kind: "nhan", audience: "nam", band: "2-5" });
  assert.equal(cornerFilters("trang-suc-vang", readFilters({ "chat-lieu": "nu-trang" })).material, "nu-trang");
  assert.equal(cornerFilters("trang-suc-vang", readFilters({ "chat-lieu": "nhan-tron" })).material, undefined);
});

test("savings take both prices from the row of the plain ring, and a missing one stays missing", () => {
  const board = (buy, sell) => [{ name: "Bạc", buy: "1", sell: "2" }, { name: "Nhẫn Tròn", buy, sell }];
  assert.deepEqual(savings(board("17.000.000", "17.400.000")), { buy: 17000000, sell: 17400000 });
  assert.deepEqual(savings(board("", "17.400.000")), { buy: null, sell: 17400000 });
  assert.deepEqual(savings(board("0", "-")), { buy: null, sell: null });
  assert.deepEqual(savings([]), { buy: null, sell: null });
});

test("the doors stand open whatever happens", () => {
  const collections = [{ id: "w", slug: "do-cuoi", name: "Cưới hỏi" }];
  const products = [piece({ collectionIds: ["w"], audiences: ["tre-em"] }, [[2, 5e5, true]])];
  const open = doorsOf({ products, collections, board: [{ name: "Nhẫn Tròn", buy: "", sell: "17.400.000" }] });
  assert.deepEqual(open.map((d) => [d.name, d.answer]), [["Vàng tích trữ", "17.400.000 đ"], ["Cưới hỏi", "2 chỉ"], ["Trang sức vàng", "Nhắn Zalo hỏi tiệm"], ["Trang sức bạc", "1 món cho bé"]]);
  const shut = doorsOf();
  assert.deepEqual(shut.map((d) => [d.id, d.answer, d.note, d.choices]), CORNERS.map((id) => [id, "Gọi tiệm", undefined, []]));
});

test("the piece taken apart on the home page is one whose parts are known", () => {
  const weighed = (sizes, over) => {
    const p = piece({ featured: true, material: "nu-trang", ...over }, sizes.map(([w, , inStock]) => [w, 1, inStock]));
    p.sizes.forEach((s, i) => { s.price = sizes[i][1] ? { kind: "weight", perChi: 10e6, gold: sizes[i][1], labour: 5e5, total: sizes[i][1] + 5e5 } : { kind: "ask" }; });
    return p;
  };
  const fixed = piece({ featured: true });
  const unpriced = weighed([[1, 0, true]]);
  const gone = weighed([[1, 10e6, false]]);
  const plain = weighed([[1, 10e6, true]], { featured: false });
  const right = weighed([[3, 30e6, false], [2, 20e6, true]]);
  const { product, size } = takenApart([fixed, unpriced, gone, plain, right]);
  assert.deepEqual([product.id, size.weight, size.price.gold], [right.id, 2, 20e6]);
  assert.equal(takenApart([fixed, unpriced, gone, plain]), null);
});
