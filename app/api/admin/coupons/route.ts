import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";
import { parseCouponInput } from "@/lib/coupon-input";
import { couponLabel } from "@/lib/coupons";

export async function POST(request: NextRequest) {
  const auth = await requireApiRole("admin");
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => ({}));
  const parsed = parseCouponInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const input = parsed.data;

  const admin = getAdminClient();
  if (input.cheatsheet_id) {
    const { data: sheet } = await admin.from("cheatsheets").select("id").eq("id", input.cheatsheet_id).maybeSingle();
    if (!sheet) return NextResponse.json({ error: "That course no longer exists." }, { status: 400 });
  }

  const { data, error } = await admin.from("coupons").insert(input).select("id").single();
  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: `A coupon called ${input.code} already exists.` }, { status: 409 });
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAudit(request, auth, {
    action: "created", entity: "coupon", entityId: data.id,
    summary: `Created coupon ${input.code} (${couponLabel(input)}${input.max_uses ? `, ${input.max_uses} uses` : ""})`,
  });
  return NextResponse.json({ id: data.id });
}
