import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { cores } from "@/lib/cores";
import { PROFILE_COOKIE, TOKEN_COOKIE } from "@/lib/customer-session";

export async function POST() {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (token) await cores("/logout", { method: "POST", token });

  const response = NextResponse.json({ success: true });
  response.cookies.delete(TOKEN_COOKIE);
  response.cookies.delete(PROFILE_COOKIE);
  return response;
}
