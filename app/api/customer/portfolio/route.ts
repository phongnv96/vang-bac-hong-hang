import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withCustomer } from "@/lib/customer-session";
import { listTransactions } from "@/lib/customer-transactions";
import { replay, summarizePortfolio } from "@/lib/gold-ledger";
import { parseVNDToNumber } from "@/lib/utils";
import type { PriceRow } from "@/types/prices";

export const GET = withCustomer(async (customerId) => {
  const [transactions, latest] = await Promise.all([
    listTransactions(customerId),
    db.query<{ prices: PriceRow[] }>("SELECT prices FROM gold_prices ORDER BY date DESC LIMIT 1"),
  ]);
  // What the shop buys for is what the customer would get
  const prices = new Map<string, number>();
  for (const row of latest.rows[0]?.prices ?? []) {
    const price = parseVNDToNumber(row.buy ?? "");
    if (price > 0) prices.set(row.name, price);
  }
  return NextResponse.json(summarizePortfolio(replay(transactions).held, prices));
});
