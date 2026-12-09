"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, BadgeCheck, FileText, MonitorSmartphone, Sparkles, Star, X } from "lucide-react";
import { discountPercent, rupees } from "@/components/cheatsheets/courseTypes";
import type { PopupCourse, PopupData } from "@/app/api/courses/popup/route";

const DELAY_MS = 5000;
const STORAGE_KEY = "prepptools_courses_popup_seen";

// Pages where the popup would get in the way or is pointless.
const SKIP_PREFIXES = ["/courses", "/admin", "/login", "/auth", "/account", "/purchases"];

/** "Explore courses" popup shown 5 seconds after a visitor arrives, once per browser session. */
export default function CoursesPopup() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<PopupData | null>(null);
  const [failed, setFailed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const skip = SKIP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    if (skip) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {
      // Storage blocked: still show it, just can't remember the dismissal.
    }
    let cancelled = false;
    // Load the courses during the delay so thumbnails are ready when it opens.
    fetch("/api/courses/popup")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: PopupData) => !cancelled && setData(d))
      .catch(() => !cancelled && setFailed(true));

    const t = setTimeout(() => {
      setOpen(true);
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {}
    }, DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [skip]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Navigating to an excluded page (e.g. via a course link) closes it.
  if (!open || skip) return null;

  const close = () => setOpen(false);
  const courses = data?.courses ?? [];
  const loading = !data && !failed;
  const stats = data
    ? [
        data.total > 0 && `${data.total} courses`,
        data.freeCount > 0 && `${data.freeCount} free`,
        data.fromPrice != null && `paid from ${rupees(data.fromPrice)}`,
      ].filter(Boolean)
    : [];

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center sm:p-6">
      <div className="animate-popup-fade absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={close} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="courses-popup-title"
        className="animate-popup-in relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[780px] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_-20px_rgba(2,6,23,0.55)] ring-1 ring-black/5 dark:bg-gray-900 dark:ring-white/10"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/90 ring-1 ring-white/15 transition hover:bg-white/20 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-[#0b1530] px-6 pb-7 pt-7 text-white sm:px-8 sm:pt-8">
          <div className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-40 left-10 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" aria-hidden="true" />
          <div className="relative pr-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-100 ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" /> PreppTools Courses
            </span>
            <h2 id="courses-popup-title" className="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-[28px]">
              Learn the skills employers ask for
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
              Practical, focused courses you can read right in your browser.
            </p>
            {stats.length > 0 && (
              <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-blue-100">
                {stats.map((s, i) => (
                  <span key={i} className="inline-flex items-center gap-2">
                    {i > 0 && <span className="h-1 w-1 rounded-full bg-blue-300/60" aria-hidden="true" />}
                    {s}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>

        {/* Courses */}
        {(loading || courses.length > 0) && (
          <div className="min-h-0 overflow-y-auto px-5 pb-2 pt-5 sm:px-8 sm:pt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Popular right now</p>
            <ul className="grid gap-3 sm:grid-cols-3 sm:gap-4">
              {loading
                ? [0, 1, 2].map((i) => <SkeletonCard key={i} />)
                : courses.map((c) => <PopupCard key={c.slug} course={c} onPick={close} />)}
            </ul>
          </div>
        )}

        {/* Footer */}
        <div className="shrink-0 border-t border-gray-100 px-5 py-4 sm:mt-4 sm:flex sm:items-center sm:justify-between sm:px-8 dark:border-gray-800">
          <ul className="hidden gap-5 text-xs text-gray-500 sm:flex dark:text-gray-400">
            <li className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" /> One-time payment</li>
            <li className="inline-flex items-center gap-1.5"><MonitorSmartphone className="h-4 w-4 text-emerald-500" aria-hidden="true" /> Read on any device</li>
          </ul>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={close}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            >
              Maybe later
            </button>
            <Link
              href="/courses"
              onClick={close}
              className="group inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700"
            >
              Browse all courses
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function PopupCard({ course: c, onPick }: { course: PopupCourse; onPick: () => void }) {
  const off = discountPercent(c);
  const rated = c.avgRating != null && c.ratingCount > 0;
  return (
    <li>
      <Link
        href={`/courses/${c.slug}`}
        onClick={onPick}
        className="group flex h-full gap-3 rounded-2xl border border-gray-200 bg-white p-2 transition hover:border-blue-300 hover:shadow-lg hover:shadow-slate-900/[0.06] sm:flex-col sm:gap-0 sm:p-0 sm:overflow-hidden dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-500/60"
      >
        <div className="relative aspect-[3/2] w-28 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 sm:w-full sm:rounded-none">
          {c.previewImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.previewImageUrl} alt="" className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.04]" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <FileText className="h-7 w-7 text-slate-500" aria-hidden="true" />
            </div>
          )}
          {(c.isFree || off) && (
            <span
              className={`absolute bottom-1.5 left-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm sm:bottom-2.5 sm:left-2.5 sm:text-[11px] ${c.isFree ? "bg-emerald-600" : "bg-rose-600"}`}
            >
              {c.isFree ? "Free" : `${off}% off`}
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col py-0.5 pr-1 sm:p-3.5">
          <p className="truncate text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">{c.category}</p>
          <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-gray-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
            {c.title}
          </h3>
          <div className="mt-auto flex items-center justify-between gap-2 pt-1.5 sm:pt-3">
            <span className="flex items-baseline gap-1.5">
              <span className="text-sm font-extrabold text-gray-900 dark:text-white">{c.isFree ? "Free" : rupees(c.price)}</span>
              {off && c.originalPrice ? <span className="text-xs text-gray-400 line-through">{rupees(c.originalPrice)}</span> : null}
            </span>
            {rated && (
              <span className="inline-flex items-center gap-0.5 text-xs text-gray-500 dark:text-gray-400" aria-label={`Rated ${c.avgRating!.toFixed(1)} out of 5`}>
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span className="font-semibold text-gray-700 dark:text-gray-200">{c.avgRating!.toFixed(1)}</span>
              </span>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
}

function SkeletonCard() {
  return (
    <li className="flex gap-3 rounded-2xl border border-gray-200 p-2 sm:flex-col sm:gap-0 sm:overflow-hidden sm:p-0 dark:border-gray-700" aria-hidden="true">
      <div className="aspect-[3/2] w-28 shrink-0 animate-pulse rounded-xl bg-gray-200 sm:w-full sm:rounded-none dark:bg-gray-700" />
      <div className="flex-1 space-y-2 py-1 sm:p-3.5">
        <div className="h-2.5 w-16 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-3.5 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-3.5 w-2/3 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
      </div>
    </li>
  );
}
