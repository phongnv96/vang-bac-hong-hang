import { NextResponse } from "next/server";
import { parseBody, withCustomer } from "@/lib/customer-session";
import { changeTransactions, listTransactions, transactionSchema } from "@/lib/customer-transactions";

// shortcut: everything at once, add pages when a customer has thousands of transactions
export const GET = withCustomer(async (customerId) =>
  NextResponse.json({ items: (await listTransactions(customerId)).reverse() })
);

export const POST = withCustomer(async (customerId, request) => {
  const t = await parseBody(request, transactionSchema);
  await changeTransactions(customerId, (client) =>
    client.query(
      `INSERT INTO customer_transactions (customer_id, type, gold_type, quantity, unit_price, transaction_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [customerId, t.type, t.gold_type, t.quantity, t.unit_price, t.transaction_date, t.notes]
    )
  );
  return NextResponse.json({ success: true }, { status: 201 });
});
