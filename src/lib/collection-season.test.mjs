import assert from "node:assert/strict";
import { test } from "node:test";
import { inSeason, slugOf } from "./collection-season.ts";

const set = (slug, startsOn, endsOn) => ({ slug, startsOn, endsOn });
const on = (today, ...sets) => inSeason(sets, today).map((c) => c.slug);

test("a season holds from its first day to its last, both included", () => {
  const tet = set("tet", "2027-01-20", "2027-02-10");
  for (const [today, shown] of [["2027-01-19", 0], ["2027-01-20", 1], ["2027-02-10", 1], ["2027-02-11", 0]])
    assert.equal(on(today, tet).length, shown, today);
});

test("one open end is still a season, no dates at all is not", () => {
  assert.deepEqual(on("2027-01-01", set("tu", "2026-12-01", null), set("den", null, "2027-01-02"), set("quanh-nam", null, null)), ["den", "tu"]);
  assert.deepEqual(on("2026-11-30", set("tu", "2026-12-01", null)), []);
});

test("what ends first comes first, what has no end comes last", () => {
  assert.deepEqual(on("2027-01-01", set("mo", "2026-01-01", null), set("sau", null, "2027-03-01"), set("truoc", null, "2027-02-01")), ["truoc", "sau", "mo"]);
});

test("an address from a Vietnamese name", () => {
  assert.equal(slugOf("Trang sức Tết Đinh Mùi 2027!"), "trang-suc-tet-dinh-mui-2027");
  assert.equal(slugOf("Đồ cưới"), "do-cuoi");
  assert.equal(slugOf("***"), "bo-suu-tap");
});
