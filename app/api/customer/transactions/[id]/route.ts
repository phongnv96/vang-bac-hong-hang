import { NextResponse } from "next/server";
import { CustomerError, parseBody, withCustomer } from "@/lib/customer-session";
import { changeTransactions, transactionSchema } from "@/lib/customer-transactions";

type Context = { params: Promise<{ id: string }> };

function mustExist({ rowCount }: { rowCount: number | null }) {
  if (!rowCount) throw new CustomerError(404, "Không tìm thấy giao dịch");
}

// id::text, so that an id that is no UUID is not found instead of an error

export const PUT = withCustomer<Context>(async (customerId, request, { params }) => {
  const { id } = await params;
  const t = await parseBody(request, transactionSchema);
  await changeTransactions(customerId, async (client) =>
    mustExist(
      await client.query(
        `UPDATE customer_transactions
         SET type = $3, gold_type = $4, quantity = $5, unit_price = $6, transaction_date = $7, notes = $8, updated_at = now()
         WHERE id::text = $1 AND customer_id = $2`,
        [id, customerId, t.type, t.gold_type, t.quantity, t.unit_price, t.transaction_date, t.notes]
      )
    )
  );
  return NextResponse.json({ success: true });
});

export const DELETE = withCustomer<Context>(async (customerId, _request, { params }) => {
  const { id } = await params;
  await changeTransactions(customerId, async (client) =>
    mustExist(
      await client.query("DELETE FROM customer_transactions WHERE id::text = $1 AND customer_id = $2", [id, customerId])
    )
  );
  return NextResponse.json({ success: true });
});
