// Makes an admin or changes the password, and signs that admin out everywhere.
// npm run admin:password -- <username>
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import pg from "pg";
import { hashPassword } from "../src/lib/admin-password.ts";

const MIN_LENGTH = 10;
const username = process.argv[2];

async function askHidden(question) {
  process.stdout.write(question);
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const input = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY });
  const answer = await input.question("");
  input.close();
  process.stdout.write("\n");
  return answer;
}

if (!username) {
  console.error("Cách dùng: npm run admin:password -- <tên đăng nhập>");
  process.exit(1);
}
const password = await askHidden(`Mật khẩu mới cho ${username} (không hiện khi gõ): `);
if (password.length < MIN_LENGTH) {
  console.error(`Mật khẩu phải có ít nhất ${MIN_LENGTH} ký tự`);
  process.exit(1);
}
if (process.stdin.isTTY && (await askHidden("Nhập lại: ")) !== password) {
  console.error("Hai lần nhập không giống nhau");
  process.exit(1);
}

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  await db.query(
    `WITH admin AS (
       INSERT INTO admins (username, password_hash) VALUES ($1, $2)
       ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash
       RETURNING id
     )
     DELETE FROM admin_sessions USING admin WHERE admin_id = admin.id`,
    [username, await hashPassword(password)]
  );
  console.log(`Đã đặt mật khẩu cho ${username}`);
} finally {
  await db.end();
}
