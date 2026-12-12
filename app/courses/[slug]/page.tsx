import { getAdminClient } from "@/lib/supabase";
import { notFound } from "next/navigation";
import Link from "next/link";
import BuyButton from "@/components/cheatsheets/BuyButton";
import WishlistButton from "@/components/cheatsheets/WishlistButton";
import CourseRow from "@/components/cheatsheets/CourseRow";
import TrackCourseView from "@/components/cheatsheets/TrackCourseView";
import StarRating from "@/components/cheatsheets/StarRating";
import CourseRating from "@/components/cheatsheets/CourseRating";
import { getRatingStats } from "@/lib/ratings";
import { renderMarkdown } from "@/lib/markdown";
import {
  ChevronRight, FileText, Tag, Download, BookOpen, Globe, BadgeCheck,
  FileEdit, MessageSquare, ArrowRight, GraduationCap, Star,
} from "lucide-react";
import CourseDetailHeroDecor from "@/components/cheatsheets/CourseDetailHeroDecor";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const admin = getAdminClient();
  const { data } = await admin
    .from("cheatsheets")
    .select("title, description")
    .eq("slug", slug)
    .single();
  return { title: data?.title ?? "Course | PreppTools", description: data?.description };
}

export default async function CheatsheetDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const admin = getAdminClient();

  const { data: sheet } = await admin
    .from("cheatsheets")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!sheet) notFound();

  const { data: relatedRaw } = await admin
    .from("cheatsheets")
    .select("id, slug, title, description, price, original_price, is_free, category, pages, preview_image_url")
    .eq("category", sheet.category)
    .eq("is_published", true)
    .neq("slug", slug)
    .limit(12);

  const relatedRaw2 = relatedRaw ?? [];
  const allIds = [sheet.id, ...relatedRaw2.map((c) => c.id)];
  const ratingStats = await getRatingStats(admin, allIds);
  const avgRating = ratingStats[sheet.id]?.avg ?? null;
  const ratingCount = ratingStats[sheet.id]?.count ?? 0;

  const relatedCourses = relatedRaw2.map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description ?? "",
    price: c.price ?? 0,
    originalPrice: c.original_price ?? null,
    isFree: c.is_free,
    category: c.category,
    pages: c.pages ?? 0,
    previewImageUrl: c.preview_image_url ?? null,
    avgRating: ratingStats[c.id]?.avg ?? null,
    ratingCount: ratingStats[c.id]?.count ?? null,
  }));

  const priceDisplay = sheet.price
    ? (sheet.price / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })
    : "0";
  const offPercent =
    !sheet.is_free && sheet.original_price && sheet.price && sheet.original_price > sheet.price
      ? Math.round((1 - sheet.price / sheet.original_price) * 100)
      : null;
  const originalPriceDisplay = sheet.original_price
    ? (sheet.original_price / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })
    : null;

  return (
    <div className="bg-gray-50">
      <TrackCourseView slug={slug} />
      {/* ─────────── DARK HERO ─────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 lg:min-h-[300px]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-20 -top-20 h-[420px] w-[420px] rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -left-24 bottom-0 h-[320px] w-[320px] rounded-full bg-indigo-500/20 blur-3xl" />
          {/* Graph-paper grid, fading out towards the edges */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
              maskImage: "radial-gradient(ellipse 80% 75% at 40% 40%, #000 30%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 80% 75% at 40% 40%, #000 30%, transparent 100%)",
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 lg:pb-12">
          <CourseDetailHeroDecor />
          <div className="relative z-10 lg:max-w-[calc(100%-370px)]">

            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-blue-200/70 mb-6 flex-wrap">
              <Link href="/courses" className="hover:text-white transition-colors">
                Courses
              </Link>
              <ChevronRight className="w-3 h-3 shrink-0" />
              <span>{sheet.category}</span>
              <ChevronRight className="w-3 h-3 shrink-0" />
              <span className="text-blue-100/90 line-clamp-1">{sheet.title}</span>
            </nav>

            {/* Eyebrow + badges */}
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-100 ring-1 ring-white/15">
                <GraduationCap className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" /> PreppTools Course
              </span>
              {sheet.is_free ? (
                <span className="rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  Free
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-950">
                    <Star className="h-3 w-3 fill-current" aria-hidden="true" /> Bestseller
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-200 ring-1 ring-cyan-300/30">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Premium
                  </span>
                </>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-white leading-[1.15] tracking-tight mb-4">
              {sheet.title}
            </h1>

            {/* Description */}
            {sheet.description && (
              <p className="text-blue-100/80 text-base sm:text-lg leading-relaxed mb-6 max-w-2xl">
                {sheet.description}
              </p>
            )}

            {/* Rating */}
            {avgRating != null && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <span className="text-lg font-extrabold text-amber-300">{avgRating.toFixed(1)}</span>
                <StarRating rating={avgRating} size="md" />
                {ratingCount ? (
                  <span className="text-sm text-blue-200/70">
                    ({ratingCount} {ratingCount === 1 ? "rating" : "ratings"})
                  </span>
                ) : null}
              </div>
            )}

            {/* Meta chips */}
            <ul className="flex flex-wrap items-center gap-2 text-sm text-white">
              {[
                ...(sheet.pages > 0 ? [{ Icon: FileText, text: `${sheet.pages} pages`, tint: "text-sky-300" }] : []),
                { Icon: Tag, text: sheet.category, tint: "text-violet-300" },
                { Icon: Globe, text: "English", tint: "text-emerald-300" },
                { Icon: Download, text: "Instant Download", tint: "text-amber-300" },
              ].map(({ Icon, text, tint }) => (
                <li key={text} className="inline-flex items-center gap-2 rounded-xl bg-white/[0.07] px-3 py-2 ring-1 ring-white/10 backdrop-blur-sm">
                  <Icon className={`w-4 h-4 shrink-0 ${tint}`} aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>

          </div>
        </div>
      </section>

      {/* ─────────── CONTENT + SIDEBAR ─────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[1fr_330px] lg:gap-10 lg:items-stretch">

          {/* ── Left: course content ── */}
          <div className="py-8">

            {/* Mobile purchase card */}
            <div className="lg:hidden mb-8 rounded-2xl bg-white border border-gray-200 shadow-lg overflow-hidden">
              {sheet.preview_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sheet.preview_image_url}
                  alt={sheet.title}
                  className="w-full h-auto block"
                />
              ) : (
                <div className="w-full aspect-video bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                  <FileText className="w-14 h-14 text-slate-400" />
                </div>
              )}
              <div className="p-5 bg-white">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <p className="text-3xl font-bold text-gray-900">
                    {sheet.is_free ? "₹0" : `₹${priceDisplay}`}
                  </p>
                  {originalPriceDisplay && (
                    <p className="text-lg text-gray-400 line-through">₹{originalPriceDisplay}</p>
                  )}
                  {offPercent ? (
                    <span className="ml-auto self-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">{offPercent}% off</span>
                  ) : null}
                </div>
                {!sheet.is_free && (
                  <p className="text-xs text-gray-500 mb-4">One-time purchase · Lifetime access</p>
                )}
                <div className="flex gap-2 items-start">
                  <div className="flex-1">
                    <BuyButton
                      cheatsheetId={sheet.id}
                      slug={sheet.slug}
                      title={sheet.title}
                      price={sheet.price}
                      isFree={sheet.is_free}
                    />
                  </div>
                  <WishlistButton cheatsheetId={sheet.id} />
                </div>
              </div>
            </div>

            {/* Course content */}
            {sheet.long_description && (
              <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
                <div className="mb-8 flex items-center gap-3 border-b border-gray-100 pb-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Course overview</p>
                    <h2 className="text-xl font-bold text-gray-900">About this course</h2>
                  </div>
                </div>
                <div
                  className="course-prose"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(sheet.long_description) }}
                />
              </section>
            )}
          </div>

          {/* ── Right: sticky purchase card (desktop) ── */}
          <div className="hidden lg:block relative">
            {/* top-20 = the 64px sticky site header + 16px gap */}
            <div className="-mt-[260px] sticky top-20 z-10">
              <div className="rounded-2xl bg-white border border-gray-200 shadow-2xl shadow-slate-900/30 ring-1 ring-black/5 overflow-hidden">

                {/* Preview image */}
                {sheet.preview_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sheet.preview_image_url}
                    alt={sheet.title}
                    className="w-full h-auto block"
                  />
                ) : (
                  <div className="w-full aspect-video bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                    <FileText className="w-14 h-14 text-slate-400" />
                  </div>
                )}

                {/* Price + CTA */}
                <div className="p-5">
                  <div className="flex items-baseline gap-2 mb-0.5">
                    <p className="text-3xl font-bold text-gray-900">
                      {sheet.is_free ? "₹0" : `₹${priceDisplay}`}
                    </p>
                    {originalPriceDisplay && (
                      <p className="text-lg text-gray-400 line-through">₹{originalPriceDisplay}</p>
                    )}
                    {offPercent ? (
                      <span className="ml-auto self-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">{offPercent}% off</span>
                    ) : null}
                  </div>
                  {!sheet.is_free && (
                    <p className="text-xs text-gray-500 mb-4">
                      One-time purchase · Lifetime access
                    </p>
                  )}
                  <div className={`flex gap-2 items-start ${sheet.is_free ? "mb-4" : ""}`}>
                    <div className="flex-1">
                      <BuyButton
                        cheatsheetId={sheet.id}
                        slug={sheet.slug}
                        title={sheet.title}
                        price={sheet.price}
                        isFree={sheet.is_free}
                      />
                    </div>
                    <WishlistButton cheatsheetId={sheet.id} />
                  </div>

                  {/* This course includes */}
                  <div className="mt-5 pt-4 border-t border-gray-100">
                    <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest mb-3">
                      This course includes
                    </p>
                    <ul className="space-y-2.5">
                      {[
                        {
                          Icon: FileText,
                          text: sheet.pages > 0 ? `${sheet.pages} pages of content` : "Complete content",
                        },
                        { Icon: Download, text: "Instant PDF download" },
                        { Icon: BookOpen, text: "Full lifetime access" },
                        { Icon: Tag,      text: sheet.category },
                      ].map(({ Icon, text }) => (
                        <li key={text} className="flex items-center gap-2.5 text-sm text-gray-600">
                          <Icon className="w-4 h-4 text-gray-400 shrink-0" />
                          {text}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <CourseRating slug={sheet.slug} />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ─────────── RELATED COURSES + PROMO ─────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">

        {/* Explore related topics */}
        {relatedCourses.length > 0 && (
          <div className="mt-2">
            <CourseRow
              title="Explore related topics"
              subtitle={`More ${sheet.category} courses you might like`}
              courses={relatedCourses}
            />
          </div>
        )}

        {/* Resume Builder + Interview Prep promo */}
        <section className="mt-8 py-7 border-t border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-1">Level up your career</h2>
          <p className="text-sm text-gray-500 mb-5">Free tools to help you land your next job</p>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Resume Builder */}
            <Link
              href="/resume-builder"
              className="group flex items-start gap-4 bg-white border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all p-5"
            >
              <div className="shrink-0 w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <FileEdit className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                    Resume Builder
                  </h3>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 shrink-0 transition-colors" />
                </div>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                  Build an ATS-friendly resume with live preview. Download as .docx instantly — no sign-up needed.
                </p>
                <span className="inline-block mt-2 text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">
                  Free
                </span>
              </div>
            </Link>

            {/* Interview Prep */}
            <Link
              href="/interview-prep"
              className="group flex items-start gap-4 bg-white border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all p-5"
            >
              <div className="shrink-0 w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center group-hover:bg-purple-100 transition-colors">
                <MessageSquare className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-gray-900 group-hover:text-purple-700 transition-colors">
                    Interview Prep Hub
                  </h3>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 shrink-0 transition-colors" />
                </div>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                  60+ role-specific questions, STAR answer builder, and salary negotiation scripts — all free.
                </p>
                <span className="inline-block mt-2 text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">
                  Free
                </span>
              </div>
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
