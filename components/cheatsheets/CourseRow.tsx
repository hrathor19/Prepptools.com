"use client";

import { useRef, useState, useEffect } from "react";
import { ChevronRight, ChevronLeft } from "lucide-react";
import CourseCard from "./CourseCard";
import type { CourseSummary } from "./courseTypes";

type Props = {
  title: string;
  subtitle?: string;
  courses: CourseSummary[];
};

/** Horizontally scrolling row of course cards. */
export default function CourseRow({ title, subtitle, courses }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const check = () => {
      setCanLeft(el.scrollLeft > 4);
      setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    check();
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [courses]);

  const scroll = (dir: 1 | -1) => {
    const el = scrollRef.current;
    el?.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.8), behavior: "smooth" });
  };

  if (!courses.length) return null;

  const arrow = "absolute top-[30%] z-20 hidden h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-md transition hover:bg-gray-50 sm:flex dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700";

  return (
    <section className="py-6">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
      </div>

      <div className="relative">
        {canLeft && (
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll left" className={`${arrow} -left-4`}>
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <div
          ref={scrollRef}
          className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-3 pt-1 scroll-smooth"
          style={{ scrollbarWidth: "none" }}
        >
          {courses.map((c) => (
            <div key={c.id} className="w-[260px] shrink-0 snap-start">
              <CourseCard {...c} />
            </div>
          ))}
        </div>

        {canRight && (
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll right" className={`${arrow} -right-4`}>
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </section>
  );
}
