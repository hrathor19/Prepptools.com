import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";

/**
 * Refunds a completed purchase through Razorpay — in full (access removed) or
 * partially (`amount` in paise; access kept, revenue reduced).
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiRole("admin");
  if (auth instanceof NextResponse) return auth;

  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return NextResponse.json({ error: "Razorpay not configured" }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  const purchaseId = body?.purchaseId ? String(body.purchaseId) : "";
  if (!purchaseId) return NextResponse.json({ error: "Missing purchaseId" }, { status: 400 });

  const admin = getAdminClient();
  const { data: p } = await admin
    .from("purchases")
    .select("*, cheatsheets(title)")
    .eq("id", purchaseId)
    .maybeSingle();
  if (!p) return NextResponse.json({ error: "Purchase not found" }, { status: 404 });
  if (p.status !== "completed") return NextResponse.json({ error: `This order is ${p.status}, not completed.` }, { status: 400 });
  if (!p.razorpay_payment_id || String(p.razorpay_payment_id).startsWith("free_") || !p.amount) {
    return NextResponse.json({ error: "Free (coupon) orders have no payment to refund." }, { status: 400 });
  }

  const paid = Number(p.amount) || 0;
  const already = Number(p.refunded_amount) || 0;
  const remaining = paid - already;
  const requested = body?.amount === undefined || body?.amount === null ? remaining : Math.round(Number(body.amount));
  if (!Number.isFinite(requested) || requested < 100 || requested > remaining) {
    return NextResponse.json({ error: `Refund must be between ₹1 and ₹${(remaining / 100).toLocaleString("en-IN")}.` }, { status: 400 });
  }
  const full = already + requested >= paid;

  const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID.trim(), key_secret: process.env.RAZORPAY_KEY_SECRET.trim() });
  let refundId: string;
  try {
    const refund = await razorpay.payments.refund(p.razorpay_payment_id, {
      amount: requested,
      speed: "normal",
      notes: { reason: "admin", purchaseId },
    });
    refundId = refund.id;
  } catch (err: unknown) {
    const e = err as { error?: { description?: string } };
    const detail = e?.error?.description ?? (err instanceof Error ? err.message : "Unknown error");
    console.error("Razorpay refund failed:", detail);
    return NextResponse.json({ error: `Razorpay refused the refund: ${detail}` }, { status: 502 });
  }

  const upd = {
    ...(full ? { status: "refunded" } : {}),
    refunded_amount: already + requested,
    refunded_at: new Date().toISOString(),
    refund_id: refundId,
  };
  let { error } = await admin.from("purchases").update(upd).eq("id", purchaseId);
  if (error && /refunded_amount|refunded_at|refund_id/.test(error.message) && full) {
    ({ error } = await admin.from("purchases").update({ status: "refunded" }).eq("id", purchaseId));
  }
  if (error) {
    // Money has moved; the webhook will retry the status change.
    console.error("Refund saved in Razorpay but purchase update failed:", error.message);
  }

  const cs = p.cheatsheets as { title?: string } | { title?: string }[] | null;
  const title = (Array.isArray(cs) ? cs[0]?.title : cs?.title) ?? "course";
  await logAudit(request, auth, {
    action: "refunded", entity: "order", entityId: purchaseId,
    summary: `${full ? "Refunded" : "Partially refunded"} ₹${(requested / 100).toLocaleString("en-IN")} of ₹${(paid / 100).toLocaleString("en-IN")} for “${title}” (${p.razorpay_payment_id})${full ? " — access removed" : ""}`,
    meta: { refundId, amount: requested, full },
  });

  return NextResponse.json({ ok: true, refundId, full });
}
