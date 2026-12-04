import Link from "next/link";
import { Users, UserPlus, BadgeIndianRupee, Percent } from "lucide-react";
import { getAllAuthUsers, requireAdminPage, userLabel } from "@/lib/admin-users";
import { getPurchases, isCompleted } from "@/lib/admin-commerce";
import { DAY, dailySeries, fmtDate, inr, num, param, pctChange, requestNow, timeAgo, withParams } from "@/lib/admin-format";
import { Avatar, Badge, Card, CardHeader, Empty, Field, FilterBar, PageHeader, Pagination, StatTile, Table, inputCls } from "@/components/admin/ui";
import DailyBarChart from "@/components/admin/DailyBarChart";
import ExportCsvButton from "@/components/admin/ExportCsvButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Users" };

const PER_PAGE = 25;
const SORTS = { newest: "Newest first", active: "Recently active", spend: "Top spenders" } as const;

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const q = param(sp, "q").toLowerCase();
  const segment = param(sp, "segment"); // "" | buyers | free
  const sort = (param(sp, "sort") || "newest") as keyof typeof SORTS;
  const page = Math.max(1, Number(param(sp, "page")) || 1);
  const now = requestNow();

  const [users, purchases] = await Promise.all([getAllAuthUsers(), getPurchases()]);

  const spend = new Map<string, { orders: number; total: number }>();
  for (const p of purchases.filter(isCompleted)) {
    const e = spend.get(p.user_id) ?? { orders: 0, total: 0 };
    e.orders += 1;
    e.total += p.amount;
    spend.set(p.user_id, e);
  }

  const joined = (from: number, to = now) => users.filter((u) => { const t = new Date(u.createdAt).getTime(); return t >= from && t < to; }).length;
  const new30 = joined(now - 30 * DAY);
  const newPrev = joined(now - 60 * DAY, now - 30 * DAY);
  const buyers = users.filter((u) => spend.has(u.id)).length;
  const signups = dailySeries(users.filter((u) => new Date(u.createdAt).getTime() >= now - 30 * DAY), now, (u) => u.createdAt);

  let list = users.filter((u) => {
    if (segment === "buyers" && !spend.has(u.id)) return false;
    if (segment === "free" && spend.has(u.id)) return false;
    if (q && !`${u.email} ${u.name} ${u.id}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (sort === "active") list = [...list].sort((a, b) => (b.lastSignInAt ?? "").localeCompare(a.lastSignInAt ?? ""));
  if (sort === "spend") list = [...list].sort((a, b) => (spend.get(b.id)?.total ?? 0) - (spend.get(a.id)?.total ?? 0));

  const pageCount = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const rows = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const filtersActive = !!(q || segment || sort !== "newest");

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description="Everyone who has signed in, with what they have bought.">
        <ExportCsvButton
          filename={`users-${new Date(now).toISOString().slice(0, 10)}.csv`}
          headers={["Name", "Email", "Sign-in method", "Joined (IST)", "Last sign-in (IST)", "Paid orders", "Total spent (INR)", "User ID"]}
          rows={list.map((u) => [u.name, u.email, u.provider, fmtDate(u.createdAt, true), fmtDate(u.lastSignInAt, true), spend.get(u.id)?.orders ?? 0, ((spend.get(u.id)?.total ?? 0) / 100).toFixed(2), u.id])}
        />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Total users" period="All time" value={num(users.length)} icon={Users} />
        <StatTile label="New users" period="Last 30 days" value={num(new30)} delta={pctChange(new30, newPrev)} icon={UserPlus} />
        <StatTile label="Paying users" period="All time" value={num(buyers)} icon={BadgeIndianRupee} foot="At least one completed order" />
        <StatTile label="Conversion" period="Users who bought" value={`${users.length ? ((buyers / users.length) * 100).toFixed(1) : "0.0"}%`} icon={Percent} />
      </div>

      <Card>
        <CardHeader title="Sign-ups" subtitle="New accounts per day, last 30 days (IST)">
          <div className="text-right">
            <p className="text-lg font-semibold tabular-nums text-gray-900">{num(new30)}</p>
            <p className="text-xs text-gray-500">new users</p>
          </div>
        </CardHeader>
        <div className="px-5 pb-5 pt-8">
          <DailyBarChart data={signups.map((d) => ({ ...d, value: d.count }))} unit="count" caption="Daily sign-ups, last 30 days" emptyText="No sign-ups in the last 30 days" />
        </div>
      </Card>

      <Card>
        <FilterBar action="/admin/users" resetHref="/admin/users" active={filtersActive}>
          <Field label="Search" grow>
            <input name="q" defaultValue={param(sp, "q")} placeholder="Name, email or user ID…" className={inputCls} />
          </Field>
          <Field label="Segment">
            <select name="segment" defaultValue={segment} className={inputCls}>
              <option value="">All users</option>
              <option value="buyers">Paying users</option>
              <option value="free">Never purchased</option>
            </select>
          </Field>
          <Field label="Sort">
            <select name="sort" defaultValue={sort} className={inputCls}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
        </FilterBar>

        {rows.length === 0 ? (
          <Empty text={users.length ? "No users match these filters" : "No users yet"} />
        ) : (
          <Table head={[{ label: "User" }, { label: "Sign-in" }, { label: "Joined" }, { label: "Last active" }, { label: "Orders", align: "right" }, { label: "Spent", align: "right" }]}>
            {rows.map((u) => {
              const s = spend.get(u.id);
              return (
                <tr key={u.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-3">
                    <Link href={`/admin/users/${u.id}`} className="group flex items-center gap-3">
                      <Avatar src={u.avatar} label={u.name || u.email} />
                      <span className="min-w-0">
                        <span className="block max-w-[240px] truncate font-medium text-gray-900 group-hover:text-blue-700">{userLabel(u)}</span>
                        {u.name && <span className="block max-w-[240px] truncate text-xs text-gray-500">{u.email}</span>}
                      </span>
                    </Link>
                  </td>
                  <td className="px-5 py-3"><Badge>{u.provider[0].toUpperCase() + u.provider.slice(1)}</Badge></td>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-700">{fmtDate(u.createdAt)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-500">{timeAgo(u.lastSignInAt, now)}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-gray-700">{s?.orders ?? 0}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-semibold tabular-nums text-gray-900">{s ? inr(s.total) : <span className="font-normal text-gray-400">—</span>}</td>
                </tr>
              );
            })}
          </Table>
        )}
        <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} total={list.length} perPage={PER_PAGE} hrefFor={(n) => withParams("/admin/users", sp, { page: n })} />
      </Card>
    </div>
  );
}
