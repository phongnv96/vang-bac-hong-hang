import assert from "node:assert/strict";
import { test } from "node:test";
import { replay, summarizePortfolio, summarizeSold } from "./gold-ledger.ts";

let n = 0;
const entry = (type, date, quantity, unit_price, gold_type = "Nhẫn") => ({
  id: `t${++n}`, type, gold_type, quantity, unit_price, transaction_date: date, source: "self",
});

test("a sale takes from the oldest buys and keeps the price of each", () => {
  const sale = entry("sell", "2026-03-01", 3, 150);
  const { held, sold, oversold } = replay([
    entry("buy", "2026-01-01", 2, 100), entry("buy", "2026-02-01", 2, 120), sale,
  ]);
  assert.equal(oversold, null);
  assert.deepEqual(sold.map((s) => [s.quantity, s.buy_price, s.buy_date, s.realized_pnl]), [
    [2, 100, "2026-01-01", 100], [1, 120, "2026-02-01", 30],
  ]);
  assert.notEqual(sold[0].id, sold[1].id);
  const portfolio = summarizePortfolio(held, new Map([["Nhẫn", 140]]));
  assert.equal(portfolio.items[0].total_quantity, 1);
  assert.equal(portfolio.items[0].avg_buy_price, 120);
  assert.equal(portfolio.total_unrealized_pnl, 20);
});

test("fractions add up", () => {
  const { held, oversold } = replay([
    entry("buy", "2026-01-01", 0.1, 100), entry("buy", "2026-01-02", 0.2, 100), entry("sell", "2026-01-03", 0.3, 100),
  ]);
  assert.equal(oversold, null);
  assert.deepEqual(summarizePortfolio(held, new Map()).items, []);
});

test("nothing is sold that is not there yet", () => {
  const buy = entry("buy", "2026-01-02", 1, 100);
  assert.ok(replay([buy, entry("sell", "2026-01-03", 1.01, 100)]).oversold);
  assert.ok(replay([entry("sell", "2026-01-01", 1, 100), buy]).oversold);
  assert.ok(replay([buy, entry("sell", "2026-01-03", 1, 100, "Bạc")]).oversold);
});

test("a missing price hides the totals instead of showing a loss", () => {
  const { held } = replay([entry("buy", "2026-01-01", 1, 100), entry("buy", "2026-01-01", 1, 50, "Bạc")]);
  const portfolio = summarizePortfolio(held, new Map([["Nhẫn", 110]]));
  assert.equal(portfolio.items[0].unrealized_pnl, 10);
  assert.equal(portfolio.items[1].unrealized_pnl, null);
  assert.equal(portfolio.total_invested, 150);
  assert.equal(portfolio.total_unrealized_pnl, null);
});

test("periods count sales, not the buys they took from", () => {
  const { sold } = replay([
    entry("buy", "2025-01-01", 1, 100), entry("buy", "2025-01-02", 3, 110),
    entry("sell", "2025-12-31", 2, 120), entry("sell", "2026-01-01", 1, 100),
  ]);
  const monthly = summarizeSold(sold, false);
  assert.deepEqual(monthly.periods.map((p) => [p.period, p.transaction_count, p.total_realized_pnl]), [
    ["12/2025", 1, 30], ["01/2026", 1, -10],
  ]);
  assert.equal(monthly.periods[0].total_sold_value - monthly.periods[0].total_buy_cost, 30);
  assert.equal(monthly.overall_transaction_count, 2);
  assert.deepEqual(summarizeSold(sold, true).periods.map((p) => p.period), ["2025", "2026"]);
});
