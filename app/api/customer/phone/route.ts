import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { CustomerError, parseBody, withCustomer } from "@/lib/customer-session";

const schema = z.object({ phone: z.string() });

export const PUT = withCustomer(async (customerId, request) => {
  const { phone } = await parseBody(request, schema);
  if (!/^(0|\+84)\d{9}$/.test(phone)) throw new CustomerError(400, "Số điện thoại không hợp lệ");
  await db.query("UPDATE customers SET phone = $2 WHERE id = $1", [customerId, phone]);
  return NextResponse.json({ phone });
});
