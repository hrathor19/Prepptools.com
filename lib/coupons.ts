// Coupon rules shared by checkout (validate / create-order / fulfil) and the admin panel.

export type CouponKind = "percent" | "fixed";

export type Coupon = {
  id: string;
  code: string;
  description: string | null;
  kind: CouponKind;
  value: number; // percent: 1–100 · fixed: paise
  cheatsheet_id: string | null;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  active: boolean;
  created_at: string;
};

const CODE_RE = /^[A-Z0-9_-]{3,32}$/;

/** Uppercased, trimmed code, or null if it isn't a valid code shape. */
export function normaliseCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  return CODE_RE.test(code) ? code : null;
}

export type CouponResult =
  | { ok: true; discount: number; finalAmount: number }
  | { ok: false; error: string };

export type CouponState = "active" | "paused" | "expired" | "used_up";

export function couponState(c: Coupon, now: number): CouponState {
  if (!c.active) return "paused";
  if (c.expires_at && new Date(c.expires_at).getTime() <= now) return "expired";
  if (c.max_uses != null && c.used_count >= c.max_uses) return "used_up";
  return "active";
}

/** Pure: what this coupon does to this course's price right now. */
export function evaluateCoupon(
  c: Coupon,
  { cheatsheetId, price, now }: { cheatsheetId: string; price: number; now: number },
): CouponResult {
  const state = couponState(c, now);
  if (state === "paused") return { ok: false, error: "This coupon is no longer active." };
  if (state === "expired") return { ok: false, error: "This coupon has expired." };
  if (state === "used_up") return { ok: false, error: "This coupon has reached its usage limit." };
  if (c.cheatsheet_id && String(c.cheatsheet_id) !== String(cheatsheetId)) {
    return { ok: false, error: "This coupon isn't valid for this course." };
  }
  const raw = c.kind === "percent" ? Math.round((price * c.value) / 100) : c.value;
  const discount = Math.max(0, Math.min(raw, price));
  let finalAmount = price - discount;
  // Razorpay's minimum charge is ₹1; anything between free and ₹1 becomes ₹1.
  if (finalAmount > 0 && finalAmount < 100) finalAmount = 100;
  return { ok: true, discount: price - finalAmount, finalAmount };
}

/** "20% off" / "₹150 off" */
export function couponLabel(c: Pick<Coupon, "kind" | "value">): string {
  return c.kind === "percent" ? `${c.value}% off` : `₹${(c.value / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })} off`;
}

/** Random, readable code: no 0/O/1/I. */
export function generateCode(prefix = "PREPP"): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `${prefix}-${s}`;
}
