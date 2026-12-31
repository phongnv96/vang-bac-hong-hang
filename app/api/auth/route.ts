import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST — kiểm tra username/password
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({ error: "Thiếu thông tin" }, { status: 400 });
    }

    const { rows } = await db.query(
      "SELECT username FROM admins WHERE username = $1 AND password = $2",
      [username, password]
    );

    if (!rows[0]) {
      return NextResponse.json({ error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
    }

    return NextResponse.json({ success: true, username: rows[0].username });
  } catch (error) {
    console.error("[POST /api/auth] Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
