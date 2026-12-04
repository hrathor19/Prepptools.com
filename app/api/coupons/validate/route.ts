import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { rateLimitByIp } from "@/lib/rate-limit";
import { applyCoupon } from "@/lib/coupons-server";

export async function POST(request: NextRequest) {
  if (!rateLimitByIp(request, "coupon-validate", 20, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many attempts. Please try again in a few minutes." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const cheatsheetId = body?.cheatsheetId ? String(body.cheatsheetId) : "";
  if (!cheatsheetId || !body?.code) return NextResponse.json({ error: "Enter a coupon code." }, { status: 400 });

  const admin = getAdminClient();
  const { data: sheet } = await admin
    .from("cheatsheets")
    .select("id, price, is_free")
    .eq("id", cheatsheetId)
    .eq("is_published", true)
    .maybeSingle();
  if (!sheet || sheet.is_free) return NextResponse.json({ error: "Course not found." }, { status: 404 });

  const res = await applyCoupon(admin, body.code, String(sheet.id), Number(sheet.price));
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 400 });
  return NextResponse.json(res.coupon);
}
