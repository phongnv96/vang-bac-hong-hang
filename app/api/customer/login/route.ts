import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cores, type CoreUser } from "@/lib/cores";
import { PROFILE_COOKIE, TOKEN_COOKIE } from "@/lib/customer-session";

const ERRORS: Record<string, [status: number, message: string]> = {
  GOOGLE_INVALID: [401, "Google không xác nhận được tài khoản, vui lòng thử lại"],
  ACCOUNT_BLOCKED: [403, "Tài khoản đã bị khóa, vui lòng liên hệ cửa hàng"],
};

function isSameOrigin(request: Request): boolean {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(request.headers.get("origin") ?? "").host === host;
  } catch {
    return false;
  }
}

/** POST { credential } — what Google's button gives the browser. The first login makes the account. */
export async function POST(request: Request) {
  // Or else another website could sign a visitor in as somebody else
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ" }, { status: 403 });
  }
  try {
    const { credential } = await request.json().catch(() => ({}));
    if (typeof credential !== "string") {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
    }

    const login = await cores<{ token: string; expiresAt: string; user: CoreUser }>("/login/google", {
      method: "POST",
      body: { credential },
    });
    if (login.code !== undefined) {
      console.error("[POST /api/customer/login] cores:", login.code);
      const [status, error] = ERRORS[login.code] ?? [503, "Tạm thời không đăng nhập được, vui lòng thử lại sau"];
      return NextResponse.json({ error }, { status });
    }

    const { user } = login;
    await db.query("INSERT INTO customers (id) VALUES ($1) ON CONFLICT DO NOTHING", [user.id]);
    const { rows } = await db.query("SELECT phone FROM customers WHERE id = $1", [user.id]);
    const phone: string | null = rows[0].phone;

    const response = NextResponse.json({ success: true });
    const options = {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      expires: new Date(login.expiresAt),
    };
    response.cookies.set(TOKEN_COOKIE, login.token, { ...options, httpOnly: true });
    // Readable by the page, for showing only
    response.cookies.set(
      PROFILE_COOKIE,
      JSON.stringify({ display_name: user.name || null, avatar_url: user.picture || null, phone, needs_phone: !phone }),
      options
    );
    return response;
  } catch (error) {
    console.error("[POST /api/customer/login]", error);
    return NextResponse.json({ error: "Lỗi máy chủ, vui lòng thử lại sau" }, { status: 500 });
  }
}
