import { Pool } from "pg";

// Without this check pg silently falls back to localhost:5432, which may be another project's database.
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");

export const db = new Pool({ connectionString: process.env.DATABASE_URL });

// An idle connection that drops would otherwise crash the process.
db.on("error", (err) => console.error("[db] idle client error:", err));
