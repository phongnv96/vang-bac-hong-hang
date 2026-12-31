import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPassword, verifyPassword } from "./admin-password.ts";

test("only the right password fits, and every hash is another", async () => {
  const stored = await hashPassword("mật khẩu đúng");
  assert.ok(await verifyPassword("mật khẩu đúng", stored));
  assert.ok(!(await verifyPassword("mật khẩu sai", stored)));
  assert.ok(!(await verifyPassword("", undefined)));
  assert.notEqual(stored, await hashPassword("mật khẩu đúng"));
});
