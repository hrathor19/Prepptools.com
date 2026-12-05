"use client";

import { useState, useEffect } from "react";
import CourseRow from "./CourseRow";
import type { CourseSummary } from "./courseTypes";

const LS_KEY = "prepptools_cl";

export default function ContinueLearning({ courses }: { courses: CourseSummary[] }) {
  const [inProgress, setInProgress] = useState<CourseSummary[]>([]);

  useEffect(() => {
    try {
      const slugs: string[] = JSON.parse(localStorage.getItem(LS_KEY) ?? "[]");
      const bySlug = Object.fromEntries(courses.map((c) => [c.slug, c]));
      const ordered = slugs.map((s) => bySlug[s]).filter(Boolean) as CourseSummary[];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads localStorage after mount (SSR-safe hydration)
      setInProgress(ordered);
    } catch { /* ignore */ }
  }, [courses]);

  if (!inProgress.length) return null;

  return (
    <div className="border-b border-gray-200 dark:border-gray-800">
      <CourseRow title="Continue learning" subtitle="Courses you opened recently" courses={inProgress} />
    </div>
  );
}
