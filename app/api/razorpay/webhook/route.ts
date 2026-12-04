import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import Razorpay from "razorpay";
import type { Payments } from "razorpay/dist/types/payments";
import { getAdminClient } from "@/lib/supabase";
import { fulfilOrder } from "@/lib/purchase-fulfil";

// Razorpay → Settings → Webhooks. URL: https://<domain>/api/razorpay/webhook
// Events: payment.captured, payment.failed, refund.processed. Secret → RAZORPAY_WEBHOOK_SECRET.

type Entity = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : null);
const int = (v: unknown) => (typeof v === "number" ? v : Number.isFinite(Number(v)) ? Number(v) : null);

function safeEqualHex(a: string, b: string) {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });

  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  if (!signature || !safeEqualHex(expected, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let body: { event?: string; payload?: Record<string, { entity?: Entity }> };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = body.event ?? "unknown";
  const eventId = request.headers.get("x-razorpay-event-id");
  const payment = (body.payload?.payment?.entity ?? {}) as Entity;
  const refund = (body.payload?.refund?.entity ?? null) as Entity | null;
  const notes = (payment.notes ?? {}) as Entity;
  const admin = getAdminClient();

  // Record the event (idempotency via unique event_id). A duplicate means
  // Razorpay is retrying something we already handled.
  const { error: logErr } = await admin.from("payment_events").insert({
    event_id: eventId,
    event,
    razorpay_payment_id: str(payment.id) ?? str(refund?.payment_id),
    razorpay_order_id: str(payment.order_id),
    user_id: str(notes.userId),
    cheatsheet_id: str(notes.cheatsheetId),
    email: str(payment.email),
    amount: int(refund?.amount ?? payment.amount),
    status: str(refund?.status ?? payment.status),
    error_code: str(payment.error_code),
    error_description: str(payment.error_description) ?? str(payment.error_reason),
    payload: body,
  });
  if (logErr?.code === "23505") return NextResponse.json({ ok: true, duplicate: true });
  if (logErr) console.error("payment_events insert failed:", logErr.message); // keep handling anyway

  try {
    if (event === "payment.captured" || event === "order.paid") {
      await handleCaptured(admin, payment);
    } else if (event === "refund.processed" || event === "refund.created") {
      await handleRefund(admin, payment, refund);
    }
    // payment.failed: the event row above is the record.
  } catch (err) {
    console.error(`Webhook ${event} handling failed:`, err);
    // 500 so Razorpay retries; remove the event row so the retry isn't treated as a duplicate.
    if (eventId) await admin.from("payment_events").delete().eq("event_id", eventId);
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

async function handleCaptured(admin: ReturnType<typeof getAdminClient>, payment: Entity) {
  const orderId = str(payment.order_id);
  if (!orderId || payment.status !== "captured") return;
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw new Error("Razorpay keys not configured");
  const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID.trim(), key_secret: process.env.RAZORPAY_KEY_SECRET.trim() });
  const order = await razorpay.orders.fetch(orderId);
  const result = await fulfilOrder(admin, order, payment as unknown as Payments.RazorpayPayment);
  // Business-rule rejections (wrong amount, unknown course) won't fix themselves on retry: log only.
  if (!result.ok) {
    if (result.status >= 500) throw new Error(result.error);
    console.warn(`Webhook: captured payment ${String(payment.id)} not fulfilled: ${result.error}`);
  }
}

async function handleRefund(admin: ReturnType<typeof getAdminClient>, payment: Entity, refund: Entity | null) {
  const paymentId = str(refund?.payment_id) ?? str(payment.id);
  if (!paymentId) return;
  const amount = int(payment.amount);
  const refunded = int(payment.amount_refunded) ?? int(refund?.amount);
  if (refunded == null) return;
  const full = amount != null && refunded >= amount;

  // Razorpay's amount_refunded is the running total, so this is idempotent and
  // also picks up refunds issued directly in the Razorpay dashboard.
  const upd = {
    ...(full ? { status: "refunded" } : {}),
    refunded_amount: refunded,
    refunded_at: new Date().toISOString(),
    refund_id: str(refund?.id),
  };
  let { error } = await admin.from("purchases").update(upd).eq("razorpay_payment_id", paymentId).neq("status", "refunded");
  if (error && /refunded_amount|refunded_at|refund_id/.test(error.message)) {
    if (!full) return; // partial refund before the migration: nothing to record
    ({ error } = await admin.from("purchases").update({ status: "refunded" }).eq("razorpay_payment_id", paymentId));
  }
  if (error) throw new Error(error.message);
}
