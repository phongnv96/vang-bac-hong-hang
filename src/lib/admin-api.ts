import { NextResponse } from "next/server";
import type { z } from "zod";
import { adminRequired, isAdmin } from "@/lib/admin-session";

/** An error the owner may read. */
export class AdminError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Runs a handler for the signed-in owner only. */
export function withAdmin<C>(handler: (request: Request, context: C) => Promise<unknown>, status = 200) {
  return async (request: Request, context: C) => {
    try {
      if (!(await isAdmin())) return adminRequired();
      return NextResponse.json(await handler(request, context), { status });
    } catch (error) {
      if (error instanceof AdminError) return NextResponse.json({ error: error.message }, { status: error.status });
      console.error(`[${request.method} ${new URL(request.url).pathname}]`, error);
      return NextResponse.json({ error: "Lỗi máy chủ, vui lòng thử lại" }, { status: 500 });
    }
  };
}

export async function parseAdminBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new AdminError(400, parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
  return parsed.data;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function idOf(params: Promise<{ id: string }>): Promise<string> {
  const { id } = await params;
  if (!UUID.test(id)) throw new AdminError(404, "Không tìm thấy");
  return id;
}
