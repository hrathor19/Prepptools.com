import { parsePublishAt } from "./schedule";

export type CheatsheetInput = {
  title: string;
  description: string;
  longDescription: string;
  price: number; // paise
  originalPrice: number | null; // paise
  category: string;
  tags: string[];
  previewImageUrl: string | null;
  pdfPath: string;
  pages: number;
  isPublished: boolean;
  isFree: boolean;
  /** Future ISO time to auto-publish at, or null. */
  publishAt: string | null;
};

type ParseResult = { ok: true; data: CheatsheetInput } | { ok: false; error: string };

export function parseCheatsheetInput(body: Record<string, unknown>): ParseResult {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) return { ok: false, error: "Title is required" };

  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!description) return { ok: false, error: "Description is required" };

  const pdfPath = typeof body.pdfPath === "string" ? body.pdfPath.trim() : "";
  if (!pdfPath) return { ok: false, error: "A PDF must be uploaded before saving" };

  const isFree = !!body.isFree;

  let price = 0;
  if (!isFree) {
    const rupees = Number(body.price);
    if (!Number.isFinite(rupees) || rupees < 1) {
      return { ok: false, error: "Price must be at least ₹1 for a paid course" };
    }
    price = Math.round(rupees * 100);
  }

  let originalPrice: number | null = null;
  if (body.originalPrice !== undefined && body.originalPrice !== null && body.originalPrice !== "") {
    const rupees = Number(body.originalPrice);
    if (!Number.isFinite(rupees) || rupees < 0) {
      return { ok: false, error: "Original price is invalid" };
    }
    originalPrice = Math.round(rupees * 100);
  }

  let pages = 0;
  if (body.pages !== undefined && body.pages !== null && body.pages !== "") {
    const parsed = Number(body.pages);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return { ok: false, error: "Pages must be a non-negative number" };
    }
    pages = parsed;
  }

  const publishAt = parsePublishAt(body.publishAt);

  return {
    ok: true,
    data: {
      title,
      description,
      longDescription: typeof body.longDescription === "string" ? body.longDescription : "",
      price,
      originalPrice,
      category: typeof body.category === "string" && body.category.trim() ? body.category.trim() : "General",
      tags: Array.isArray(body.tags) ? body.tags : [],
      previewImageUrl: typeof body.previewImageUrl === "string" ? body.previewImageUrl : null,
      pdfPath,
      pages,
      // A scheduled course stays a draft until its publish time.
      isPublished: publishAt ? false : !!body.isPublished,
      isFree,
      publishAt,
    },
  };
}

/** Maps validated input to a cheatsheets row (without slug). */
export function courseRow(input: CheatsheetInput) {
  return {
    title: input.title,
    description: input.description,
    long_description: input.longDescription,
    price: input.price,
    original_price: input.originalPrice,
    category: input.category,
    tags: input.tags,
    preview_image_url: input.previewImageUrl,
    pdf_path: input.pdfPath,
    pages: input.pages,
    is_published: input.isPublished,
    is_free: input.isFree,
    publish_at: input.publishAt,
  };
}
