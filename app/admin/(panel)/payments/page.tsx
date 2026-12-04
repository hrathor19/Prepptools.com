import Link from "next/link";
import { AlertTriangle, CheckCircle2, Percent, Undo2, Webhook, XCircle } from "lucide-react";
import { requireAdminPage, getAllAuthUsers, userLabel } from "@/lib/admin-users";
import { getAdminClient } from "@/lib/supabase";
import { getPurchases, getCourseOptions, isCompleted, razorpayPaymentUrl } from "@/lib/admin-commerce";
import { DAY, fmtDate, inr, num, requestNow, timeAgo } from "@/lib/admin-format";
import { Badge, Card, CardHeader, Empty, MigrationNotice, PageHeader, StatTile, Table, isMissingSchema } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payments" };

type PaymentEvent = {
  id: number;
  created_at: string;
  event: string;
  razorpay_payment_id: string | null;
  razorpay_order_id: string | null;
  user_id: string | null;
  cheatsheet_id: string | null;
  email: string | null;
  amount: number | null;
  error_code: string | null;
  error_description: string | null;
};

export default async function PaymentsPage() {
  await requireAdminPage();
  const now = requestNow();
  const since30 = new Date(now - 30 * DAY).toISOString();
  const admin = getAdminClient();

  const [failedRes, lastRes, purchases, users, courses] = await Promise.all([
    admin.from("payment_events")
      .select("id, created_at, event, razorpay_payment_id, razorpay_order_id, user_id, cheatsheet_id, email, amount, error_code, error_description")
      .eq("event", "payment.failed").order("created_at", { ascending: false }).limit(200),
    admin.from("payment_events").select("created_at, event").order("created_at", { ascending: false }).limit(1),
    getPurchases(),
    getAllAuthUsers(),
    getCourseOptions(),
  ]);

  const missing = isMissingSchema(failedRes.error);
  const failed = (failedRes.data ?? []) as PaymentEvent[];
  const lastEvent = (lastRes.data?.[0] ?? null) as { created_at: string; event: string } | null;
  const userById = new Map(users.map((u) => [u.id, u]));
  const courseTitle = new Map(courses.map((c) => [String(c.id), c.title]));

  const failed30 = failed.filter((f) => f.created_at >= since30).length;
  const paid30 = purchases.filter((p) => isCompleted(p) && p.amount > 0 && p.created_at >= since30).length;
  const failureRate = failed30 + paid30 ? (failed30 / (failed30 + paid30)) * 100 : 0;
  // Full refunds, plus partial ones (still "completed" with refunded_amount > 0).
  const refundedOf = (p: (typeof purchases)[number]) => p.refunded_amount || (p.status === "refunded" ? p.paid_amount : 0);
  const refunds = purchases.filter((p) => p.status === "refunded" || p.refunded_amount > 0).sort((a, b) => (b.refunded_at ?? b.created_at).localeCompare(a.refunded_at ?? a.created_at));
  const refundTotal = refunds.reduce((a, p) => a + refundedOf(p), 0);
  const webhookSecretSet = !!process.env.RAZORPAY_WEBHOOK_SECRET;

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Failed payments and refunds reported by Razorpay webhooks." />

      {missing && <MigrationNotice feature="payment tracking" />}

      {/* Webhook status */}
      <Card>
        <div className="flex flex-wrap items-start gap-4 p-5">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${lastEvent ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
            <Webhook className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-gray-900">Razorpay webhook</h2>
              {lastEvent
                ? <Badge tone="success" dot>Receiving events</Badge>
                : <Badge tone="warning" dot>{webhookSecretSet ? "No events yet" : "Not set up"}</Badge>}
            </div>
            {lastEvent ? (
              <p className="mt-1 text-sm text-gray-600">
                Last event <span className="font-mono text-xs">{lastEvent.event}</span> {timeAgo(lastEvent.created_at, now)} ({fmtDate(lastEvent.created_at, true)}).
                Purchases are saved even if a buyer closes the tab before checkout finishes.
              </p>
            ) : (
              <div className="mt-2 text-sm text-gray-600">
                <p>Without the webhook, a purchase is only saved if the buyer&apos;s browser finishes checkout, and refunds made in Razorpay don&apos;t show up here. To set it up:</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5">
                  <li>Razorpay Dashboard → <span className="font-medium">Settings → Webhooks → Add new webhook</span>.</li>
                  <li>Webhook URL: <code className="rounded bg-gray-100 px-1 py-0.5 font-mono text-xs">https://&lt;your-domain&gt;/api/razorpay/webhook</code></li>
                  <li>Active events: <code className="font-mono text-xs">payment.captured</code>, <code className="font-mono text-xs">payment.failed</code>, <code className="font-mono text-xs">refund.processed</code>.</li>
                  <li>Choose a secret and add it to your hosting environment as <code className="rounded bg-gray-100 px-1 py-0.5 font-mono text-xs">RAZORPAY_WEBHOOK_SECRET</code>{webhookSecretSet ? " (already set ✓)" : ""}, then redeploy.</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Failed payments" period="Last 30 days" value={num(failed30)} icon={XCircle} tone={failed30 ? "warning" : "default"} />
        <StatTile label="Failure rate" period="Failed ÷ attempts, 30 days" value={`${failureRate.toFixed(1)}%`} icon={Percent}
          foot={`${num(paid30)} paid · ${num(failed30)} failed`} />
        <StatTile label="Refunds" period="All time" value={num(refunds.length)} icon={Undo2} foot={`${inr(refundTotal)} returned`} />
      </div>

      <Card>
        <CardHeader title="Failed payments" subtitle="Reach out: most failures are bank declines or UPI timeouts, and buyers often retry with help" />
        {failed.length === 0 ? (
          <Empty text={missing ? "Run the migration to start tracking" : "No failed payments"} hint={lastEvent || missing ? undefined : "These appear once the webhook is set up."} />
        ) : (
          <Table head={[{ label: "When" }, { label: "Customer" }, { label: "Course" }, { label: "Amount", align: "right" }, { label: "Reason" }, { label: "Payment" }]}>
            {failed.map((f) => {
              const u = f.user_id ? userById.get(f.user_id) : undefined;
              return (
                <tr key={f.id} className="hover:bg-gray-50/70">
                  <td className="whitespace-nowrap px-5 py-3">
                    <p className="text-gray-900">{fmtDate(f.created_at)}</p>
                    <p className="text-xs text-gray-400">{timeAgo(f.created_at, now)}</p>
                  </td>
                  <td className="px-5 py-3">
                    {f.user_id ? (
                      <Link href={`/admin/users/${f.user_id}`} className="block max-w-[200px] truncate font-medium text-gray-900 hover:text-blue-700">{userLabel(u, f.user_id)}</Link>
                    ) : null}
                    {f.email && <a href={`mailto:${f.email}`} className="block max-w-[200px] truncate text-xs text-gray-500 hover:text-blue-700">{f.email}</a>}
                    {!f.user_id && !f.email && <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-5 py-3"><p className="max-w-[220px] truncate text-gray-700">{f.cheatsheet_id ? courseTitle.get(f.cheatsheet_id) ?? "Unknown course" : "—"}</p></td>
                  <td className="whitespace-nowrap px-5 py-3 text-right tabular-nums text-gray-900">{f.amount != null ? inr(f.amount) : "—"}</td>
                  <td className="px-5 py-3">
                    <p className="max-w-[280px] text-gray-700">{f.error_description ?? "Unknown"}</p>
                    {f.error_code && <p className="font-mono text-[11px] text-gray-400">{f.error_code}</p>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    {f.razorpay_payment_id ? (
                      <a href={razorpayPaymentUrl(f.razorpay_payment_id)} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-gray-600 hover:text-blue-700">{f.razorpay_payment_id}</a>
                    ) : "—"}
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>

      <Card>
        <CardHeader title="Refunds" subtitle="Full refunds remove course access; partial refunds keep it" />
        {refunds.length === 0 ? (
          <Empty text="No refunds" hint="Refund a paid order from the Orders page or a customer's profile." />
        ) : (
          <Table head={[{ label: "Refunded" }, { label: "Customer" }, { label: "Course" }, { label: "Amount", align: "right" }, { label: "Refund ID" }]}>
            {refunds.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50/70">
                <td className="whitespace-nowrap px-5 py-3 text-gray-900">
                  {p.refunded_at ? fmtDate(p.refunded_at) : <span className="text-gray-400">Unknown date</span>}
                  <p className="text-xs text-gray-400">Bought {fmtDate(p.created_at)}</p>
                </td>
                <td className="px-5 py-3">
                  <Link href={`/admin/users/${p.user_id}`} className="block max-w-[200px] truncate font-medium text-gray-900 hover:text-blue-700">{userLabel(userById.get(p.user_id), p.user_id)}</Link>
                </td>
                <td className="px-5 py-3"><p className="max-w-[240px] truncate text-gray-700">{p.courseTitle}</p></td>
                <td className="whitespace-nowrap px-5 py-3 text-right">
                  <p className="font-semibold tabular-nums text-gray-900">{inr(refundedOf(p))}</p>
                  <p className="text-xs text-gray-400">{p.status === "refunded" ? "Full" : `Partial of ${inr(p.paid_amount)}`}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-gray-500">
                  {p.refund_id ?? (p.razorpay_payment_id ? (
                    <a href={razorpayPaymentUrl(p.razorpay_payment_id)} target="_blank" rel="noopener noreferrer" className="hover:text-blue-700">{p.razorpay_payment_id}</a>
                  ) : "—")}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {failed30 > 0 && failureRate > 20 && (
        <p className="flex items-center gap-2 text-sm text-amber-700">
          <AlertTriangle className="h-4 w-4" /> More than 1 in 5 payment attempts failed this month. Check Razorpay for a payment method or bank outage.
        </p>
      )}
      {lastEvent && failed30 === 0 && (
        <p className="flex items-center gap-2 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" /> No failed payments in the last 30 days.</p>
      )}
    </div>
  );
}
