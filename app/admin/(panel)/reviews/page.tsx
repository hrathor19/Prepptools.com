import Link from "next/link";
import { Star, MessageSquareWarning, Award, Percent } from "lucide-react";
import { requireAdminPage, getAllAuthUsers, userLabel } from "@/lib/admin-users";
import { getPurchases, isCompleted } from "@/lib/admin-commerce";
import { getAdminClient } from "@/lib/supabase";
import { fmtDate, num, param, requestNow, timeAgo, withParams } from "@/lib/admin-format";
import { Badge, Card, CardHeader, Empty, Field, FilterBar, PageHeader, Pagination, StatTile, Stars, Table, inputCls } from "@/components/admin/ui";
import ExportCsvButton from "@/components/admin/ExportCsvButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reviews" };

const PER_PAGE = 20;

type Rating = { cheatsheet_id: string; user_id: string; rating: number; created_at?: string | null; updated_at?: string | null };
const when = (r: Rating) => r.updated_at || r.created_at || null;

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage("any");
  const sp = await searchParams;
  const course = param(sp, "course");
  const stars = param(sp, "stars"); // "" | "1".."5" | "low"
  const page = Math.max(1, Number(param(sp, "page")) || 1);
  const now = requestNow();

  const admin = getAdminClient();
  const [ratingsRes, coursesRes, purchases, users] = await Promise.all([
    admin.from("course_ratings").select("*"),
    admin.from("cheatsheets").select("id, title, slug, is_published").order("title"),
    getPurchases(),
    getAllAuthUsers(),
  ]);
  if (ratingsRes.error) console.error("course_ratings load failed:", ratingsRes.error.message);

  const ratings = ((ratingsRes.data ?? []) as Rating[]).sort((a, b) => (when(b) ?? "").localeCompare(when(a) ?? ""));
  const courses = (coursesRes.data ?? []) as { id: string; title: string; slug: string; is_published: boolean }[];
  const courseById = new Map(courses.map((c) => [c.id, c]));
  const userById = new Map(users.map((u) => [u.id, u]));

  const salesByCourse = new Map<string, number>();
  for (const p of purchases.filter(isCompleted)) salesByCourse.set(p.cheatsheet_id, (salesByCourse.get(p.cheatsheet_id) ?? 0) + 1);

  // ── Overall ──
  const total = ratings.length;
  const avg = total ? ratings.reduce((a, r) => a + r.rating, 0) / total : 0;
  const fiveShare = total ? (ratings.filter((r) => r.rating === 5).length / total) * 100 : 0;
  const low = ratings.filter((r) => r.rating <= 2).length;
  const dist = [5, 4, 3, 2, 1].map((s) => ({ stars: s, count: ratings.filter((r) => r.rating === s).length }));
  const distMax = Math.max(1, ...dist.map((d) => d.count));

  // ── Per course ──
  const perCourse = courses
    .map((c) => {
      const rs = ratings.filter((r) => r.cheatsheet_id === c.id);
      const counts = [5, 4, 3, 2, 1].map((s) => rs.filter((r) => r.rating === s).length);
      const sales = salesByCourse.get(c.id) ?? 0;
      return { ...c, count: rs.length, avg: rs.length ? rs.reduce((a, r) => a + r.rating, 0) / rs.length : 0, counts, sales };
    })
    .filter((c) => c.count > 0 || c.sales > 0)
    .sort((a, b) => b.count - a.count || b.avg - a.avg);

  // ── Feed ──
  const feed = ratings.filter((r) => {
    if (course && r.cheatsheet_id !== course) return false;
    if (stars === "low" && r.rating > 2) return false;
    if (stars && stars !== "low" && r.rating !== Number(stars)) return false;
    return true;
  });
  const pageCount = Math.max(1, Math.ceil(feed.length / PER_PAGE));
  const rows = feed.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="space-y-6">
      <PageHeader title="Reviews" description="Star ratings left by customers on courses they bought.">
        <ExportCsvButton
          filename={`course-ratings-${new Date(now).toISOString().slice(0, 10)}.csv`}
          headers={["Date (IST)", "Course", "Rating", "Customer", "Email"]}
          rows={feed.map((r) => {
            const u = userById.get(r.user_id);
            return [fmtDate(when(r), true), courseById.get(r.cheatsheet_id)?.title ?? "Deleted course", r.rating, u?.name ?? "", u?.email ?? ""];
          })}
        />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Average rating" period="All courses" value={total ? avg.toFixed(2) : "—"} icon={Star} foot={total ? undefined : "No ratings yet"} />
        <StatTile label="Total ratings" period="All time" value={num(total)} icon={Award} />
        <StatTile label="5-star share" period="Of all ratings" value={`${fiveShare.toFixed(0)}%`} icon={Percent} />
        <StatTile label="Low ratings" period="1–2 stars" value={num(low)} icon={MessageSquareWarning} tone={low ? "warning" : "default"}
          href={low ? "/admin/reviews?stars=low" : undefined} foot={low ? "Review these for course issues" : "None — nice work"} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Rating breakdown" subtitle={`${num(total)} rating${total === 1 ? "" : "s"}`} />
          <div className="px-5 py-5">
            <div className="mb-5 flex items-center gap-3">
              <p className="text-4xl font-semibold tabular-nums text-gray-900">{total ? avg.toFixed(1) : "—"}</p>
              <div>
                <Stars value={avg} size="md" />
                <p className="mt-0.5 text-xs text-gray-500">out of 5</p>
              </div>
            </div>
            <ul className="space-y-2">
              {dist.map((d) => (
                <li key={d.stars}>
                  <Link href={withParams("/admin/reviews", {}, { stars: d.stars })} className="group flex items-center gap-3 text-sm">
                    <span className="w-8 shrink-0 text-gray-600 group-hover:text-gray-900">{d.stars}★</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                      <span className="block h-full rounded-full bg-amber-400" style={{ width: `${(d.count / distMax) * 100}%` }} />
                    </span>
                    <span className="w-8 shrink-0 text-right tabular-nums text-gray-500">{d.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="By course" subtitle="Rating rate = ratings ÷ paid orders" />
          {perCourse.length === 0 ? <Empty text="No ratings yet" hint="Customers can rate a course after buying it." /> : (
            <Table head={[{ label: "Course" }, { label: "Rating" }, { label: "Ratings", align: "right" }, { label: "Sales", align: "right" }, { label: "Rating rate", align: "right" }]}>
              {perCourse.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-3">
                    <Link href={withParams("/admin/reviews", {}, { course: c.id })} className="block max-w-[260px] truncate font-medium text-gray-900 hover:text-blue-700">{c.title}</Link>
                    {!c.is_published && <Badge>Draft</Badge>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    {c.count ? (
                      <span className="inline-flex items-center gap-2">
                        <Stars value={c.avg} />
                        <span className="tabular-nums text-gray-700">{c.avg.toFixed(1)}</span>
                      </span>
                    ) : <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-gray-700">{c.count}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-gray-700">{c.sales}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-gray-700">{c.sales ? `${Math.round((c.count / c.sales) * 100)}%` : "—"}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title="All ratings" subtitle="Newest first" />
        <FilterBar action="/admin/reviews" resetHref="/admin/reviews" active={!!(course || stars)}>
          <Field label="Course">
            <select name="course" defaultValue={course} className={`${inputCls} max-w-[260px]`}>
              <option value="">All courses</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </Field>
          <Field label="Stars">
            <select name="stars" defaultValue={stars} className={inputCls}>
              <option value="">Any rating</option>
              <option value="low">Low (1–2★)</option>
              {[5, 4, 3, 2, 1].map((s) => <option key={s} value={s}>{s} star{s === 1 ? "" : "s"}</option>)}
            </select>
          </Field>
        </FilterBar>
        {rows.length === 0 ? <Empty text={total ? "No ratings match these filters" : "No ratings yet"} /> : (
          <Table head={[{ label: "Customer" }, { label: "Course" }, { label: "Rating" }, { label: "When" }]}>
            {rows.map((r) => {
              const u = userById.get(r.user_id);
              return (
                <tr key={`${r.cheatsheet_id}-${r.user_id}`} className="hover:bg-gray-50/70">
                  <td className="px-5 py-3">
                    <Link href={`/admin/users/${r.user_id}`} className="block max-w-[220px] truncate font-medium text-gray-900 hover:text-blue-700">{userLabel(u, r.user_id)}</Link>
                  </td>
                  <td className="px-5 py-3"><p className="max-w-[280px] truncate text-gray-700">{courseById.get(r.cheatsheet_id)?.title ?? "Deleted course"}</p></td>
                  <td className="whitespace-nowrap px-5 py-3">
                    <span className="inline-flex items-center gap-2"><Stars value={r.rating} />{r.rating <= 2 && <Badge tone="warning">Low</Badge>}</span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-500">{timeAgo(when(r), now)}</td>
                </tr>
              );
            })}
          </Table>
        )}
        <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} total={feed.length} perPage={PER_PAGE} hrefFor={(n) => withParams("/admin/reviews", sp, { page: n })} />
      </Card>
    </div>
  );
}
