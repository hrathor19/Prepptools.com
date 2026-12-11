import Link from "next/link";
import Image from "next/image";
import {
  Type, Calculator, ArrowLeftRight, TrendingUp, Heart, Code2, Palette, Clock,
  ArrowRight, BookOpen, FileImage, ImageIcon, FileBox, Zap, Wrench, Sparkles,
  GraduationCap, Briefcase, FileText, Flame, ShieldCheck, Check, LayoutGrid, Gift,
} from "lucide-react";
import HomeHeroDecor from "@/components/HomeHeroDecor";
import { Squiggle } from "@/components/decor/FloatingDecor";
import SearchBar from "@/components/SearchBar";
import ToolCard from "@/components/ToolCard";
import ToolIcon from "@/components/ToolIcon";
import RecentTools from "@/components/RecentTools";
import FavoriteTools from "@/components/FavoriteTools";
import { categories, getToolBySlug, tools, type Tool } from "@/lib/tools-data";
import { roles } from "@/lib/interview-data";
import { getRecentPosts } from "@/lib/blog-data";
import { getAdminClient } from "@/lib/supabase";
import { getAvgRatings } from "@/lib/ratings";
import StarRating from "@/components/cheatsheets/StarRating";

const categoryIconMap: Record<string, React.ReactNode> = {
  Type: <Type className="w-5 h-5" />,
  Calculator: <Calculator className="w-5 h-5" />,
  ArrowLeftRight: <ArrowLeftRight className="w-5 h-5" />,
  TrendingUp: <TrendingUp className="w-5 h-5" />,
  Heart: <Heart className="w-5 h-5" />,
  Code2: <Code2 className="w-5 h-5" />,
  Palette: <Palette className="w-5 h-5" />,
  Clock: <Clock className="w-5 h-5" />,
  FileType: <FileImage className="w-5 h-5" />,
  ImageIcon: <ImageIcon className="w-5 h-5" />,
  FileBox: <FileBox className="w-5 h-5" />,
  Zap: <Zap className="w-5 h-5" />,
  Wrench: <Wrench className="w-5 h-5" />,
};

/** Quick-launch tools in the hero — the highest everyday demand. */
const HERO_TOOLS = [
  "image-to-pdf", "compress-image", "merge-pdf", "pdf-to-word",
  "background-remover", "qr-code-generator", "percentage-calculator", "word-counter",
];
/** "Popular tools" section — more high-demand tools, not repeating the hero. */
const POPULAR_TOOLS = [
  "compress-pdf", "resize-image", "passport-photo-maker", "image-to-text",
  "loan-calculator", "age-calculator", "json-formatter", "fancy-text-generator", "typing-speed-test",
];
/** Icon colours for the hero tools, in order. */
const HERO_TINTS = [
  { bg: "bg-sky-400/15", text: "text-sky-300" },
  { bg: "bg-emerald-400/15", text: "text-emerald-300" },
  { bg: "bg-rose-400/15", text: "text-rose-300" },
  { bg: "bg-blue-400/15", text: "text-blue-300" },
  { bg: "bg-violet-400/15", text: "text-violet-300" },
  { bg: "bg-amber-400/15", text: "text-amber-300" },
  { bg: "bg-pink-400/15", text: "text-pink-300" },
  { bg: "bg-cyan-400/15", text: "text-cyan-300" },
];
const heroTint = (i: number) => HERO_TINTS[i % HERO_TINTS.length];
const pick = (slugs: string[]) => slugs.map((s) => getToolBySlug(s)).filter((t): t is Tool => !!t);

export const revalidate = 60;

export default async function HomePage() {
  const heroTools = pick(HERO_TOOLS);
  const popularTools = pick(POPULAR_TOOLS);
  const recentPosts = await getRecentPosts(3);

  // Live numbers, so the page never goes out of date.
  const toolsByCategory = new Map<string, number>();
  for (const t of tools) toolsByCategory.set(t.category, (toolsByCategory.get(t.category) ?? 0) + 1);
  const liveCategories = categories.filter((c) => toolsByCategory.get(c.id));
  const toolCountLabel = `${Math.floor(tools.length / 10) * 10}+`;
  const questionCount = roles.reduce((n, r) => n + r.questions.length, 0);
  const questionLabel = `${Math.floor(questionCount / 50) * 50}+`;

  let featuredCourses: {
    id: string; slug: string; title: string; description: string;
    price: number; originalPrice: number | null; isFree: boolean;
    category: string; pages: number; previewImageUrl: string | null;
    avgRating?: number | null;
  }[] = [];
  try {
    const admin = getAdminClient();
    const { data } = await admin
      .from("cheatsheets")
      .select("id, slug, title, description, price, original_price, is_free, category, pages, preview_image_url")
      .eq("is_published", true)
      .order("created_at", { ascending: false });
    const rawCourses = (data ?? []).map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      description: c.description ?? "",
      price: c.price ?? 0,
      originalPrice: c.original_price ?? null,
      isFree: c.is_free ?? true,
      category: c.category ?? "General",
      pages: c.pages ?? 0,
      previewImageUrl: c.preview_image_url ?? null,
    }));
    const ratingMap = await getAvgRatings(admin, rawCourses.map((c) => c.id));
    featuredCourses = rawCourses.map((c) => ({ ...c, avgRating: ratingMap[c.id] ?? null }));
  } catch {
    // Supabase unavailable — skip courses section
  }

  const stats = [
    { value: toolCountLabel, label: "Free tools", icon: Wrench, tint: "text-sky-300" },
    { value: String(liveCategories.length), label: "Categories", icon: LayoutGrid, tint: "text-violet-300" },
    ...(featuredCourses.length > 0
      ? [{ value: String(featuredCourses.length), label: "PDF courses", icon: GraduationCap, tint: "text-amber-300" }]
      : []),
    { value: "₹0", label: "No sign-up", icon: Gift, tint: "text-emerald-300" },
  ];

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900">
        {/* Glow + dot grid, clipped so they don't affect dropdown stacking */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-500/15 rounded-full blur-3xl" />
          {/* Blueprint grid, fading out towards the edges */}
          <div className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
              maskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 30%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 30%, transparent 100%)",
            }} />
          <div className="relative mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <HomeHeroDecor />
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Left — pitch, search, stats. min-w-0 stops the swipeable chip row
                from stretching this grid column wider than the screen. */}
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 bg-white/10 text-blue-200 border border-white/10 px-4 py-1.5 rounded-full text-sm font-medium mb-6 backdrop-blur-sm">
                <span className="w-2 h-2 bg-green-400 rounded-full" />
                Free tools · No sign-up
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-white mb-5 leading-[1.12]">
                The Only Toolkit<br />
                You&apos;ll Ever{" "}
                <span className="relative inline-block">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-cyan-300 to-teal-300">Need</span>
                  <Squiggle />
                </span>
              </h1>

              <p className="text-blue-100/80 text-lg mb-8 max-w-lg leading-relaxed">
                {toolCountLabel} free tools for PDFs, images, text, finance and code — most run right in your browser,
                so your files stay on your device. Plus affordable PDF courses to level up your skills.
              </p>

              <div className="max-w-lg relative z-20">
                <SearchBar large courses={featuredCourses} />
              </div>

              <ul className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 max-w-lg">
                {stats.map((s) => (
                  <li key={s.label}>
                    <span className="block text-2xl font-extrabold text-white">{s.value}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-sm text-blue-300/80">
                      <s.icon className={`h-3.5 w-3.5 shrink-0 lg:hidden xl:block ${s.tint}`} aria-hidden="true" />
                      {s.label}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Mobile quick launch */}
              <div className="lg:hidden mt-8">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-200/70">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" /> Most used
                </p>
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
                  {heroTools.map((t, i) => (
                    <Link key={t.slug} href={`/tools/${t.slug}`}
                      className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-medium text-white hover:bg-white/20">
                      <ToolIcon name={t.icon} className={`h-4 w-4 ${heroTint(i).text}`} />
                      {t.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — quick launch for the most used tools */}
            <div className="relative hidden lg:block">
              {/* "File converting" widget — shows what the tools do at a glance */}
              <div className="pointer-events-none absolute -top-[4.5rem] right-0 z-10" aria-hidden="true">
                <div className="animate-study-float w-60 rounded-2xl bg-white p-3 shadow-2xl shadow-black/30" style={{ animationDelay: "-1s" }}>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-[9px] font-extrabold text-rose-600">PDF</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-gray-900">photo.jpg → photo.pdf</span>
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-gray-100">
                        <span className="animate-convert-fill block h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-500" />
                      </span>
                    </span>
                    <Check className="animate-convert-done h-5 w-5 shrink-0 rounded-full bg-emerald-500 p-1 text-white" strokeWidth={3} />
                  </div>
                </div>
              </div>
              <div className="pointer-events-none absolute -bottom-3 right-2 z-10" aria-hidden="true">
                <div className="animate-study-float flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-xl shadow-black/25" style={{ animationDelay: "-3.5s" }}>
                  <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  <span className="text-xs font-semibold text-gray-800">Instant · No sign-up</span>
                </div>
              </div>

              <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-200/70">
                <Flame className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" /> Most used tools
              </p>
              <div className="grid grid-cols-2 gap-3">
                {heroTools.map((t, i) => (
                  <Link key={t.slug} href={`/tools/${t.slug}`}
                    className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3.5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.14]">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-white/10 transition-transform duration-200 group-hover:scale-110 ${heroTint(i).bg} ${heroTint(i).text}`}>
                      <ToolIcon name={t.icon} className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{t.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-white/55 group-hover:text-white/70">{t.description}</span>
                    </span>
                  </Link>
                ))}
              </div>
              <Link href="/tools" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-200 hover:text-white">
                Browse all {toolCountLabel} tools <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── RECENTLY USED / FAVOURITES (only render when the visitor has some) ── */}
      <RecentTools />
      <FavoriteTools />

      {/* ── POPULAR TOOLS ────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Popular tools</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">What people reach for every day</p>
          </div>
          <Link href="/tools" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1 shrink-0">
            All tools <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {popularTools.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
        </div>
      </section>

      {/* ── CATEGORIES ───────────────────────────────────────────── */}
      <section className="bg-gray-50 dark:bg-gray-800/40 border-y border-gray-100 dark:border-gray-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Browse by category</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{liveCategories.length} categories · {toolCountLabel} free tools</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {liveCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/tools?category=${cat.id}`}
                className={`group flex flex-col gap-3 p-4 sm:p-5 rounded-2xl border ${cat.borderColor} ${cat.bgColor} dark:bg-gray-800 dark:border-gray-700 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white/70 dark:bg-gray-700 border ${cat.borderColor} dark:border-gray-600 ${cat.color}`}>
                  {categoryIconMap[cat.icon] ?? <Calculator className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className={`font-semibold text-sm ${cat.color} group-hover:underline`}>{cat.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{toolsByCategory.get(cat.id)} {toolsByCategory.get(cat.id) === 1 ? "tool" : "tools"}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── PDF COURSES ──────────────────────────────────────────── */}
      {featuredCourses.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">PDF courses</span>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">Learn something new today</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Instant access · Lifetime access · Some are free</p>
            </div>
            <Link href="/courses" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1 shrink-0">
              All courses <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Swipeable row on mobile, grid from tablet up */}
          <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [scrollbar-width:none]">
            {featuredCourses.slice(0, 4).map((course) => (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-200 hover:border-blue-300 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-500 sm:w-auto"
              >
                <div className="relative overflow-hidden">
                  {course.previewImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={course.previewImageUrl} alt={course.title} loading="lazy" className="block h-auto w-full" />
                  ) : (
                    <div className="flex h-40 items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-700 dark:to-gray-800">
                      <FileText className="h-12 w-12 text-blue-300 dark:text-blue-500" />
                    </div>
                  )}
                  <span className={`absolute top-3 right-3 rounded px-2 py-0.5 text-xs font-bold text-white ${course.isFree ? "bg-emerald-500" : "bg-blue-600"}`}>
                    {course.isFree ? "Free" : "Premium"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <span className="mb-1 text-xs font-medium text-blue-600 dark:text-blue-400">{course.category}</span>
                  <h3 className="mb-2 line-clamp-2 text-sm font-semibold text-gray-900 transition-colors group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400">
                    {course.title}
                  </h3>
                  {course.avgRating != null && (
                    <div className="mb-2 flex items-center gap-1.5">
                      <StarRating rating={course.avgRating} size="sm" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">{course.avgRating.toFixed(1)}</span>
                    </div>
                  )}
                  <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-2 dark:border-gray-700">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-bold text-gray-900 dark:text-white">
                        {course.isFree ? "Free" : `₹${(course.price / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
                      </span>
                      {!course.isFree && course.originalPrice && course.originalPrice > course.price && (
                        <span className="text-xs text-gray-400 line-through">
                          ₹{(course.originalPrice / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                        </span>
                      )}
                    </div>
                    {course.pages > 0 && <span className="text-xs text-gray-400 dark:text-gray-500">{course.pages} pages</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── INTERVIEW PREP + RESUME BUILDER ──────────────────────── */}
      <section className="bg-gray-50 dark:bg-gray-800/40 border-y border-gray-100 dark:border-gray-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-7">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">For job seekers</span>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">Land your next job, faster</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Free, and no account needed.</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                href: "/interview-prep", icon: GraduationCap, title: "Interview Prep", cta: "Start preparing",
                tone: "bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400",
                desc: `${questionLabel} real interview questions with sample answers across ${roles.length} roles — including AI & machine learning.`,
                points: ["Questions and model answers by role", "Behavioural and technical rounds", "STAR method answer builder", "Salary negotiation scripts"],
              },
              {
                href: "/resume-builder", icon: Briefcase, title: "Resume Builder", cta: "Build my resume",
                tone: "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
                desc: "Create a clean, ATS-friendly resume in minutes and download it as a PDF.",
                points: ["ATS-friendly format", "Download as PDF instantly", "Free resume templates", "Pair it with the free ATS score checker"],
              },
            ].map(({ href, icon: Icon, title, cta, tone, desc, points }) => (
              <Link key={href} href={href}
                className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-6 transition-all duration-200 hover:border-blue-300 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-500 sm:p-7">
                <div className="flex items-center gap-4">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{desc}</p>
                <ul className="mt-4 mb-6 grid gap-2 sm:grid-cols-2">
                  {points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" /> {p}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-all group-hover:gap-2.5 dark:text-blue-400">
                  {cta} <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── BLOG PREVIEW ─────────────────────────────────────────── */}
      {recentPosts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">From the blog</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Guides, tips and useful reads</p>
            </div>
            <Link href="/blog" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1 shrink-0">
              All posts <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group block bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-lg transition-all duration-200"
              >
                <div className="relative h-44 border-b border-gray-100 dark:border-gray-700 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                  {post.coverImageUrl ? (
                    <Image src={post.coverImageUrl} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 768px) 100vw, 33vw" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-6xl group-hover:scale-110 transition-transform duration-300">{post.coverEmoji}</div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    {post.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-2">{post.title}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">{post.excerpt}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{post.readTime} min read</span>
                    <span>·</span>
                    <span>{new Date(post.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── CLOSING CTA (same palette as the hero) ───────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 py-16 sm:py-20">
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 leading-tight">
            Every tool is free.<br />
            <span className="text-blue-200">No account needed.</span>
          </h2>
          <p className="text-blue-100/80 mb-6 text-lg">Pick a tool, use it, and get on with your day.</p>
          <ul className="mb-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-blue-100/80">
            <li className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" /> Most tools run in your browser</li>
            <li className="flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-cyan-300" aria-hidden="true" /> New tools added regularly</li>
          </ul>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/tools" className="inline-flex items-center gap-2 bg-white text-blue-700 font-semibold px-7 py-3.5 rounded-xl hover:bg-blue-50 transition-colors shadow-lg">
              Explore all tools <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/qa" className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-7 py-3.5 rounded-xl border border-white/20 transition-colors">
              Ask a question
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
