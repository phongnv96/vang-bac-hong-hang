import { createHash, randomBytes } from "node:crypto";
import pg from "pg";

export const BASE = process.env.BASE_URL ?? "http://localhost:3000";

for (const url of [BASE, process.env.DATABASE_URL ?? ""]) {
  if (!["localhost", "127.0.0.1"].includes(URL.parse(url)?.hostname))
    throw new Error("These tests write to the database: run them against localhost only.");
}

export const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

/** A throwaway admin, signed in. `end` takes away only what was made here. */
export async function signIn() {
  const token = randomBytes(32).toString("base64url");
  const { rows } = await db.query("INSERT INTO admins (username, password_hash) VALUES ($1, 'none') RETURNING id", [
    `test-${token.slice(0, 12)}`,
  ]);
  await db.query("INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES ($1, $2, now() + interval '10 min')", [
    createHash("sha256").update(token).digest("hex"),
    rows[0].id,
  ]);
  return {
    cookie: `admin_token=${token}`,
    end: () => db.query("DELETE FROM admins WHERE id = $1", [rows[0].id]),
  };
}
