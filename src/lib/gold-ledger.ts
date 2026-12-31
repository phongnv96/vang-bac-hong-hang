import type {
  PeriodSummary,
  PortfolioSummary,
  SoldItemDetail,
  SoldSummaryResponse,
  Transaction,
} from "@/lib/customer-api";

export type LedgerEntry = Pick<
  Transaction,
  "id" | "type" | "gold_type" | "quantity" | "unit_price" | "transaction_date" | "source"
>;

type SoldItem = SoldItemDetail & { sell_id: string };
type Lot = { entry: LedgerEntry; left: number };

/**
 * First in, first out: a sale takes from the oldest buy of the same gold type.
 * Entries must come oldest first, and buys before sales of the same day.
 * Counts in hundredths, because 0.1 + 0.2 is not 0.3.
 */
export function replay(entries: LedgerEntry[]) {
  const held = new Map<string, Lot[]>();
  const sold: SoldItem[] = [];
  let oversold: LedgerEntry | null = null;

  for (const entry of entries) {
    const lots = held.get(entry.gold_type) ?? [];
    held.set(entry.gold_type, lots);
    let left = Math.round(entry.quantity * 100);
    if (entry.type === "buy") {
      lots.push({ entry, left });
      continue;
    }
    while (left > 0 && lots.length > 0) {
      const lot = lots[0];
      const taken = Math.min(left, lot.left);
      left -= taken;
      lot.left -= taken;
      if (lot.left === 0) lots.shift();
      sold.push({
        id: `${entry.id}:${lot.entry.id}`, // one sale can take from several buys
        sell_id: entry.id,
        gold_type: entry.gold_type,
        quantity: taken / 100,
        buy_price: lot.entry.unit_price,
        sell_price: entry.unit_price,
        buy_date: lot.entry.transaction_date,
        sell_date: entry.transaction_date,
        realized_pnl: Math.round((taken * (entry.unit_price - lot.entry.unit_price)) / 100),
        source: entry.source,
      });
    }
    if (left > 0) oversold ??= entry;
  }
  return { held, sold, oversold };
}

/** `prices` is what the shop pays now for each gold type. */
export function summarizePortfolio(
  held: Map<string, Lot[]>,
  prices: Map<string, number>
): PortfolioSummary {
  const percent = (pnl: number | null, invested: number) =>
    pnl === null ? null : (pnl / invested) * 100;

  const items = [...held].flatMap(([gold_type, lots]) => {
    if (lots.length === 0) return [];
    const quantity = lots.reduce((sum, lot) => sum + lot.left, 0) / 100;
    const invested = Math.round(
      lots.reduce((sum, lot) => sum + lot.left * lot.entry.unit_price, 0) / 100
    );
    const price = prices.get(gold_type) ?? null;
    const value = price === null ? null : Math.round(quantity * price);
    const pnl = value === null ? null : value - invested;
    return [
      {
        gold_type,
        total_quantity: quantity,
        avg_buy_price: Math.round(invested / quantity),
        total_invested: invested,
        current_price: price,
        current_value: value,
        unrealized_pnl: pnl,
        unrealized_pnl_percent: percent(pnl, invested),
      },
    ];
  });

  const invested = items.reduce((sum, item) => sum + item.total_invested, 0);
  // Without the price of one gold type the total would look like a loss
  const value =
    items.length === 0 || items.some((item) => item.current_value === null)
      ? null
      : items.reduce((sum, item) => sum + item.current_value!, 0);
  const pnl = value === null ? null : value - invested;
  return {
    items,
    total_invested: invested,
    total_current_value: value,
    total_unrealized_pnl: pnl,
    total_unrealized_pnl_percent: percent(pnl, invested),
  };
}

/** Periods and their items come newest first when `sold` does. */
export function summarizeSold(sold: SoldItem[], yearly: boolean): SoldSummaryResponse {
  const periods = new Map<string, PeriodSummary>();
  const counted = new Set<string>();
  for (const item of sold) {
    const [year, month] = item.sell_date.split("-");
    const period = yearly ? year : `${month}/${year}`;
    const sum = periods.get(period) ?? {
      period,
      total_sold_value: 0,
      total_buy_cost: 0,
      total_realized_pnl: 0,
      transaction_count: 0,
    };
    periods.set(period, sum);
    sum.total_sold_value += Math.round(item.quantity * item.sell_price);
    sum.total_buy_cost += Math.round(item.quantity * item.buy_price);
    sum.total_realized_pnl += item.realized_pnl;
    if (!counted.has(item.sell_id)) sum.transaction_count++;
    counted.add(item.sell_id);
  }
  const list = [...periods.values()];
  return {
    periods: list,
    overall_realized_pnl: list.reduce((sum, p) => sum + p.total_realized_pnl, 0),
    overall_transaction_count: list.reduce((sum, p) => sum + p.transaction_count, 0),
  };
}
