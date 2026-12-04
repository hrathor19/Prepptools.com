import Link from "next/link";
import { ExternalLink, IndianRupee, ShoppingBag, Receipt, Users } from "lucide-react";
import { getPurchases, getCourseOptions, razorpayPaymentUrl, isCompleted, isRefundable } from "@/lib/admin-commerce";
import RefundButton from "@/components/admin/RefundButton";
import { getAllAuthUsers, requireAdminPage, userLabel } from "@/lib/admin-users";
import { DAY, fmtDate, inr, num, param, requestNow, timeAgo, withParams } from "@/lib/admin-format";
import { Badge, Card, Empty, Field, FilterBar, PageHeader, Pagination, StatTile, Table, inputCls } from "@/components/admin/ui";
import ExportCsvButton from "@/components/admin/ExportCsvButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orders" };

const PER_PAGE = 25;
const RANGES = { "7": "Last 7 days", "30": "Last 30 days", "90": "Last 90 days", all: "All time" } as const;

const statusTone = (s: string) => (s === "completed" ? "success" : s === "failed" ? "danger" : s === "refunded" ? "neutral" : "warning");

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const q = param(sp, "q").toLowerCase();
  const course = param(sp, "course");
  const coupon = param(sp, "coupon").toUpperCase(); // "" | "ANY" | specific code
  const status = param(sp, "status") || "completed";
  const range = (param(sp, "range") || "all") as keyof typeof RANGES;
  const page = Math.max(1, Number(param(sp, "page")) || 1);
  const now = requestNow();

  const [purchases, users, courses] = await Promise.all([getPurchases(), getAllAuthUsers(), getCourseOptions()]);
  const userById = new Map(users.map((u) => [u.id, u]));
  const statuses = [...new Set(purchases.map((p) => p.status))].sort();
  const couponCodes = [...new Set(purchases.map((p) => p.coupon_code).filter((c): c is string => !!c))].sort();

  const since = range === "all" ? 0 : now - Number(range) * DAY;
  const filtered = purchases.filter((p) => {
    if (status !== "all" && p.status !== status) return false;
    if (course && p.cheatsheet_id !== course) return false;
    if (coupon === "ANY" && !p.coupon_code) return false;
    if (coupon && coupon !== "ANY" && p.coupon_code !== coupon) return false;
    if (since && new Date(p.created_at).getTime() < since) return false;
    if (q) {
      const u = userById.get(p.user_id);
      const hay = [u?.email, u?.name, p.razorpay_payment_id, p.razorpay_order_id, p.courseTitle, p.coupon_code].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const paid = filtered.filter(isCompleted);
  const revenue = paid.reduce((a, p) => a + p.amount, 0);
  const buyers = new Set(paid.map((p) => p.user_id)).size;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const rows = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const filtersActive = !!(q || course || coupon || status !== "completed" || range !== "all");

  return (
    <div className="space-y-6">
      <PageHeader title="Orders" description="Every course purchase, with payment references for support and reconciliation.">
        <ExportCsvButton
          filename={`orders-${new Date(now).toISOString().slice(0, 10)}.csv`}
          headers={["Date (IST)", "Customer", "Email", "Course", "Amount (INR)", "Coupon", "Discount (INR)", "Status", "Razorpay payment ID", "Razorpay order ID"]}
          rows={filtered.map((p) => {
            const u = userById.get(p.user_id);
            return [fmtDate(p.created_at, true), u?.name ?? "", u?.email ?? "", p.courseTitle, (p.amount / 100).toFixed(2), p.coupon_code ?? "", ((p.discount_amount ?? 0) / 100).toFixed(2), p.status, p.razorpay_payment_id, p.razorpay_order_id];
          })}
        />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Revenue" period={RANGES[range]} value={inr(revenue)} icon={IndianRupee} foot="Completed orders matching filters" />
        <StatTile label="Paid orders" period={RANGES[range]} value={num(paid.length)} icon={ShoppingBag} foot={`${num(filtered.length)} orders in view`} />
        <StatTile label="Average order" period={RANGES[range]} value={inr(paid.length ? revenue / paid.length : 0)} icon={Receipt} />
        <StatTile label="Unique buyers" period={RANGES[range]} value={num(buyers)} icon={Users} />
      </div>

      <Card>
        <FilterBar action="/admin/orders" resetHref="/admin/orders" active={filtersActive}>
          <Field label="Search" grow>
            <input name="q" defaultValue={param(sp, "q")} placeholder="Email, name, payment or order ID…" className={inputCls} />
          </Field>
          <Field label="Course">
            <select name="course" defaultValue={course} className={`${inputCls} max-w-[220px]`}>
              <option value="">All courses</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select name="status" defaultValue={status} className={inputCls}>
              <option value="all">All statuses</option>
              {[...new Set(["completed", "refunded", ...statuses])].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
            </select>
          </Field>
          {couponCodes.length > 0 && (
            <Field label="Coupon">
              <select name="coupon" defaultValue={coupon} className={inputCls}>
                <option value="">Any or none</option>
                <option value="ANY">Used a coupon</option>
                {couponCodes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
          )}
          <Field label="Date">
            <select name="range" defaultValue={range} className={inputCls}>
              {Object.entries(RANGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
        </FilterBar>

        {rows.length === 0 ? (
          <Empty text={purchases.length ? "No orders match these filters" : "No orders yet"} hint={purchases.length ? "Try widening the date range or clearing the search." : "Purchases will appear here as soon as someone buys a course."} />
        ) : (
          <Table
            head={[
              { label: "Date" },
              { label: "Customer" },
              { label: "Course" },
              { label: "Amount", align: "right" },
              { label: "Status" },
              { label: "Payment" },
              { label: "", className: "w-px" },
            ]}
          >
            {rows.map((p) => {
              const u = userById.get(p.user_id);
              return (
                <tr key={p.id} className="hover:bg-gray-50/70">
                  <td className="whitespace-nowrap px-5 py-3">
                    <p className="text-gray-900">{fmtDate(p.created_at)}</p>
                    <p className="text-xs text-gray-400">{timeAgo(p.created_at, now)}</p>
                  </td>
                  <td className="px-5 py-3">
                    <Link href={`/admin/users/${p.user_id}`} className="group block max-w-[220px]">
                      <p className="truncate font-medium text-gray-900 group-hover:text-blue-700">{userLabel(u, p.user_id)}</p>
                      {u?.name && <p className="truncate text-xs text-gray-500">{u.email}</p>}
                    </Link>
                  </td>
                  <td className="px-5 py-3"><p className="max-w-[260px] truncate text-gray-700">{p.courseTitle}</p></td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <p className="font-semibold tabular-nums text-gray-900">{inr(p.amount)}</p>
                    {p.refunded_amount > 0 && p.status === "completed" && (
                      <p className="mt-0.5 text-xs text-gray-500" title={`Paid ${inr(p.paid_amount)}`}>
                        <span className="tabular-nums">{inr(p.refunded_amount)}</span> refunded
                      </p>
                    )}
                    {p.coupon_code && (
                      <p className="mt-0.5 text-xs text-gray-500" title={`Discount ${inr(p.discount_amount ?? 0)}`}>
                        <span className="rounded bg-blue-50 px-1 py-0.5 font-mono text-[11px] text-blue-700">{p.coupon_code}</span>
                        {p.discount_amount ? <span className="ml-1 tabular-nums">−{inr(p.discount_amount)}</span> : null}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={statusTone(p.status)} dot>{p.status}</Badge>
                    {p.refunded_at && <p className="mt-0.5 text-xs text-gray-400">{fmtDate(p.refunded_at)}</p>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    {p.razorpay_payment_id ? (
                      <a href={razorpayPaymentUrl(p.razorpay_payment_id)} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-gray-600 hover:text-blue-700" title="Open in Razorpay dashboard">
                        {p.razorpay_payment_id} <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : <span className="text-xs text-gray-400">{p.amount === 0 ? "Free (coupon)" : "—"}</span>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    {isRefundable(p) && <RefundButton purchaseId={p.id} amount={p.amount} course={p.courseTitle} />}
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
        <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} total={filtered.length} perPage={PER_PAGE} hrefFor={(n) => withParams("/admin/orders", sp, { page: n })} />
      </Card>
    </div>
  );
}
