import Link from "next/link";
import { TicketPercent, Repeat, IndianRupee, BadgePercent } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-users";
import { getAdminClient } from "@/lib/supabase";
import { getCourseOptions, getPurchases, isCompleted } from "@/lib/admin-commerce";
import { couponLabel, couponState, type Coupon, type CouponState } from "@/lib/coupons";
import { fmtDate, inr, num, param, requestNow } from "@/lib/admin-format";
import { Badge, Card, CardHeader, Empty, MigrationNotice, PageHeader, StatTile, Table, isMissingSchema } from "@/components/admin/ui";
import CouponForm from "@/components/admin/CouponForm";
import CouponActions, { CopyCode } from "@/components/admin/CouponActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Coupons" };

const STATE: Record<CouponState, { label: string; tone: "success" | "neutral" | "warning" | "danger" }> = {
  active: { label: "Active", tone: "success" },
  paused: { label: "Paused", tone: "neutral" },
  expired: { label: "Expired", tone: "warning" },
  used_up: { label: "Used up", tone: "warning" },
};

export default async function CouponsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const now = requestNow();

  const [couponsRes, purchases, courses] = await Promise.all([
    getAdminClient().from("coupons").select("*").order("created_at", { ascending: false }),
    getPurchases(),
    getCourseOptions(),
  ]);

  if (couponsRes.error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Coupons" description="Discount codes customers can apply at checkout." />
        {isMissingSchema(couponsRes.error) ? <MigrationNotice feature="coupons" /> : (
          <Card><Empty text="Couldn't load coupons" hint={couponsRes.error.message} /></Card>
        )}
      </div>
    );
  }

  const coupons = (couponsRes.data ?? []) as Coupon[];
  const courseTitle = new Map(courses.map((c) => [c.id, c.title]));

  const withCoupon = purchases.filter((p) => isCompleted(p) && p.coupon_code);
  const byCode = new Map<string, { orders: number; revenue: number; discount: number }>();
  for (const p of withCoupon) {
    const e = byCode.get(p.coupon_code!) ?? { orders: 0, revenue: 0, discount: 0 };
    e.orders += 1;
    e.revenue += p.amount;
    e.discount += p.discount_amount ?? 0;
    byCode.set(p.coupon_code!, e);
  }
  const totals = [...byCode.values()].reduce((a, e) => ({ orders: a.orders + e.orders, revenue: a.revenue + e.revenue, discount: a.discount + e.discount }), { orders: 0, revenue: 0, discount: 0 });
  const activeCount = coupons.filter((c) => couponState(c, now) === "active").length;

  return (
    <div className="space-y-6">
      <PageHeader title="Coupons" description="Discount codes customers can apply at checkout. Every code is re-checked on the server before payment.">
        <CouponForm key={param(sp, "new")} courses={courses} defaultOpen={param(sp, "new") === "1"} />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Active coupons" period="Usable right now" value={num(activeCount)} icon={TicketPercent} foot={`${num(coupons.length)} total`} />
        <StatTile label="Redemptions" period="Paid orders with a code" value={num(totals.orders)} icon={Repeat}
          href={totals.orders ? "/admin/orders?coupon=ANY&status=completed" : undefined} />
        <StatTile label="Revenue via coupons" period="All time" value={inr(totals.revenue)} icon={IndianRupee} />
        <StatTile label="Discount given" period="All time" value={inr(totals.discount)} icon={BadgePercent} />
      </div>

      <Card>
        <CardHeader title="All coupons" subtitle="Pause a code to stop new uses but keep its history" />
        {coupons.length === 0 ? (
          <Empty text="No coupons yet" hint="Create one for a launch, a giveaway or a festival sale." />
        ) : (
          <Table head={[
            { label: "Code" }, { label: "Discount" }, { label: "Applies to" }, { label: "Used", align: "right" },
            { label: "Expires" }, { label: "Status" }, { label: "Revenue", align: "right" }, { label: "", className: "w-px" },
          ]}>
            {coupons.map((c) => {
              const state = couponState(c, now);
              const stats = byCode.get(c.code);
              return (
                <tr key={c.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-mono font-semibold text-gray-900">{c.code}</span>
                      <CopyCode code={c.code} />
                    </span>
                    {c.description && <p className="max-w-[220px] truncate text-xs text-gray-500">{c.description}</p>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-700">{couponLabel(c)}</td>
                  <td className="px-5 py-3"><p className="max-w-[220px] truncate text-gray-700">{c.cheatsheet_id ? courseTitle.get(c.cheatsheet_id) ?? "Deleted course" : "All courses"}</p></td>
                  <td className="whitespace-nowrap px-5 py-3 text-right tabular-nums text-gray-700">
                    {num(c.used_count)}{c.max_uses != null && <span className="text-gray-400"> / {num(c.max_uses)}</span>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-600">{c.expires_at ? fmtDate(c.expires_at) : <span className="text-gray-400">Never</span>}</td>
                  <td className="px-5 py-3"><Badge tone={STATE[state].tone} dot>{STATE[state].label}</Badge></td>
                  <td className="whitespace-nowrap px-5 py-3 text-right tabular-nums">
                    {stats ? (
                      <Link href={`/admin/orders?coupon=${encodeURIComponent(c.code)}&status=completed`} className="font-medium text-gray-900 hover:text-blue-700">
                        {inr(stats.revenue)}
                      </Link>
                    ) : <span className="text-gray-400">—</span>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3"><CouponActions id={c.id} code={c.code} active={c.active} used={c.used_count} /></td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </div>
  );
}
