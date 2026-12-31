import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/admin-password";
import { endAdminSession, isAdmin, startAdminSession } from "@/lib/admin-session";

const loginSchema = z.object({ username: z.string().min(1), password: z.string().min(1).max(200) });

function serverError(method: string, error: unknown) {
  console.error(`[${method} /api/auth] Error:`, error);
  return NextResponse.json({ error: "Server error" }, { status: 500 });
}

// GET — admin đã đăng nhập chưa
export async function GET() {
  try {
    return NextResponse.json({ loggedIn: await isAdmin() });
  } catch (error) {
    return serverError("GET", error);
  }
}

// POST — đăng nhập bằng username/password
export async function POST(request: Request) {
  try {
    const parsed = loginSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Thiếu thông tin" }, { status: 400 });
    }
    const { username, password } = parsed.data;

    const { rows } = await db.query("SELECT id, password_hash FROM admins WHERE username = $1", [username]);
    if (!(await verifyPassword(password, rows[0]?.password_hash))) {
      return NextResponse.json({ error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
    }

    await startAdminSession(rows[0].id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return serverError("POST", error);
  }
}

// DELETE — đăng xuất
export async function DELETE() {
  try {
    await endAdminSession();
    return NextResponse.json({ success: true });
  } catch (error) {
    return serverError("DELETE", error);
  }
}
