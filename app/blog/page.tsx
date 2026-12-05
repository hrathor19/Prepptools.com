import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, Briefcase, ChevronLeft, ChevronRight, Clock, FileSearch, MessagesSquare, Newspaper,
} from "lucide-react";
import { getAllBlogPosts, type BlogPost } from "@/lib/blog-data";
import BlogCardSaveButton from "@/components/blog/BlogCardSaveButton";
import { tagKey, tagLabel } from "@/lib/blog-tags";

export const dynamic = "force-dynamic";

const SITE = "https://www.prepptools.com";
const POSTS_PER_PAGE = 9;

type SP = Promise<{ [key: string]: string | string[] | undefined }>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const VISIBLE_TOPICS = 8;

function blogHref(tag: string, page = 1) {
  const q = new URLSearchParams();
  if (tag) q.set("tag", tag);
  if (page > 1) q.set("page", String(page));
  const s = q.toString();
  return s ? `/blog?${s}` : "/blog";
}

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const tag = tagKey(one(sp.tag));
  const page = Math.max(1, parseInt(one(sp.page) || "1", 10) || 1);
  const title = tag ? `${tagLabel(tag)} Articles — Blog` : "Blog — Career, AI & Productivity Guides";
  const description = tag
    ? `Guides and how-tos about ${tagLabel(tag).toLowerCase()} from the PreppTools blog.`
    : "Practical guides on careers, interviews, resumes, AI and everyday productivity from PreppTools.";
  return {
    title: page > 1 ? `${title} (Page ${page})` : title,
    description,
    alternates: { canonical: `${SITE}${blogHref(tag, page)}` },
    openGraph: { title: "PreppTools Blog", description, url: `${SITE}${blogHref(tag, page)}` },
  };
}

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function Cover({ post, className = "" }: { post: BlogPost; className?: string }) {
  return post.coverImageUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={post.coverImageUrl} alt="" className={`h-full w-full object-cover transition duration-300 group-hover:scale-[1.03] ${className}`} />
  ) : (
    <div className="flex h-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 text-6xl dark:from-blue-900/30 dark:to-indigo-900/30">
      <span aria-hidden="true">{post.coverEmoji}</span>
    </div>
  );
}

function Meta({ post }: { post: BlogPost }) {
  return (
    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      <span aria-hidden="true">·</span>
      <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden="true" />{post.readTime} min read</span>
    </div>
  );
}

/** Stretched link: the whole card is clickable while the save button stays a separate control. */
const stretched = "after:absolute after:inset-0 after:content-[''] focus:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-blue-500";

const saveSlot = "absolute right-3 top-3 z-10 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100";

function PostCard({ post }: { post: BlogPost }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-xl hover:shadow-slate-900/[0.07] dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600">
      <div className="relative aspect-[16/9] overflow-hidden bg-gray-100 dark:bg-gray-700">
        <Cover post={post} />
        <div className={saveSlot}><BlogCardSaveButton slug={post.slug} /></div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        {post.tags[0] && (
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">{tagLabel(post.tags[0])}</p>
        )}
        <h3 className="mt-1.5 line-clamp-2 text-[17px] font-bold leading-snug text-gray-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400">
          <Link href={`/blog/${post.slug}`} className={stretched}>{post.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{post.excerpt}</p>
        <div className="mt-auto pt-4"><Meta post={post} /></div>
      </div>
    </article>
  );
}

function LeadStory({ post, label }: { post: BlogPost; label: string }) {
  return (
    <article className="group relative grid overflow-hidden rounded-3xl border border-gray-200 bg-white transition hover:shadow-xl hover:shadow-slate-900/[0.07] md:grid-cols-[1.25fr_1fr] dark:border-gray-700 dark:bg-gray-800">
      <div className="relative aspect-[16/9] overflow-hidden bg-gray-100 md:aspect-auto md:min-h-[340px] dark:bg-gray-700">
        <Cover post={post} className="md:absolute md:inset-0" />
        <span className="absolute left-4 top-4 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white shadow">{label}</span>
        <div className={saveSlot.replace("right-3 top-3", "right-4 top-4")}><BlogCardSaveButton slug={post.slug} /></div>
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        {post.tags[0] && (
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">{tagLabel(post.tags[0])}</p>
        )}
        <h2 className="mt-2 text-2xl font-extrabold leading-tight text-gray-900 group-hover:text-blue-700 sm:text-3xl dark:text-white dark:group-hover:text-blue-400">
          <Link href={`/blog/${post.slug}`} className={stretched}>{post.title}</Link>
        </h2>
        <p className="mt-3 line-clamp-3 leading-relaxed text-gray-500 dark:text-gray-400">{post.excerpt}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <Meta post={post} />
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-transform group-hover:translate-x-0.5 dark:text-blue-400">
            Read article <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
}

const related = [
  { href: "/resume-builder", icon: Briefcase, title: "Resume Builder", desc: "Pick a template and download a PDF in minutes." },
  { href: "/tools/ats-score", icon: FileSearch, title: "ATS Resume Checker", desc: "See how well your resume matches a job description." },
  { href: "/interview-prep", icon: MessagesSquare, title: "Interview Prep", desc: "Role-specific questions with sample answers." },
];

export default async function BlogPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const activeTag = tagKey(one(sp.tag));
  const requestedPage = Math.max(1, parseInt(one(sp.page) || "1", 10) || 1);

  const allPosts = await getAllBlogPosts();

  // Topics, case-insensitive, most posts first.
  const topicMap = new Map<string, { label: string; count: number }>();
  for (const p of allPosts) {
    for (const t of new Set(p.tags.map(tagKey).filter(Boolean))) {
      const original = p.tags.find((x) => tagKey(x) === t)!;
      const cur = topicMap.get(t);
      topicMap.set(t, { label: cur?.label ?? tagLabel(original), count: (cur?.count ?? 0) + 1 });
    }
  }
  const topics = [...topicMap.entries()].sort((a, b) => b[1].count - a[1].count || a[1].label.localeCompare(b[1].label));
  // Keep the row short: the biggest topics, plus the active one if it's further down.
  const shown = topics.slice(0, VISIBLE_TOPICS);
  const activeIdx = topics.findIndex(([k]) => k === activeTag);
  if (activeIdx >= VISIBLE_TOPICS) shown.push(topics[activeIdx]);
  const more = topics.filter((t) => !shown.includes(t));

  const posts = activeTag ? allPosts.filter((p) => p.tags.some((t) => tagKey(t) === activeTag)) : allPosts;

  // Lead story only on the unfiltered first page: the featured post, else the newest.
  const showLead = !activeTag && requestedPage === 1 && posts.length > 0;
  const lead = showLead ? (posts.find((p) => p.featured) ?? posts[0]) : null;
  const rest = lead ? posts.filter((p) => p !== lead) : posts;

  const totalPages = Math.max(1, Math.ceil(rest.length / POSTS_PER_PAGE));
  const page = Math.min(requestedPage, totalPages);
  const pagePosts = rest.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const activeLabel = activeTag ? (topicMap.get(activeTag)?.label ?? tagLabel(activeTag)) : "";

  const chip = (active: boolean) =>
    `inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
      active
        ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900"
        : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
    }`;

  const pageLink = "flex h-10 items-center gap-1 rounded-xl border px-3.5 text-sm font-medium transition-colors";

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* ── Header ── */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-gradient-to-b from-blue-50/70 to-white dark:border-gray-800 dark:from-blue-950/30 dark:to-gray-900">
        <div className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.08]" style={{ backgroundImage: "radial-gradient(circle, #cbd5e1 1px, transparent 1px)", backgroundSize: "24px 24px", maskImage: "linear-gradient(to bottom, black, transparent)" }} />
        <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-6 sm:pt-14 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            <Newspaper className="h-3.5 w-3.5" aria-hidden="true" /> PreppTools Blog
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
            {activeTag ? activeLabel : "Guides for your career and everyday work"}
          </h1>
          <p className="mt-3 max-w-2xl text-gray-600 dark:text-gray-400">
            {activeTag
              ? `${posts.length} article${posts.length === 1 ? "" : "s"} on ${activeLabel}.`
              : "Practical, no-fluff articles on job hunting, interviews, resumes, AI and getting more done."}
          </p>

          {topics.length > 1 && (
            <nav aria-label="Topics" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" style={{ scrollbarWidth: "none" }}>
              <Link href="/blog" className={chip(!activeTag)} aria-current={!activeTag ? "page" : undefined}>
                All <span className="opacity-60">{allPosts.length}</span>
              </Link>
              {shown.map(([key, t]) => (
                <Link key={key} href={blogHref(key)} className={chip(activeTag === key)} aria-current={activeTag === key ? "page" : undefined}>
                  {t.label} <span className="opacity-60">{t.count}</span>
                </Link>
              ))}
            </nav>
          )}
          {more.length > 0 && (
            <details className="group/more mt-3">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400 [&::-webkit-details-marker]:hidden">
                <span className="group-open/more:hidden">More topics ({more.length})</span>
                <span className="hidden group-open/more:inline">Fewer topics</span>
              </summary>
              <div className="mt-3 flex flex-wrap gap-2">
                {more.map(([key, t]) => (
                  <Link key={key} href={blogHref(key)} className={chip(false)}>
                    {t.label} <span className="opacity-60">{t.count}</span>
                  </Link>
                ))}
              </div>
            </details>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {allPosts.length === 0 ? (
          <div className="flex flex-col items-center py-24 text-center">
            <Newspaper className="mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" aria-hidden="true" />
            <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">No articles yet</p>
            <p className="mt-1 text-sm text-gray-400">Check back soon — new guides are on the way.</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 px-6 py-20 text-center dark:border-gray-700">
            <p className="font-semibold text-gray-700 dark:text-gray-200">No articles on this topic yet</p>
            <Link href="/blog" className="mt-4 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900">
              See all articles
            </Link>
          </div>
        ) : (
          <>
            {lead && <LeadStory post={lead} label={lead.featured ? "Featured" : "Latest"} />}

            {pagePosts.length > 0 && (
              <section className={lead ? "mt-12" : ""}>
                {lead && <h2 className="mb-5 text-xl font-bold text-gray-900 dark:text-white">More articles</h2>}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {pagePosts.map((post) => <PostCard key={post.slug} post={post} />)}
                </div>
              </section>
            )}

            {totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
                {page > 1 ? (
                  <Link href={blogHref(activeTag, page - 1)} rel="prev" className={`${pageLink} border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800`}>
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Newer
                  </Link>
                ) : null}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Link key={p} href={blogHref(activeTag, p)} aria-current={p === page ? "page" : undefined}
                    className={`${pageLink} w-10 justify-center px-0 ${p === page
                      ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900"
                      : "border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"}`}>
                    {p}
                  </Link>
                ))}
                {page < totalPages ? (
                  <Link href={blogHref(activeTag, page + 1)} rel="next" className={`${pageLink} border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800`}>
                    Older <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : null}
              </nav>
            )}
          </>
        )}
      </div>

      {/* ── Put it into practice ── */}
      <section className="border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">Put it into practice</span>
          <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">Free tools that go with these guides</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.href} href={r.href}
                className="group flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-700">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <r.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="flex items-center gap-1 font-bold text-gray-900 dark:text-white">
                    {r.title} <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">{r.desc}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
