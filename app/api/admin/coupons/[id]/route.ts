import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";

/** Pause / resume. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole("admin");
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;

  const body = await request.json().catch(() => ({}));
  if (typeof body.active !== "boolean") return NextResponse.json({ error: "Missing active flag" }, { status: 400 });

  const { data, error } = await getAdminClient().from("coupons").update({ active: body.active }).eq("id", id).select("code").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Coupon not found" }, { status: 404 });

  await logAudit(request, auth, {
    action: body.active ? "resumed" : "paused", entity: "coupon", entityId: id,
    summary: `${body.active ? "Resumed" : "Paused"} coupon ${data.code}`,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole("admin");
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;

  const admin = getAdminClient();
  const { data: before } = await admin.from("coupons").select("code").eq("id", id).maybeSingle();
  const { error } = await admin.from("coupons").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // Past orders keep their coupon_code text, so sales history is unaffected.
  await logAudit(request, auth, { action: "deleted", entity: "coupon", entityId: id, summary: `Deleted coupon ${before?.code ?? id}` });
  return NextResponse.json({ ok: true });
}
