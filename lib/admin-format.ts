// Shared formatting helpers for admin pages. All dates are shown in IST.

export const TZ = "Asia/Kolkata";
export const DAY = 86_400_000;

/** Request timestamp for server components (they render once per request). */
export const requestNow = () => Date.now();

/** Amounts are stored in paise (Razorpay convention). */
export const inr = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format((paise ?? 0) / 100);

export const num = (n: number) => n.toLocaleString("en-IN");

export const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // YYYY-MM-DD
export const dayLabel = (d: Date) => new Intl.DateTimeFormat("en-IN", { timeZone: TZ, day: "numeric", month: "short" }).format(d);

export function fmtDate(iso: string | null | undefined, withTime = false) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(new Date(iso));
}

export function timeAgo(iso: string | null | undefined, now: number) {
  if (!iso) return "—";
  const s = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return fmtDate(iso);
}

export type DailyPoint = { key: string; label: string; value: number; count: number };

/** Bucket items into the last `days` IST calendar days (oldest first). */
export function dailySeries<T>(items: T[], now: number, getDate: (t: T) => string, getValue: (t: T) => number = () => 1, days = 30): DailyPoint[] {
  const byDay = new Map<string, { value: number; count: number }>();
  for (const it of items) {
    const k = dayKey(new Date(getDate(it)));
    const e = byDay.get(k) ?? { value: 0, count: 0 };
    e.value += getValue(it);
    e.count += 1;
    byDay.set(k, e);
  }
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(now - (days - 1 - i) * DAY);
    const k = dayKey(d);
    return { key: k, label: dayLabel(d), ...(byDay.get(k) ?? { value: 0, count: 0 }) };
  });
}

export function pctChange(cur: number, prev: number): number | null | "new" {
  if (prev === 0) return cur > 0 ? "new" : null;
  return Math.round(((cur - prev) / prev) * 100);
}

type SP = Record<string, string | string[] | undefined>;

/** First value of a search param as a trimmed string. */
export const param = (sp: SP, key: string) => {
  const v = sp[key];
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
};

/** Build a URL keeping current params, applying overrides ("" removes a key). */
export function withParams(path: string, sp: SP, overrides: Record<string, string | number>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    const val = Array.isArray(v) ? v[0] : v;
    if (val) q.set(k, val);
  }
  for (const [k, v] of Object.entries(overrides)) {
    if (v === "" || v === undefined) q.delete(k);
    else q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `${path}?${s}` : path;
}
