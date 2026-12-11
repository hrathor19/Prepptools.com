import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpen, CreditCard, FileText, Gift, GraduationCap, Layers, MonitorSmartphone, Sparkles, Star } from "lucide-react";
import { getAdminClient } from "@/lib/supabase";
import { getRatingStats } from "@/lib/ratings";
import CoursesWelcome from "@/components/cheatsheets/CoursesWelcome";
import CoursesPageClient from "@/components/cheatsheets/CoursesPageClient";
import CoursesHeroDecor from "@/components/cheatsheets/CoursesHeroDecor";
import { Squiggle } from "@/components/decor/FloatingDecor";
import { discountPercent, rupees, type CourseSummary } from "@/components/cheatsheets/courseTypes";

const SITE = "https://www.prepptools.com";

export const metadata: Metadata = {
  title: "Courses — Structured PDF Courses for Your Career",
  description: "Focused PDF courses on data science, Excel, SQL, prompt engineering and more. Start with free courses or buy once — no subscription.",
  alternates: { canonical: `${SITE}/courses` },
  openGraph: {
    title: "PreppTools Courses",
    description: "Focused PDF courses to build job-ready skills. Free and paid, one-time payment.",
    url: `${SITE}/courses`,
  },
};
export const revalidate = 60;

const steps = [
  { icon: BookOpen, title: "Pick a course", body: "Every course page shows what it covers, how long it is and what learners rated it." },
  { icon: CreditCard, title: "Get it free or buy once", body: "Free courses cost nothing. Paid ones are a one-time payment through Razorpay — UPI, cards and more." },
  { icon: MonitorSmartphone, title: "Start reading straight away", body: "Sign in and open the course in your browser on any device, right after checkout." },
];

async function getCourses(): Promise<CourseSummary[]> {
  const admin = getAdminClient();
  const { data: sheets } = await admin
    .from("cheatsheets")
    .select("id, slug, title, description, price, original_price, category, pages, is_free, preview_image_url")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  const rows = sheets ?? [];
  const ratings = await getRatingStats(admin, rows.map((s) => s.id));
  return rows.map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    description: s.description ?? "",
    price: s.price ?? 0,
    originalPrice: s.original_price ?? null,
    isFree: s.is_free ?? true,
    category: s.category ?? "General",
    pages: s.pages ?? 0,
    previewImageUrl: s.preview_image_url ?? null,
    avgRating: ratings[s.id]?.avg ?? null,
    ratingCount: ratings[s.id]?.count ?? null,
  }));
}

/** Best rated course (ties go to more ratings, then newest); newest if none are rated. */
function pickFeatured(courses: CourseSummary[]) {
  const rated = courses.filter((c) => c.avgRating != null);
  if (!rated.length) return courses[0];
  return [...rated].sort((a, b) => b.avgRating! - a.avgRating! || (b.ratingCount ?? 0) - (a.ratingCount ?? 0))[0];
}

export default async function CoursesPage() {
  const courses = await getCourses();
  const freeCount = courses.filter((c) => c.isFree).length;
  const topicCount = new Set(courses.map((c) => c.category)).size;
  const paidPrices = courses.filter((c) => !c.isFree && c.price > 0).map((c) => c.price);
  const fromPrice = paidPrices.length ? Math.min(...paidPrices) : null;
  const featured = courses.length ? pickFeatured(courses) : null;
  const featuredOff = featured ? discountPercent(featured) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "PreppTools Courses",
    itemListElement: courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/courses/${c.slug}`, name: c.title })),
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {courses.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}

      {/* ── HERO ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-20 top-0 h-[420px] w-[420px] rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -left-24 bottom-0 h-[360px] w-[360px] rounded-full bg-indigo-500/20 blur-3xl" />
          {/* Graph-paper grid, fading out towards the edges */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
              maskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 30%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 30%, transparent 100%)",
            }}
          />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:py-16">
          <CoursesHeroDecor />
          <div className="relative z-10 min-w-0">
            <CoursesWelcome />
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 text-sm font-medium text-blue-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {fromPrice ? `Free courses · Paid from ${rupees(fromPrice)}` : "Free courses"} · No subscription
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.12] text-white sm:text-5xl">
              Learn the skills{" "}
              <span className="bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">employers</span>{" "}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-cyan-300 to-teal-300 bg-clip-text text-transparent">ask for</span>
                <Squiggle />
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-blue-100/80">
              Focused, structured PDF courses on data, AI, Excel and more. No videos to sit through — read at your own pace and practise as you go.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#catalogue" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 shadow-lg hover:bg-blue-50">
                Browse courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link href="/interview-prep" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 font-semibold text-white hover:bg-white/20">
                Free interview prep
              </Link>
            </div>
            {courses.length > 0 && (
              <ul className="mt-9 grid max-w-lg grid-cols-3 gap-3 sm:gap-4">
                {[
                  { v: courses.length, l: courses.length === 1 ? "Course" : "Courses", icon: BookOpen, tint: "text-sky-300" },
                  { v: freeCount, l: "Free", icon: Gift, tint: "text-emerald-300" },
                  { v: topicCount, l: topicCount === 1 ? "Topic" : "Topics", icon: Layers, tint: "text-amber-300" },
                ].map((s) => (
                  <li key={s.l} className="flex items-center gap-3">
                    <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] ring-1 ring-white/15 sm:flex" aria-hidden="true">
                      <s.icon className={`h-5 w-5 ${s.tint}`} />
                    </span>
                    <p>
                      <span className="block text-2xl font-extrabold leading-none text-white">{s.v}</span>
                      <span className="mt-1 block text-sm text-blue-300/80">{s.l}</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Featured course */}
          {featured && (
            <div className="relative z-10 mx-auto hidden w-full max-w-md sm:block lg:mx-0 lg:ml-auto">
              {/* Stacked "notebook" sheets behind the card */}
              <div className="absolute inset-0 translate-x-3 translate-y-2 rotate-[5deg] rounded-3xl bg-cyan-300/[0.07] ring-1 ring-white/10" aria-hidden="true" />
              <div className="absolute inset-0 -translate-x-2 translate-y-1 -rotate-[3deg] rounded-3xl bg-indigo-300/[0.08] ring-1 ring-white/10" aria-hidden="true" />

              {/* Graduation-cap sticker */}
              <div className="absolute -left-6 -top-6 z-20" aria-hidden="true">
                <div className="animate-study-float flex h-14 w-14 -rotate-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 shadow-xl shadow-orange-500/30 ring-4 ring-slate-900/40">
                  <GraduationCap className="h-7 w-7 text-amber-950" strokeWidth={2} />
                </div>
              </div>

              {/* Floating info chips */}
              <div className="absolute -left-12 top-[46%] z-20 hidden sm:block lg:hidden xl:block" aria-hidden="true">
                <div className="animate-study-float flex items-center gap-2.5 rounded-2xl bg-white px-3 py-2 shadow-xl shadow-black/25" style={{ animationDelay: "-2s" }}>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-600"><BookOpen className="h-4 w-4" /></span>
                  <span className="leading-tight">
                    <span className="block text-sm font-bold text-gray-900">{featured.pages > 0 ? `${featured.pages} pages` : "PDF course"}</span>
                    <span className="block text-[11px] text-gray-500">Read at your pace</span>
                  </span>
                </div>
              </div>
              <div className="absolute -bottom-5 -right-4 z-20 hidden sm:block" aria-hidden="true">
                <div className="animate-study-float flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-xl shadow-black/25" style={{ animationDelay: "-4s" }}>
                  <BadgeCheck className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-semibold text-gray-800">One-time payment</span>
                </div>
              </div>

            <Link href={`/courses/${featured.slug}`}
              className="group relative block overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 p-3 shadow-2xl shadow-black/30 backdrop-blur transition hover:border-white/25 hover:bg-slate-900/50">
              <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-slate-800">
                {featured.previewImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={featured.previewImageUrl} alt="" className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]" />
                ) : (
                  <div className="flex h-full items-center justify-center"><FileText className="h-12 w-12 text-slate-500" aria-hidden="true" /></div>
                )}
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-950 shadow">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" /> {featured.avgRating != null ? "Top rated" : "Newest"}
                </span>
              </div>
              <div className="px-2 pb-1 pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">{featured.category}</p>
                <p className="mt-1 text-lg font-bold leading-snug text-white">{featured.title}</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2 text-white">
                    <span className="text-xl font-extrabold">{featured.isFree ? "Free" : rupees(featured.price)}</span>
                    {featuredOff && featured.originalPrice ? (
                      <span className="text-sm text-white/50 line-through">{rupees(featured.originalPrice)}</span>
                    ) : null}
                    {featured.avgRating != null && (
                      <span className="ml-1 inline-flex items-center gap-1 text-sm text-white/80">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {featured.avgRating.toFixed(1)}
                        {featured.ratingCount ? <span className="text-white/50">({featured.ratingCount})</span> : null}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-blue-700 group-hover:bg-blue-50">
                    View <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── CATALOGUE ── */}
      <div id="catalogue" className="mx-auto max-w-7xl scroll-mt-16 px-4 sm:px-6 lg:px-8">
        {courses.length === 0 ? (
          <div className="flex flex-col items-center py-28 text-center">
            <FileText className="mb-4 h-14 w-14 text-gray-300 dark:text-gray-600" aria-hidden="true" />
            <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">No courses yet</p>
            <p className="mt-1 text-sm text-gray-400">Check back soon — new content is on the way.</p>
          </div>
        ) : (
          <CoursesPageClient courses={courses} />
        )}
      </div>

      {/* ── HOW IT WORKS ── */}
      <section className="border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">How it works</span>
          <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">From picking a course to reading it in minutes</h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                    <s.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-bold text-gray-400">Step {i + 1}</span>
                </div>
                <h3 className="mt-4 font-bold text-gray-900 dark:text-white">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
