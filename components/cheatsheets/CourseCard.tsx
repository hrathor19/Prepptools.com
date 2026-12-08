import Link from "next/link";
import { ArrowRight, FileText, Star } from "lucide-react";
import WishlistButton from "./WishlistButton";
import { discountPercent, rupees, type CourseSummary } from "./courseTypes";

type Props = CourseSummary & {
  isPurchased?: boolean;
  /** Load the image eagerly (first row above the fold). */
  priority?: boolean;
};

export default function CourseCard(c: Props) {
  const off = discountPercent(c);
  const hasRating = c.avgRating != null && (c.ratingCount ?? 1) > 0;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-xl hover:shadow-slate-900/[0.07] dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600">
      {/* Cover */}
      <div className="relative aspect-[3/2] overflow-hidden bg-gradient-to-br from-slate-800 to-slate-950">
        {c.previewImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={c.previewImageUrl}
            alt=""
            loading={c.priority ? "eager" : "lazy"}
            className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <FileText className="h-10 w-10 text-slate-500" aria-hidden="true" />
          </div>
        )}

        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {c.isPurchased ? (
            <span className="rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">Owned</span>
          ) : c.isFree ? (
            <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">Free</span>
          ) : off ? (
            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">{off}% off</span>
          ) : null}
        </div>

        <WishlistButton cheatsheetId={c.id} variant="overlay" className="absolute right-3 top-3 z-10 h-9 w-9" />
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">{c.category}</p>
        <h3 className="mt-1 line-clamp-2 text-[15px] font-bold leading-snug text-gray-900 dark:text-white">
          {/* Stretched link: the whole card is clickable, the wishlist button sits above it. */}
          <Link href={`/courses/${c.slug}`} className="after:absolute after:inset-0 after:content-[''] focus:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-blue-500">
            {c.title}
          </Link>
        </h3>
        {c.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{c.description}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
          {c.pages > 0 && (
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" /> {c.pages} pages
            </span>
          )}
          {hasRating && (
            <span className="inline-flex items-center gap-1" aria-label={`Rated ${c.avgRating!.toFixed(1)} out of 5${c.ratingCount ? ` from ${c.ratingCount} ratings` : ""}`}>
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span className="font-semibold text-gray-700 dark:text-gray-200">{c.avgRating!.toFixed(1)}</span>
              {c.ratingCount ? <span>({c.ratingCount})</span> : null}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
        <div className="flex items-end justify-between gap-3 border-t border-gray-100 pt-3.5 dark:border-gray-700">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-gray-900 dark:text-white">
              {c.isPurchased ? "Owned" : c.isFree ? "Free" : rupees(c.price)}
            </span>
            {!c.isPurchased && off && c.originalPrice ? (
              <span className="text-sm text-gray-400 line-through">{rupees(c.originalPrice)}</span>
            ) : null}
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 transition-transform group-hover:translate-x-0.5 dark:text-blue-400">
            {c.isPurchased ? "Open" : "View"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        </div>
      </div>
    </article>
  );
}
