import assert from "node:assert/strict";
import { test } from "node:test";
import { getCalendarDateString } from "./prices-date.ts";

test("the day is the one in Vietnam, whatever the server's clock says", () => {
  assert.equal(getCalendarDateString(new Date("2026-12-31T16:59:59Z")), "2026-12-31");
  assert.equal(getCalendarDateString(new Date("2026-12-31T17:00:00Z")), "2027-01-01");
});
