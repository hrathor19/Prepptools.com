import { SupabaseClient } from "@supabase/supabase-js";

export type RatingStats = { avg: number; count: number };

/** Average rating and number of ratings per course. */
export async function getRatingStats(
  admin: SupabaseClient,
  courseIds: string[]
): Promise<Record<string, RatingStats>> {
  if (!courseIds.length) return {};

  const { data } = await admin
    .from("course_ratings")
    .select("cheatsheet_id, rating")
    .in("cheatsheet_id", courseIds);

  if (!data?.length) return {};

  const grouped: Record<string, number[]> = {};
  for (const r of data) {
    (grouped[r.cheatsheet_id] ??= []).push(r.rating);
  }

  const result: Record<string, RatingStats> = {};
  for (const [id, vals] of Object.entries(grouped)) {
    result[id] = { avg: vals.reduce((a, b) => a + b, 0) / vals.length, count: vals.length };
  }
  return result;
}

export async function getAvgRatings(
  admin: SupabaseClient,
  courseIds: string[]
): Promise<Record<string, number>> {
  const stats = await getRatingStats(admin, courseIds);
  return Object.fromEntries(Object.entries(stats).map(([id, s]) => [id, s.avg]));
}
