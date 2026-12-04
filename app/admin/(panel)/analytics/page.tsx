import Link from "next/link";
import { Eye, Users, Search, ShoppingCart, ExternalLink, ShieldCheck } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-users";
import { getAdminClient } from "@/lib/supabase";
import { tools } from "@/lib/tools-data";
import { DAY, dayKey, dayLabel, num, param, requestNow, type DailyPoint } from "@/lib/admin-format";
import { Badge, Card, CardHeader, Empty, MigrationNotice, PageHeader, StatTile, Table, isMissingSchema } from "@/components/admin/ui";
import DailyBarChart from "@/components/admin/DailyBarChart";

export const dynamic = "force-dynamic";
export const metadata = { title: "Analytics" };

const RANGES = [7, 30, 90] as const;

type Top = { key: string; hits: number; visitors: number };
type Totals = { views: number; visitors: number; searches: number; checkouts: number };

const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—");

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const days = (RANGES as readonly number[]).includes(Number(param(sp, "range"))) ? Number(param(sp, "range")) : 30;
  const now = requestNow();
  const since = new Date(now - days * DAY).toISOString();
  const admin = getAdminClient();

  const top = (type: string, limit: number, zero = false) =>
    admin.rpc("admin_analytics_top", { p_since: since, p_type: type, p_limit: limit, p_zero_only: zero });

  const [totalsRes, dailyRes, viewsRes, searchRes, zeroRes, checkoutRes, purchasesRes, postsRes, coursesRes, toolErrorsRes] =
    await Promise.all([
      admin.rpc("admin_analytics_totals", { p_since: since }),
      admin.rpc("admin_analytics_daily", { p_since: since }),
      // One ranked list of paths feeds top pages, posts, tools and the funnel.
      top("view", 2000),
      top("search", 15),
      top("search", 15, true),
      top("checkout_start", 200),
      admin.from("purchases").select("cheatsheet_id").eq("status", "completed").gte("created_at", since).limit(10000),
      admin.from("blog_posts").select("slug, title"),
      admin.from("cheatsheets").select("id, slug, title, is_published"),
      top("tool_error", 20),
    ]);

  if (isMissingSchema(totalsRes.error)) {
    return (
      <div className="space-y-6">
        <PageHeader title="Analytics" description="Page views, searches and the course purchase funnel." />
        <MigrationNotice feature="analytics" />
      </div>
    );
  }
  if (totalsRes.error) console.error("analytics totals failed:", totalsRes.error.message);

  const rows = (r: { data: unknown }) =>
    ((r.data ?? []) as { key: string; hits: number | string; visitors: number | string }[]).map((x) => ({
      key: x.key, hits: Number(x.hits), visitors: Number(x.visitors),
    })) as Top[];

  const t = ((totalsRes.data ?? [])[0] ?? {}) as Partial<Record<keyof Totals, number | string>>;
  const totals: Totals = { views: Number(t.views ?? 0), visitors: Number(t.visitors ?? 0), searches: Number(t.searches ?? 0), checkouts: Number(t.checkouts ?? 0) };

  // Daily series, filling days with no views.
  const byDay = new Map(((dailyRes.data ?? []) as { day: string; views: number | string }[]).map((d) => [d.day, Number(d.views)]));
  const series: DailyPoint[] = Array.from({ length: days }, (_, i) => {
    const d = new Date(now - (days - 1 - i) * DAY);
    const v = byDay.get(dayKey(d)) ?? 0;
    return { key: dayKey(d), label: dayLabel(d), value: v, count: v };
  });

  const views = rows(viewsRes);
  const topPages = views.slice(0, 15);

  const postTitle = new Map(((postsRes.data ?? []) as { slug: string; title: string }[]).map((p) => [p.slug, p.title]));
  const topPosts = views
    .filter((r) => /^\/blog\/[^/]+$/.test(r.key))
    .slice(0, 10)
    .map((r) => ({ ...r, slug: r.key.slice(6), title: postTitle.get(r.key.slice(6)) }));

  const toolName = new Map(tools.map((x) => [x.slug, x.name]));
  const topTools = views
    .filter((r) => /^\/tools\/[^/]+$/.test(r.key))
    .slice(0, 10)
    .map((r) => ({ ...r, name: toolName.get(r.key.slice(7)) ?? r.key.slice(7) }));

  const toolErrors = rows(toolErrorsRes).map((r) => ({ ...r, name: toolName.get(r.key) ?? r.key }));
  const topSearches = rows(searchRes);
  const zeroSearches = rows(zeroRes);

  // Course funnel: page views → checkout starts → paid orders.
  const viewsBySlug = new Map<string, number>();
  for (const r of views) {
    const m = /^\/courses\/([^/]+)$/.exec(r.key);
    if (m) viewsBySlug.set(m[1], (viewsBySlug.get(m[1]) ?? 0) + r.hits);
  }
  const checkoutsBySlug = new Map(rows(checkoutRes).map((r) => [r.key, r.hits]));
  const salesById = new Map<string, number>();
  for (const p of (purchasesRes.data ?? []) as { cheatsheet_id: string }[]) {
    salesById.set(String(p.cheatsheet_id), (salesById.get(String(p.cheatsheet_id)) ?? 0) + 1);
  }
  const funnel = ((coursesRes.data ?? []) as { id: string; slug: string; title: string; is_published: boolean }[])
    .map((c) => ({
      ...c,
      views: viewsBySlug.get(c.slug) ?? 0,
      checkouts: checkoutsBySlug.get(c.slug.toLowerCase()) ?? 0,
      sales: salesById.get(String(c.id)) ?? 0,
    }))
    .filter((c) => c.views || c.checkouts || c.sales)
    .sort((a, b) => b.views - a.views || b.sales - a.sales);

  const rangeLink = (d: number) => (d === 30 ? "/admin/analytics" : `/admin/analytics?range=${d}`);
  const period = `Last ${days} days`;

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="Page views, searches and the course purchase funnel.">
        <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5" role="group" aria-label="Date range">
          {RANGES.map((d) => (
            <Link key={d} href={rangeLink(d)} aria-current={d === days ? "true" : undefined}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${d === days ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
              {d}d
            </Link>
          ))}
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Page views" period={period} value={num(totals.views)} icon={Eye} />
        <StatTile label="Unique visitors" period={period} value={num(totals.visitors)} icon={Users}
          foot={totals.visitors ? `${(totals.views / totals.visitors).toFixed(1)} pages per visit` : undefined} />
        <StatTile label="Searches" period={period} value={num(totals.searches)} icon={Search}
          foot={zeroSearches.length ? `${zeroSearches.length} terms found nothing` : undefined} />
        <StatTile label="Checkout starts" period={period} value={num(totals.checkouts)} icon={ShoppingCart} />
      </div>

      <Card>
        <CardHeader title="Page views" subtitle={`Daily, ${period.toLowerCase()} (IST)`}>
          <div className="text-right">
            <p className="text-lg font-semibold tabular-nums text-gray-900">{num(totals.views)}</p>
            <p className="text-xs text-gray-500">{num(totals.visitors)} visitors</p>
          </div>
        </CardHeader>
        <div className="px-5 pb-5 pt-8">
          <DailyBarChart data={series} unit="count" caption={`Daily page views, ${period.toLowerCase()}`} emptyText="No page views recorded in this period" />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Top pages" subtitle="Most viewed URLs" />
          {topPages.length === 0 ? <Empty text="No page views yet" /> : (
            <Table head={[{ label: "Page" }, { label: "Views", align: "right" }, { label: "Visitors", align: "right" }]}>
              {topPages.map((r) => (
                <tr key={r.key} className="hover:bg-gray-50/70">
                  <td className="px-5 py-2.5">
                    <a href={r.key} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-[320px] items-center gap-1 truncate font-mono text-xs text-gray-700 hover:text-blue-700">
                      <span className="truncate">{r.key}</span><ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-900">{num(r.hits)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-500">{num(r.visitors)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card>
          <CardHeader title="Course funnel" subtitle="Course page → checkout started → paid" />
          {funnel.length === 0 ? <Empty text="No course activity in this period" /> : (
            <Table head={[{ label: "Course" }, { label: "Views", align: "right" }, { label: "Checkouts", align: "right" }, { label: "Paid", align: "right" }, { label: "Conversion", align: "right" }]}>
              {funnel.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-2.5">
                    <p className="max-w-[200px] truncate font-medium text-gray-900" title={c.title}>{c.title}</p>
                    {!c.is_published && <Badge>Draft</Badge>}
                  </td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-700">{num(c.views)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-700" title={`${pct(c.checkouts, c.views)} of viewers`}>{num(c.checkouts)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-700" title={`${pct(c.sales, c.checkouts)} of checkouts`}>{num(c.sales)}</td>
                  <td className="px-5 py-2.5 text-right font-medium tabular-nums text-gray-900">{pct(c.sales, c.views)}</td>
                </tr>
              ))}
            </Table>
          )}
          <p className="border-t border-gray-100 px-5 py-2.5 text-xs text-gray-500">Conversion = paid orders ÷ course page views. Hover a number for the step rate.</p>
        </Card>

        <Card>
          <CardHeader title="Top blog posts" subtitle="By page views" />
          {topPosts.length === 0 ? <Empty text="No blog views yet" /> : (
            <Table head={[{ label: "Post" }, { label: "Views", align: "right" }, { label: "Visitors", align: "right" }]}>
              {topPosts.map((r) => (
                <tr key={r.key} className="hover:bg-gray-50/70">
                  <td className="px-5 py-2.5">
                    <a href={r.key} target="_blank" rel="noopener noreferrer" className="block max-w-[320px] truncate font-medium text-gray-900 hover:text-blue-700">{r.title ?? r.slug}</a>
                    {!r.title && <span className="text-xs text-gray-400">Deleted or renamed</span>}
                  </td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-900">{num(r.hits)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-500">{num(r.visitors)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card>
          <CardHeader title="Top tools" subtitle="By page views" />
          {topTools.length === 0 ? <Empty text="No tool views yet" /> : (
            <Table head={[{ label: "Tool" }, { label: "Views", align: "right" }, { label: "Visitors", align: "right" }]}>
              {topTools.map((r) => (
                <tr key={r.key} className="hover:bg-gray-50/70">
                  <td className="px-5 py-2.5">
                    <a href={r.key} target="_blank" rel="noopener noreferrer" className="block max-w-[320px] truncate font-medium text-gray-900 hover:text-blue-700">{r.name}</a>
                  </td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-900">{num(r.hits)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-500">{num(r.visitors)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card>
          <CardHeader title="Top search terms" subtitle="What visitors look for in the search bar" />
          {topSearches.length === 0 ? <Empty text="No searches yet" /> : (
            <Table head={[{ label: "Term" }, { label: "Searches", align: "right" }, { label: "Visitors", align: "right" }]}>
              {topSearches.map((r) => (
                <tr key={r.key} className="hover:bg-gray-50/70">
                  <td className="px-5 py-2.5"><p className="max-w-[320px] truncate text-gray-900">{r.key}</p></td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-900">{num(r.hits)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-500">{num(r.visitors)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card>
          <CardHeader title="Searches with no results" subtitle="Content gaps: consider building these" />
          {zeroSearches.length === 0 ? <Empty text="Every search found something" /> : (
            <Table head={[{ label: "Term" }, { label: "Searches", align: "right" }, { label: "Visitors", align: "right" }]}>
              {zeroSearches.map((r) => (
                <tr key={r.key} className="hover:bg-gray-50/70">
                  <td className="px-5 py-2.5"><p className="max-w-[320px] truncate text-gray-900">{r.key}</p></td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-900">{num(r.hits)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-gray-500">{num(r.visitors)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title={`Tool errors (last ${days} days)`} subtitle="Tools that crashed in a visitor's browser — fix the top ones first" />
        {toolErrors.length === 0 ? <Empty text="No tool crashes reported" hint="Crashes are reported automatically once the tool-events migration has been run." /> : (
          <Table head={[{ label: "Tool" }, { label: "Crashes", align: "right" }, { label: "Visitors affected", align: "right" }]}>
            {toolErrors.map((r) => (
              <tr key={r.key} className="hover:bg-gray-50/70">
                <td className="px-5 py-2.5">
                  <a href={`/tools/${r.key}`} target="_blank" rel="noopener noreferrer" className="block max-w-[320px] truncate font-medium text-gray-900 hover:text-blue-700">{r.name}</a>
                </td>
                <td className="px-5 py-2.5 text-right tabular-nums text-gray-900">{num(r.hits)}</td>
                <td className="px-5 py-2.5 text-right tabular-nums text-gray-500">{num(r.visitors)}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <p className="flex items-center gap-1.5 text-xs text-gray-500">
        <ShieldCheck className="h-3.5 w-3.5" />
        Data starts from when tracking was deployed. No cookies, IP addresses or user IDs are stored; visitors are counted per browser tab session and Do Not Track is respected.
      </p>
    </div>
  );
}
