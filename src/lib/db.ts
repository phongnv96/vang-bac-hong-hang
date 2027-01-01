import { Pool, type PoolClient } from "pg";

// Without this check pg silently falls back to localhost:5432, which may be another project's database.
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  // A database that hangs has to become an error, or the page waits with it
  connectionTimeoutMillis: 5_000,
  query_timeout: 15_000,
});

// An idle connection that drops would otherwise crash the process.
db.on("error", (err) => console.error("[db] idle client error:", err));

/** All of `work` or nothing of it. */
export async function inTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/** A row pointed to is not there, for instance because it was deleted on another screen. */
export const isMissingReference = (error: unknown) => (error as { code?: string }).code === "23503";
