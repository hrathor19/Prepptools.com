"use client";

import { useMemo, useState } from "react";
import { Search, X, ArrowUpDown, SearchX } from "lucide-react";
import CourseCard from "./CourseCard";
import ContinueLearning from "./ContinueLearning";
import type { CourseSummary } from "./courseTypes";

type Price = "all" | "free" | "paid";
type Sort = "newest" | "rating" | "price-asc" | "price-desc";

const SORTS: { id: Sort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "rating", label: "Top rated" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

const PRICES: { id: Price; label: string }[] = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "paid", label: "Paid" },
];

const effectivePrice = (c: CourseSummary) => (c.isFree ? 0 : c.price);

export default function CoursesPageClient({ courses }: { courses: CourseSummary[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [price, setPrice] = useState<Price>("all");
  const [sort, setSort] = useState<Sort>("newest");

  // Categories, most courses first.
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of courses) counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [courses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = courses.filter((c) =>
      (!q || `${c.title} ${c.description} ${c.category}`.toLowerCase().includes(q)) &&
      (category === "All" || c.category === category) &&
      (price === "all" || (price === "free" ? c.isFree : !c.isFree)));
    if (sort === "rating") list = [...list].sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0) || (b.ratingCount ?? 0) - (a.ratingCount ?? 0));
    if (sort === "price-asc") list = [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    if (sort === "price-desc") list = [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    return list;
  }, [courses, search, category, price, sort]);

  const isFiltered = search.trim() !== "" || category !== "All" || price !== "all";
  const clear = () => { setSearch(""); setCategory("All"); setPrice("all"); };

  const chip = (active: boolean) =>
    `inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
      active
        ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900"
        : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
    }`;

  return (
    <div>
      {/* ── Toolbar ── */}
      <div className="relative z-30 -mx-4 md:sticky md:top-16 border-b border-gray-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 dark:border-gray-800 dark:bg-gray-900/90">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses"
              aria-label="Search courses"
              className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-9 text-sm text-gray-900 placeholder-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div role="radiogroup" aria-label="Price" className="flex rounded-xl border border-gray-300 bg-gray-50 p-0.5 dark:border-gray-700 dark:bg-gray-800">
              {PRICES.map((p) => (
                <button key={p.id} type="button" role="radio" aria-checked={price === p.id} onClick={() => setPrice(p.id)}
                  className={`rounded-[10px] px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    price === p.id
                      ? "bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-white"
                      : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                  }`}>
                  {p.label}
                </button>
              ))}
            </div>

            <label className="relative ml-auto md:ml-0">
              <span className="sr-only">Sort by</span>
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}
                className="appearance-none rounded-xl border border-gray-300 bg-white py-2 pl-9 pr-4 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
          </div>
        </div>

        {/* Categories */}
        {categories.length > 1 && (
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:px-0" style={{ scrollbarWidth: "none" }}>
            <button type="button" onClick={() => setCategory("All")} aria-pressed={category === "All"} className={chip(category === "All")}>
              All <span className="opacity-60">{courses.length}</span>
            </button>
            {categories.map(([name, n]) => (
              <button key={name} type="button" onClick={() => setCategory(name)} aria-pressed={category === name} className={chip(category === name)}>
                {name} <span className="opacity-60">{n}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {!isFiltered && <ContinueLearning courses={courses} />}

      {/* ── Results ── */}
      <div className="flex items-center justify-between gap-3 pb-4 pt-7">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white" aria-live="polite">
          {isFiltered
            ? `${filtered.length} course${filtered.length === 1 ? "" : "s"}${category !== "All" ? ` in ${category}` : ""}`
            : "All courses"}
        </h2>
        {isFiltered && (
          <button type="button" onClick={clear} className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">
            <X className="h-4 w-4" /> Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 px-6 py-20 text-center dark:border-gray-700">
          <SearchX className="mb-3 h-10 w-10 text-gray-300 dark:text-gray-600" aria-hidden="true" />
          <p className="font-semibold text-gray-700 dark:text-gray-200">No courses match {search.trim() ? <>&ldquo;{search.trim()}&rdquo;</> : "these filters"}</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try a different word or remove a filter.</p>
          <button type="button" onClick={clear} className="mt-4 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900">
            Show all courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((c, i) => <CourseCard key={c.id} {...c} priority={i < 4} />)}
        </div>
      )}
    </div>
  );
}
