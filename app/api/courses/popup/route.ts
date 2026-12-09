import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { getRatingStats } from "@/lib/ratings";

// Courses shown in the site-wide "Explore courses" popup.
// Cached and regenerated at most every 5 minutes, so the popup costs no DB query per visitor.
export const dynamic = "force-static";
export const revalidate = 300;

export type PopupCourse = {
  slug: string;
  title: string;
  category: string;
  price: number;
  originalPrice: number | null;
  isFree: boolean;
  pages: number;
  previewImageUrl: string | null;
  avgRating: number | null;
  ratingCount: number;
};

export type PopupData = {
  courses: PopupCourse[];
  total: number;
  freeCount: number;
  /** Lowest paid price in paise, or null if every course is free. */
  fromPrice: number | null;
};

export async function GET() {
  const admin = getAdminClient();
  const { data, error } = await admin
    .from("cheatsheets")
    .select("id, slug, title, category, price, original_price, is_free, pages, preview_image_url, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ courses: [], total: 0, freeCount: 0, fromPrice: null } satisfies PopupData);

  const rows = data ?? [];
  const ratings = await getRatingStats(admin, rows.map((r) => r.id));

  const all: PopupCourse[] = rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    category: r.category ?? "General",
    price: r.price ?? 0,
    originalPrice: r.original_price ?? null,
    isFree: r.is_free ?? true,
    pages: r.pages ?? 0,
    previewImageUrl: r.preview_image_url ?? null,
    avgRating: ratings[r.id]?.avg ?? null,
    ratingCount: ratings[r.id]?.count ?? 0,
  }));

  // Courses with a cover first, then best rated, then newest (the query order).
  const picks = all
    .map((c, i) => ({ c, i }))
    .sort(
      (a, b) =>
        Number(!!b.c.previewImageUrl) - Number(!!a.c.previewImageUrl) ||
        (b.c.avgRating ?? 0) - (a.c.avgRating ?? 0) ||
        b.c.ratingCount - a.c.ratingCount ||
        a.i - b.i,
    )
    .slice(0, 3)
    .map(({ c }) => c);

  const paid = all.filter((c) => !c.isFree && c.price > 0).map((c) => c.price);

  return NextResponse.json({
    courses: picks,
    total: all.length,
    freeCount: all.filter((c) => c.isFree).length,
    fromPrice: paid.length ? Math.min(...paid) : null,
  } satisfies PopupData);
}
