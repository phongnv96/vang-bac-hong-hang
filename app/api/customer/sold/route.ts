import { NextResponse } from "next/server";
import { withCustomer } from "@/lib/customer-session";
import { listTransactions } from "@/lib/customer-transactions";
import { replay, summarizeSold } from "@/lib/gold-ledger";

/** GET ?group_by=monthly|yearly&date_from=YYYY-MM-DD&date_to=YYYY-MM-DD */
export const GET = withCustomer(async (customerId, request) => {
  const query = new URL(request.url).searchParams;
  const from = query.get("date_from") ?? "";
  const to = query.get("date_to") || "9999";
  // Filtered after replay(), which needs the whole history
  const items = replay(await listTransactions(customerId))
    .sold.filter((item) => item.sell_date >= from && item.sell_date <= to)
    .reverse();
  return NextResponse.json({ summary: summarizeSold(items, query.get("group_by") === "yearly"), items });
});
