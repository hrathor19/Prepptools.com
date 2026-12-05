// Shape of a course in listings (catalogue, related rows, continue learning).
export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  /** In paise. */
  price: number;
  /** In paise; shown struck through when higher than price. */
  originalPrice?: number | null;
  isFree: boolean;
  category: string;
  pages: number;
  previewImageUrl: string | null;
  avgRating?: number | null;
  ratingCount?: number | null;
};

export const rupees = (paise: number) =>
  `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

/** Whole-number discount, or null when there isn't a real one. */
export function discountPercent(c: Pick<CourseSummary, "price" | "originalPrice" | "isFree">) {
  if (!c.originalPrice || c.originalPrice <= 0) return null;
  const now = c.isFree ? 0 : c.price;
  if (now >= c.originalPrice) return null;
  return Math.round((1 - now / c.originalPrice) * 100);
}
