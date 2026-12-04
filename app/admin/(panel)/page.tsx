import Link from "next/link";
import { getAllPostsAdmin } from "@/lib/admin-data";
import { getAdminClient } from "@/lib/supabase";
import { getPurchases, isCompleted } from "@/lib/admin-commerce";
import { requireAdminPage } from "@/lib/admin-users";
import { DAY, TZ, dailySeries, fmtDate, inr, num, pctChange, requestNow, timeAgo } from "@/lib/admin-format";
import { Card, CardHeader, Empty, StatTile, Status, ViewAll } from "@/components/admin/ui";
import DailyBarChart from "@/components/admin/DailyBarChart";
import {
  IndianRupee, ShoppingBag, FileStack, MessageCircle, ChevronRight, PenSquare,
  BookMarked, Lightbulb, CheckCircle2, Heart, FileText, Star, ShieldAlert, CalendarClock,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await requireAdminPage("any");
  const isOwner = session.role === "admin";
  const denied = (await searchParams).denied === "1";
  const admin = getAdminClient();
  const now = requestNow();

  const [posts, sheetsRes, pendingRes, pendingListRes, allPurchases, suggestionsRes, lowRatingsRes] = await Promise.all([
    getAllPostsAdmin(),
    admin.from("cheatsheets").select("*").order("created_at", { ascending: false }),
    admin.from("questions").select("*", { count: "exact", head: true }).eq("is_answered", false),
    admin.from("questions").select("id, name, question, created_at").eq("is_answered", false).order("created_at", { ascending: false }).limit(3),
    // Editors never load revenue or customer data.
    isOwner ? getPurchases() : Promise.resolve([]),
    admin.from("tool_suggestions").select("*", { count: "exact", head: true }),
    admin.from("course_ratings").select("*", { count: "exact", head: true }).lte("rating", 2),
  ]);

  type SheetRow = { id: string; title: string; slug: string; is_published: boolean; is_free: boolean; price: number; created_at: string; publish_at?: string | null };
  const sheets = (sheetsRes.data ?? []) as SheetRow[];
  const pendingQa = pendingRes.count ?? 0;
  const pendingList = pendingListRes.data ?? [];
  const purchases = allPurchases.filter(isCompleted);
  const suggestions = suggestionsRes.count ?? 0;
  const lowRatings = lowRatingsRes.count ?? 0;

  // ── Revenue & sales: last 30 days vs the 30 days before ──
  const t = (iso: string) => new Date(iso).getTime();
  const cur = purchases.filter((p) => t(p.created_at) >= now - 30 * DAY);
  const prev = purchases.filter((p) => t(p.created_at) >= now - 60 * DAY && t(p.created_at) < now - 30 * DAY);
  const sum = (ps: typeof purchases) => ps.reduce((a, p) => a + p.amount, 0);
  const revenue30 = sum(cur);
  const chart = dailySeries(cur, now, (p) => p.created_at, (p) => p.amount / 100);

  // ── Top courses by all-time revenue ──
  const courseAgg = new Map<string, { title: string; revenue: number; sales: number }>();
  for (const p of purchases) {
    const e = courseAgg.get(p.cheatsheet_id) ?? { title: p.courseTitle, revenue: 0, sales: 0 };
    e.revenue += p.amount;
    e.sales += 1;
    courseAgg.set(p.cheatsheet_id, e);
  }
  const topCourses = [...courseAgg.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const topMax = topCourses[0]?.revenue || 1;

  // ── Content ──
  const publishedPosts = posts.filter((p) => p.published).length;
  const draftPosts = posts.length - publishedPosts;
  const publishedSheets = sheets.filter((s) => s.is_published).length;
  const draftSheets = sheets.length - publishedSheets;
  const scheduled = posts.filter((p) => !p.published && p.publishAt).length + sheets.filter((s) => !s.is_published && s.publish_at).length;

  const attention = [
    { label: "Unanswered questions", count: pendingQa, href: "/admin/qa", icon: MessageCircle },
    { label: "Low course ratings (1–2★)", count: lowRatings, href: "/admin/reviews?stars=low", icon: Star },
    { label: "Tool suggestions", count: suggestions, href: "/admin/suggestions", icon: Lightbulb },
    { label: "Draft blog posts", count: draftPosts, href: "/admin/posts", icon: PenSquare },
    { label: "Unpublished courses", count: draftSheets, href: "/admin/cheatsheets", icon: BookMarked },
  ].filter((a) => a.count > 0);

  const today = new Intl.DateTimeFormat("en-IN", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(now));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">{today} · Here&apos;s how PreppTools is doing.</p>
      </div>

      {denied && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <ShieldAlert className="h-4 w-4 shrink-0" /> That page is only available to the account owner.
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isOwner ? (
          <>
            <StatTile label="Revenue" period="Last 30 days" value={inr(revenue30)} delta={pctChange(revenue30, sum(prev))}
              foot={`${inr(sum(purchases))} all time`} icon={IndianRupee} href="/admin/orders?range=30" />
            <StatTile label="Sales" period="Last 30 days" value={num(cur.length)} delta={pctChange(cur.length, prev.length)}
              foot={`${num(purchases.length)} all time`} icon={ShoppingBag} href="/admin/orders?range=30" />
          </>
        ) : (
          <>
            <StatTile label="Drafts" period="Not live yet" value={num(draftPosts + draftSheets)}
              foot={`${draftPosts} posts · ${draftSheets} courses`} icon={PenSquare} href="/admin/posts" />
            <StatTile label="Scheduled" period="Publishing automatically" value={num(scheduled)} icon={CalendarClock} href="/admin/posts" />
          </>
        )}
        <StatTile label="Published content" period="Live now" value={num(publishedPosts + publishedSheets)}
          foot={`${publishedPosts} posts · ${publishedSheets} courses`} icon={FileStack} href="/admin/posts" />
        <StatTile label="Pending Q&A" period="Needs a reply" value={num(pendingQa)}
          foot={pendingQa ? "Reply to keep users engaged" : "Inbox zero"} icon={MessageCircle} href="/admin/qa" tone={pendingQa ? "warning" : "default"} />
      </div>

      {/* Revenue + Needs attention */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {isOwner && (
        <Card className="lg:col-span-2">
          <CardHeader title="Revenue" subtitle="Daily course sales, last 30 days (IST)">
            <div className="text-right">
              <p className="text-lg font-semibold tabular-nums text-gray-900">{inr(revenue30)}</p>
              <p className="text-xs text-gray-500">{cur.length} sale{cur.length === 1 ? "" : "s"}</p>
            </div>
          </CardHeader>
          <div className="px-5 pb-5 pt-8">
            <DailyBarChart data={chart} unit="inr" caption="Daily revenue, last 30 days" emptyText="No sales in the last 30 days" />
          </div>
        </Card>
        )}

        <Card className={isOwner ? "" : "lg:col-span-3"}>
          <CardHeader title="Needs attention" subtitle="Items waiting on you" />
          {attention.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <p className="mt-2 text-sm font-medium text-gray-900">All caught up</p>
              <p className="text-xs text-gray-500">Nothing needs your attention right now.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {attention.map(({ label, count, href, icon: Icon }) => (
                <li key={label}>
                  <Link href={href} className="group flex items-center gap-3 px-5 py-3 hover:bg-gray-50">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1 text-sm text-gray-700">{label}</span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-gray-700">{count}</span>
                    <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-gray-500" />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {pendingList.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Latest questions</p>
              <ul className="space-y-2.5">
                {pendingList.map((q) => (
                  <li key={q.id}>
                    <Link href="/admin/qa" className="-mx-2 block rounded-lg px-2 py-1 hover:bg-gray-50">
                      <p className="line-clamp-1 text-sm text-gray-800">{q.question}</p>
                      <p className="text-xs text-gray-400">{q.name || "Anonymous"} · {timeAgo(q.created_at, now)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>

      {/* Sales activity */}
      {isOwner && (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Recent sales" subtitle="Latest completed purchases">
            <ViewAll href="/admin/orders" />
          </CardHeader>
          {purchases.length === 0 ? (
            <Empty text="No sales yet" />
          ) : (
            <ul className="divide-y divide-gray-100">
              {purchases.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/users/${p.user_id}`} className="group flex items-center gap-3 px-5 py-3 hover:bg-gray-50">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <IndianRupee className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900 group-hover:text-blue-700">{p.courseTitle}</p>
                      <p className="text-xs text-gray-500">{timeAgo(p.created_at, now)}</p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-gray-900">{inr(p.amount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Top courses" subtitle="By all-time revenue">
            <ViewAll href="/admin/reviews" label="Ratings" />
          </CardHeader>
          {topCourses.length === 0 ? (
            <Empty text="Sales will appear here" />
          ) : (
            <ul className="space-y-4 px-5 py-4">
              {topCourses.map((c) => (
                <li key={c.title}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-medium text-gray-800">{c.title}</p>
                    <p className="shrink-0 text-sm tabular-nums text-gray-900">
                      {inr(c.revenue)} <span className="text-xs text-gray-400">· {c.sales} sold</span>
                    </p>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: `${(c.revenue / topMax) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      )}

      {/* Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Recent blog posts" subtitle={`${publishedPosts} live · ${draftPosts} draft`}>
            <ViewAll href="/admin/posts" />
          </CardHeader>
          {posts.length === 0 ? (
            <Empty text="No posts yet" />
          ) : (
            <ul className="divide-y divide-gray-100">
              {posts.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/posts/${p.id}/edit`} className="group flex items-center gap-3 px-5 py-3 hover:bg-gray-50">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-base">{p.coverEmoji || "📝"}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900 group-hover:text-blue-700">{p.title}</p>
                      <p className="flex items-center gap-2 text-xs text-gray-500">
                        {fmtDate(p.date)}
                        <span className="text-gray-300">·</span>
                        <span className="inline-flex items-center gap-1"><Heart className="h-3 w-3" />{p.likes}</span>
                      </p>
                    </div>
                    <Status live={p.published} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Recent courses" subtitle={`${publishedSheets} live · ${draftSheets} draft`}>
            <ViewAll href="/admin/cheatsheets" />
          </CardHeader>
          {sheets.length === 0 ? (
            <Empty text="No courses yet" />
          ) : (
            <ul className="divide-y divide-gray-100">
              {sheets.slice(0, 5).map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/cheatsheets/${s.id}/edit`} className="group flex items-center gap-3 px-5 py-3 hover:bg-gray-50">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900 group-hover:text-blue-700">{s.title}</p>
                      <p className="text-xs text-gray-500">
                        {s.is_free ? "Free" : inr(s.price)}
                        {courseAgg.get(s.id) && <> <span className="text-gray-300">·</span> {courseAgg.get(s.id)!.sales} sold</>}
                      </p>
                    </div>
                    <Status live={s.is_published} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
