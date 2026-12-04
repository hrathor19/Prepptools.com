import { normaliseCode, type CouponKind } from "./coupons";

export type CouponInput = {
  code: string;
  description: string | null;
  kind: CouponKind;
  value: number; // percent 1–100, or paise
  cheatsheet_id: string | null;
  max_uses: number | null;
  expires_at: string | null;
};

/** Validates the admin coupon form. Fixed amounts arrive in rupees and are stored in paise. */
export function parseCouponInput(body: Record<string, unknown>): { ok: true; data: CouponInput } | { ok: false; error: string } {
  const code = normaliseCode(body.code);
  if (!code) return { ok: false, error: "Code must be 3–32 characters: letters, numbers, - or _." };

  const kind = body.kind === "fixed" ? "fixed" : body.kind === "percent" ? "percent" : null;
  if (!kind) return { ok: false, error: "Choose a percentage or a fixed amount." };

  const raw = Number(body.value);
  if (!Number.isFinite(raw) || raw <= 0) return { ok: false, error: "Enter a discount greater than 0." };
  let value: number;
  if (kind === "percent") {
    if (!Number.isInteger(raw) || raw > 100) return { ok: false, error: "Percentage must be a whole number from 1 to 100." };
    value = raw;
  } else {
    value = Math.round(raw * 100);
    if (value < 100) return { ok: false, error: "A fixed discount must be at least ₹1." };
  }

  let max_uses: number | null = null;
  if (body.maxUses !== undefined && body.maxUses !== null && body.maxUses !== "") {
    const n = Number(body.maxUses);
    if (!Number.isInteger(n) || n < 1) return { ok: false, error: "Usage limit must be a whole number of at least 1." };
    max_uses = n;
  }

  let expires_at: string | null = null;
  if (typeof body.expiresAt === "string" && body.expiresAt) {
    const t = new Date(body.expiresAt).getTime();
    if (!Number.isFinite(t)) return { ok: false, error: "Expiry date is invalid." };
    if (t <= Date.now()) return { ok: false, error: "Expiry must be in the future." };
    expires_at = new Date(t).toISOString();
  }

  const description = typeof body.description === "string" && body.description.trim() ? body.description.trim().slice(0, 200) : null;
  const cheatsheet_id = typeof body.cheatsheetId === "string" && body.cheatsheetId ? body.cheatsheetId : null;

  return { ok: true, data: { code, description, kind, value, cheatsheet_id, max_uses, expires_at } };
}
