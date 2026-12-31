import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_PRICES } from "@/configs/prices";
import { getCalendarDateString } from "@/lib/prices-date";
import { adminRequired, isAdmin } from "@/lib/admin-session";

function getTodayDate(): string {
  return getCalendarDateString();
}

// GET — lấy giá ngày hôm nay
export async function GET() {
  try {
    const today = getTodayDate();

    const { rows } = await db.query("SELECT prices FROM gold_prices WHERE date = $1", [today]);

    if (!rows[0]) {
      // Chưa có giá ngày hôm nay → trả về default với buy/sell rỗng
      const empty = DEFAULT_PRICES.map((p) => ({ ...p, buy: "", sell: "" }));
      return NextResponse.json({ prices: empty, date: today, exists: false });
    }

    return NextResponse.json({ prices: rows[0].prices, date: today, exists: true });
  } catch (error) {
    console.error("[GET /api/prices] Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST — lưu/cập nhật giá ngày hôm nay
export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) return adminRequired();

    const body = await request.json();
    const { prices } = body;

    if (!prices || !Array.isArray(prices)) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const today = getTodayDate();

    // Upsert: insert hoặc update nếu đã tồn tại
    // pg turns JS arrays into Postgres arrays, so JSONB needs a string
    const json = JSON.stringify(prices);
    await db.query(
      `INSERT INTO gold_prices (date, prices) VALUES ($1, $2)
       ON CONFLICT (date) DO UPDATE SET prices = EXCLUDED.prices, updated_at = now()`,
      [today, json]
    );

    try {
      await db.query("INSERT INTO gold_price_snapshots (prices) VALUES ($1)", [json]);
    } catch (snapErr) {
      console.error("[POST /api/prices] snapshot insert:", snapErr);
    }

    return NextResponse.json({ success: true, date: today });
  } catch (error) {
    console.error("[POST /api/prices] Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
