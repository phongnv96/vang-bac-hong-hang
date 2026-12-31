import type { PoolClient } from "pg";
import { z } from "zod";
import { db } from "@/lib/db";
import type { Transaction } from "@/lib/customer-api";
import { CustomerError } from "@/lib/customer-session";
import { replay } from "@/lib/gold-ledger";

export const transactionSchema = z.object({
  type: z.enum(["buy", "sell"]),
  gold_type: z.string().trim().min(1).max(100),
  quantity: z.number().positive().max(1e6).multipleOf(0.01),
  unit_price: z.number().int().positive().max(1e12),
  transaction_date: z.iso.date(),
  notes: z.string().trim().max(500).optional(),
});

/** Oldest first, buys before sales of the same day, as replay() needs them. */
export async function listTransactions(
  customerId: string,
  client: Pick<PoolClient, "query"> = db
): Promise<Transaction[]> {
  // The casts keep numbers and dates in the form that JSON has
  const { rows } = await client.query<Transaction>(
    `SELECT id, customer_id, type, gold_type, quantity::float8, unit_price::float8,
            transaction_date::text, source, notes, created_at, updated_at
     FROM customer_transactions WHERE customer_id = $1
     ORDER BY customer_transactions.transaction_date, type, created_at, id`,
    [customerId]
  );
  return rows;
}

/** Undoes a change after which more would be sold than there was. */
export async function changeTransactions(
  customerId: string,
  change: (client: PoolClient) => Promise<unknown>
): Promise<void> {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    // One change at a time for each customer, or two sales could both take the same gold
    await client.query("SELECT 1 FROM customers WHERE id = $1 FOR UPDATE", [customerId]);
    await change(client);
    const { oversold } = replay(await listTransactions(customerId, client));
    if (oversold) {
      const [y, m, d] = oversold.transaction_date.split("-");
      throw new CustomerError(
        409,
        `Không đủ ${oversold.gold_type} để bán ${oversold.quantity} vào ngày ${d}/${m}/${y}`
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
