import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import type { z } from "zod";
import { cores, type CoreUser } from "@/lib/cores";

export const TOKEN_COOKIE = "customer_token";
export const PROFILE_COOKIE = "customer_profile";

/** An error the customer may read. */
export class CustomerError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Runs a handler for the signed-in customer only. */
export function withCustomer<C>(
  handler: (customerId: string, request: Request, context: C) => Promise<Response>
) {
  return async (request: Request, context: C) => {
    try {
      const token = (await cookies()).get(TOKEN_COOKIE)?.value;
      if (!token) throw new CustomerError(401, "Vui lòng đăng nhập");

      const session = await cores<{ user: CoreUser }>("/session", { token });
      if (session.code === "SESSION_INVALID" || session.code === "ACCOUNT_BLOCKED") {
        throw new CustomerError(401, "Phiên đăng nhập đã hết hạn");
      }
      // The core being down must not sign anybody out
      if (session.code !== undefined) {
        console.error("[withCustomer] cores:", session.code);
        throw new CustomerError(503, "Hệ thống tài khoản tạm thời gián đoạn, vui lòng thử lại sau");
      }
      return await handler(session.user.id, request, context);
    } catch (error) {
      if (error instanceof CustomerError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      console.error(`[${request.method} ${new URL(request.url).pathname}]`, error);
      return NextResponse.json({ error: "Lỗi máy chủ, vui lòng thử lại sau" }, { status: 500 });
    }
  };
}

export async function parseBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new CustomerError(400, "Dữ liệu không hợp lệ");
  return parsed.data;
}
