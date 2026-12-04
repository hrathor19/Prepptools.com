import type { SupabaseClient } from "@supabase/supabase-js";
import type { Orders } from "razorpay/dist/types/orders";
import type { Payments } from "razorpay/dist/types/payments";
import { normaliseCode } from "./coupons";
import { redeemCoupon } from "./coupons-server";

export type FulfilResult =
  | { ok: true; created: boolean }
  | { ok: false; status: number; error: string };

const note = (o: Orders.RazorpayOrder, k: string) => {
  const v = o.notes?.[k];
  return typeof v === "string" || typeof v === "number" ? String(v) : undefined;
};

/**
 * Saves a purchase for a captured Razorpay payment. Shared by the client
 * verify call and the webhook, so a purchase is recorded even if the buyer
 * closes the tab. Course, user and amount come from Razorpay's own order
 * record (notes set server-side at order creation), never from the client.
 *
 * `expectedUserId`: when set (verify route), the order must belong to that user.
 */
export async function fulfilOrder(
  admin: SupabaseClient,
  order: Orders.RazorpayOrder,
  payment: Payments.RazorpayPayment,
  expectedUserId?: string,
): Promise<FulfilResult> {
  if (payment.order_id !== order.id || payment.status !== "captured") {
    return { ok: false, status: 400, error: "Payment not captured" };
  }

  const cheatsheetId = note(order, "cheatsheetId");
  const userId = note(order, "userId");
  if (!cheatsheetId || !userId) return { ok: false, status: 400, error: "Order is missing course details" };
  if (expectedUserId && userId !== expectedUserId) {
    return { ok: false, status: 403, error: "Order does not belong to this user" };
  }

  const { data: sheet } = await admin.from("cheatsheets").select("id, price").eq("id", cheatsheetId).single();
  if (!sheet) return { ok: false, status: 404, error: "Course not found" };

  const couponCode = normaliseCode(note(order, "couponCode"));
  const discount = couponCode ? Math.max(0, Number(note(order, "discount") ?? 0)) : 0;
  // No "coupon still exists" check: notes are written server-side when the
  // order is created (only our key can create orders), and the buyer has
  // already paid — deleting or pausing a coupon mid-checkout must not lose
  // their purchase.
  if (Number(order.amount) !== Number(sheet.price) - discount) {
    return { ok: false, status: 400, error: "Order amount does not match course price" };
  }

  // Idempotent: verify + webhook (and replays) must not create duplicates.
  const { data: existing } = await admin
    .from("purchases")
    .select("id")
    .eq("razorpay_order_id", order.id)
    .maybeSingle();
  if (existing) return { ok: true, created: false };

  const base = {
    user_id: userId,
    cheatsheet_id: cheatsheetId,
    razorpay_order_id: order.id,
    razorpay_payment_id: payment.id,
    amount: Number(order.amount),
    status: "completed",
  };
  const extra = couponCode ? { coupon_code: couponCode, discount_amount: discount } : {};

  let { error } = await admin.from("purchases").insert({ ...base, ...extra });
  if (error && couponCode && /coupon_code|discount_amount/.test(error.message)) {
    ({ error } = await admin.from("purchases").insert(base)); // migration not run yet
  }

  if (error?.code === "23505") {
    // A unique (user, course) constraint and an earlier refunded purchase:
    // reactivate that row for the new payment.
    const { data: old } = await admin
      .from("purchases")
      .select("id, status")
      .eq("user_id", userId)
      .eq("cheatsheet_id", cheatsheetId)
      .maybeSingle();
    if (old && old.status === "completed") return { ok: true, created: false };
    if (old) {
      const upd = { ...base, created_at: new Date().toISOString(), refunded_at: null, refund_id: null, ...extra };
      let r = await admin.from("purchases").update(upd).eq("id", old.id);
      if (r.error && /coupon_code|discount_amount|refunded_at|refund_id/.test(r.error.message)) {
        r = await admin.from("purchases").update({ ...base, created_at: upd.created_at }).eq("id", old.id);
      }
      error = r.error;
    }
  }

  if (error) {
    console.error("Purchase save failed:", error.message);
    return { ok: false, status: 500, error: "Failed to save purchase. Contact support." };
  }

  if (couponCode) await redeemCoupon(admin, couponCode, note(order, "couponReservation") || undefined);
  return { ok: true, created: true };
}
