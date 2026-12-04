import { getAdminClient } from "./supabase";

export type Purchase = {
  id: string;
  user_id: string;
  cheatsheet_id: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  /** Net paise kept: paid_amount − refunded_amount. Use this for revenue. */
  amount: number;
  /** What the customer originally paid (paise). */
  paid_amount: number;
  /** Refunded so far (paise); a partial refund keeps status "completed". */
  refunded_amount: number;
  status: string;
  created_at: string;
  courseTitle: string;
  // Present once the admin-features migration has run.
  coupon_code?: string | null;
  discount_amount?: number | null;
  refunded_at?: string | null;
  refund_id?: string | null;
};

type Row = Omit<Purchase, "courseTitle" | "paid_amount" | "refunded_amount"> & { refunded_amount?: number | null; cheatsheets: { title: string } | { title: string }[] | null };

const PAGE = 1000; // PostgREST's default max rows per request
const MAX_ROWS = 100_000;

/** Every purchase (any status), newest first, with the course title joined. */
export async function getPurchases(): Promise<Purchase[]> {
  const admin = getAdminClient();
  const rows: Row[] = [];
  for (let from = 0; from < MAX_ROWS; from += PAGE) {
    const { data, error } = await admin
      .from("purchases")
      .select("*, cheatsheets(title)")
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) {
      console.error("getPurchases failed:", error.message);
      break;
    }
    rows.push(...((data ?? []) as unknown as Row[]));
    if (!data || data.length < PAGE) break;
  }
  return rows.map(({ cheatsheets, ...p }) => ({
    ...p,
    paid_amount: p.amount ?? 0,
    refunded_amount: p.refunded_amount ?? 0,
    amount: Math.max(0, (p.amount ?? 0) - (p.refunded_amount ?? 0)),
    courseTitle: (Array.isArray(cheatsheets) ? cheatsheets[0]?.title : cheatsheets?.title) ?? "Deleted course",
  }));
}

/** A real Razorpay payment that can be refunded (not a 100%-off coupon order). */
export const isRefundable = (p: Pick<Purchase, "status" | "amount" | "razorpay_payment_id">) =>
  p.status === "completed" && p.amount > 0 && !!p.razorpay_payment_id && !p.razorpay_payment_id.startsWith("free_");

export const isCompleted = (p: Purchase) => p.status === "completed";

/** Razorpay dashboard deep link for a payment. */
export const razorpayPaymentUrl = (paymentId: string) => `https://dashboard.razorpay.com/app/payments/${encodeURIComponent(paymentId)}`;

export async function getCourseOptions() {
  const { data } = await getAdminClient().from("cheatsheets").select("id, title").order("title");
  return (data ?? []) as { id: string; title: string }[];
}
