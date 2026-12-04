import Link from "next/link";
import { Gauge, AlertOctagon, AlertTriangle, CheckCircle2, ExternalLink, PenSquare } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-users";
import { getAllPostsAdmin } from "@/lib/admin-data";
import { getAdminClient } from "@/lib/supabase";
import { tools } from "@/lib/tools-data";
import { num, param } from "@/lib/admin-format";
import { checkCourse, checkPost, duplicates, type CourseInput, type SeoResult } from "@/lib/seo-checks";
import { Badge, Card, CardHeader, Empty, Field, FilterBar, PageHeader, StatTile, Table, inputCls } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "SEO" };

function scoreTone(score: number) {
  return score >= 90 ? "success" : score >= 60 ? "warning" : "danger";
}

export default async function SeoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage("any");
  const sp = await searchParams;
  const severity = param(sp, "severity"); // "" | errors | warnings
  const kind = param(sp, "kind"); // "" | post | course
  const publishedOnly = param(sp, "published") === "1";

  const [posts, coursesRes] = await Promise.all([
    getAllPostsAdmin(),
    getAdminClient().from("cheatsheets").select("id, slug, title, description, long_description, preview_image_url, is_published"),
  ]);
  const courses = (coursesRes.data ?? []) as CourseInput[];

  const site = {
    postSlugs: new Set(posts.filter((p) => p.published).map((p) => p.slug)),
    courseSlugs: new Set(courses.filter((c) => c.is_published).map((c) => c.slug)),
    toolSlugs: new Set(tools.map((t) => t.slug)),
  };
  const dupTitles = duplicates(posts.map((p) => p.title));
  const dupDescriptions = duplicates(posts.map((p) => p.excerpt));

  const all: SeoResult[] = [
    ...posts.map((p) => checkPost(p, site, dupTitles, dupDescriptions)),
    ...courses.map(checkCourse),
  ];

  const scoped = all.filter((r) => (!kind || r.kind === kind) && (!publishedOnly || r.published));
  const hasErr = (r: SeoResult) => r.issues.some((i) => i.severity === "error");
  const hasWarn = (r: SeoResult) => r.issues.some((i) => i.severity === "warning");
  const list = scoped
    .filter((r) => (severity === "errors" ? hasErr(r) : severity === "warnings" ? hasWarn(r) : true))
    .sort((a, b) => a.score - b.score || b.issues.length - a.issues.length);

  const avg = scoped.length ? Math.round(scoped.reduce((a, r) => a + r.score, 0) / scoped.length) : 0;
  const withErrors = scoped.filter(hasErr).length;
  const withWarnings = scoped.filter((r) => !hasErr(r) && hasWarn(r)).length;
  const perfect = scoped.filter((r) => r.issues.length === 0).length;

  return (
    <div className="space-y-6">
      <PageHeader title="SEO health" description="Automatic checks for every blog post and course: titles, descriptions, images, links and content depth." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Average score" period={`${num(scoped.length)} pages checked`} value={scoped.length ? `${avg}` : "—"} icon={Gauge} foot="Out of 100" />
        <StatTile label="With errors" period="Fix these first" value={num(withErrors)} icon={AlertOctagon} tone={withErrors ? "warning" : "default"}
          href={withErrors ? "/admin/seo?severity=errors" : undefined} />
        <StatTile label="Warnings only" period="Worth improving" value={num(withWarnings)} icon={AlertTriangle} />
        <StatTile label="Perfect" period="No issues" value={num(perfect)} icon={CheckCircle2} />
      </div>

      <Card>
        <CardHeader title="Pages" subtitle="Worst score first. Open a row to see what to fix." />
        <FilterBar action="/admin/seo" resetHref="/admin/seo" active={!!(severity || kind || publishedOnly)}>
          <Field label="Issues">
            <select name="severity" defaultValue={severity} className={inputCls}>
              <option value="">All pages</option>
              <option value="errors">Has errors</option>
              <option value="warnings">Has warnings</option>
            </select>
          </Field>
          <Field label="Type">
            <select name="kind" defaultValue={kind} className={inputCls}>
              <option value="">Posts & courses</option>
              <option value="post">Blog posts</option>
              <option value="course">Courses</option>
            </select>
          </Field>
          <label className="flex h-9 items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" name="published" value="1" defaultChecked={publishedOnly} className="h-4 w-4 rounded border-gray-300" />
            Published only
          </label>
        </FilterBar>

        {list.length === 0 ? (
          <Empty text={all.length ? "Nothing matches these filters" : "No posts or courses yet"} />
        ) : (
          <Table head={[{ label: "Score" }, { label: "Page" }, { label: "Issues" }, { label: "", align: "right" }]}>
            {list.map((r) => {
              const errors = r.issues.filter((i) => i.severity === "error");
              const warnings = r.issues.filter((i) => i.severity === "warning");
              return (
                <tr key={`${r.kind}-${r.id}`} className="align-top hover:bg-gray-50/70">
                  <td className="whitespace-nowrap px-5 py-3">
                    <Badge tone={scoreTone(r.score)}><span className="tabular-nums">{r.score}</span></Badge>
                  </td>
                  <td className="px-5 py-3">
                    <p className="max-w-[340px] truncate font-medium text-gray-900" title={r.title}>{r.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge tone="info">{r.kind === "post" ? "Post" : "Course"}</Badge>
                      {!r.published && <Badge>Draft</Badge>}
                      <span className="font-mono text-xs text-gray-400">{r.url}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {r.issues.length === 0 ? (
                      <span className="inline-flex items-center gap-1 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" />All good</span>
                    ) : (
                      <details className="group max-w-[460px]">
                        <summary className="cursor-pointer list-none text-sm text-gray-700 marker:hidden">
                          {errors.length > 0 && <span className="font-medium text-red-700">{errors.length} error{errors.length === 1 ? "" : "s"}</span>}
                          {errors.length > 0 && warnings.length > 0 && <span className="text-gray-400"> · </span>}
                          {warnings.length > 0 && <span className="text-amber-700">{warnings.length} warning{warnings.length === 1 ? "" : "s"}</span>}
                          <span className="ml-1.5 text-xs text-blue-600 group-open:hidden">Show</span>
                          <span className="ml-1.5 hidden text-xs text-blue-600 group-open:inline">Hide</span>
                        </summary>
                        <ul className="mt-2 space-y-1.5">
                          {[...errors, ...warnings].map((i, n) => (
                            <li key={n} className="flex items-start gap-2 text-sm">
                              {i.severity === "error"
                                ? <AlertOctagon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" aria-label="Error" />
                                : <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" aria-label="Warning" />}
                              <span className="text-gray-700">{i.message}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {r.published && (
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700" aria-label="View live page">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      <Link href={r.editUrl} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                        <PenSquare className="h-3.5 w-3.5" /> Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>

      <p className="text-xs text-gray-500">
        Scoring: each error −20, each warning −8. The excerpt is used as the meta description. Internal links are checked against published posts, courses and tools; external links aren&apos;t fetched.
      </p>
    </div>
  );
}
