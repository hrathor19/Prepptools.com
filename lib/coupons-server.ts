import type { SupabaseClient } from "@supabase/supabase-js";
import { evaluateCoupon, normaliseCode, couponLabel, type Coupon } from "./coupons";

export type AppliedCoupon = { code: string; discount: number; finalAmount: number; label: string };

/** Looks up and evaluates a coupon for a course price. Missing table → "invalid code". */
export async function applyCoupon(
  admin: SupabaseClient,
  rawCode: unknown,
  cheatsheetId: string,
  price: number,
): Promise<{ ok: true; coupon: AppliedCoupon } | { ok: false; error: string }> {
  const code = normaliseCode(rawCode);
  if (!code) return { ok: false, error: "That coupon code isn't valid." };
  const { data, error } = await admin.from("coupons").select("*").eq("code", code).maybeSingle();
  if (error || !data) return { ok: false, error: "That coupon code isn't valid." };
  const c = data as Coupon;
  const res = evaluateCoupon(c, { cheatsheetId, price, now: Date.now() });
  if (!res.ok) return res;
  return { ok: true, coupon: { code, discount: res.discount, finalAmount: res.finalAmount, label: couponLabel(c) } };
}

/**
 * Reserves one use of a coupon for this buyer (30 minutes). Usage limits are
 * enforced atomically in the database, so simultaneous checkouts can't
 * exceed max_uses. Returns the reservation id.
 */
export async function claimCoupon(
  admin: SupabaseClient,
  code: string,
  userId: string,
): Promise<{ ok: true; reservationId: string } | { ok: false; error: string }> {
  const { data, error } = await admin.rpc("claim_coupon", { p_code: code, p_user: userId });
  if (error) {
    console.error("claim_coupon failed:", error.message);
    return { ok: false, error: "Coupons are temporarily unavailable. Please try again or buy without one." };
  }
  if (!data) return { ok: false, error: "This coupon has just reached its usage limit." };
  return { ok: true, reservationId: String(data) };
}

/** Frees a reservation (e.g. the payment order couldn't be created). Never throws. */
export async function releaseCoupon(admin: SupabaseClient, reservationId: string) {
  try {
    await admin.rpc("release_coupon", { p_reservation: reservationId });
  } catch (err) {
    console.error("release_coupon error:", err);
  }
}

/** Counts one use of a coupon once an order is paid, consuming its reservation. Never throws. */
export async function redeemCoupon(admin: SupabaseClient, code: string, reservationId?: string) {
  try {
    const { error } = reservationId
      ? await admin.rpc("consume_coupon", { p_code: code, p_reservation: reservationId })
      : await admin.rpc("redeem_coupon", { p_code: code });
    if (error) console.error("coupon redemption failed:", error.message);
  } catch (err) {
    console.error("coupon redemption error:", err);
  }
}
