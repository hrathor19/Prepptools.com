import { getAdminClient } from "./supabase";

/** Storage buckets the media library manages. */
export const MEDIA_BUCKETS = {
  "blog-covers": { label: "Images", description: "Blog covers and course cover images (public)", public: true },
  cheatsheets: { label: "Course PDFs", description: "Paid and free course files (private)", public: false },
} as const;
export type MediaBucket = keyof typeof MEDIA_BUCKETS;

export const isMediaBucket = (b: unknown): b is MediaBucket => typeof b === "string" && b in MEDIA_BUCKETS;

/** Rejects traversal, absolute paths and odd characters. */
export const isSafeMediaPath = (p: unknown): p is string =>
  typeof p === "string" && p.length > 0 && p.length <= 512 && !p.includes("..") && !p.startsWith("/") && !/[\0\\]/.test(p);

export type MediaFile = {
  path: string;
  name: string;
  size: number;
  mimetype: string | null;
  createdAt: string | null;
  url: string | null; // public URL (public buckets only)
};

export type MediaUsage = { kind: "post" | "course"; id: string; title: string; field: string };

type StorageEntry = { name: string; id: string | null; created_at?: string | null; metadata?: { size?: number; mimetype?: string } | null };

const LIMIT = 1000;

/** Lists a bucket's files: root plus one level of folders. */
export async function listMedia(bucket: MediaBucket): Promise<{ files: MediaFile[]; error: string | null }> {
  const storage = getAdminClient().storage.from(bucket);
  const opts = { limit: LIMIT, sortBy: { column: "created_at", order: "desc" } };

  const root = await storage.list("", opts);
  if (root.error) return { files: [], error: root.error.message };

  const entries: { prefix: string; e: StorageEntry }[] = [];
  const folders: string[] = [];
  for (const e of (root.data ?? []) as StorageEntry[]) {
    if (e.id === null) folders.push(e.name);
    else entries.push({ prefix: "", e });
  }
  const nested = await Promise.all(folders.map((f) => storage.list(f, opts)));
  nested.forEach((res, i) => {
    for (const e of (res.data ?? []) as StorageEntry[]) {
      if (e.id !== null) entries.push({ prefix: `${folders[i]}/`, e });
    }
  });

  const files = entries
    .filter(({ e }) => e.name !== ".emptyFolderPlaceholder")
    .map(({ prefix, e }) => {
      const path = prefix + e.name;
      return {
        path,
        name: e.name,
        size: e.metadata?.size ?? 0,
        mimetype: e.metadata?.mimetype ?? null,
        createdAt: e.created_at ?? null,
        url: MEDIA_BUCKETS[bucket].public ? storage.getPublicUrl(path).data.publicUrl : null,
      };
    })
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));

  return { files, error: null };
}

type PostRef = { id: string; title: string; cover_image_url: string | null; content: string | null };
type CourseRef = { id: string; title: string; preview_image_url: string | null; pdf_path: string | null; long_description: string | null };

/** Loads everything that can reference a stored file, once. */
export async function loadMediaReferences() {
  const admin = getAdminClient();
  const [posts, courses] = await Promise.all([
    admin.from("blog_posts").select("id, title, cover_image_url, content"),
    admin.from("cheatsheets").select("id, title, preview_image_url, pdf_path, long_description"),
  ]);
  return { posts: (posts.data ?? []) as PostRef[], courses: (courses.data ?? []) as CourseRef[] };
}

/** Where a file is used. Public URLs end with `/<bucket>/<path>`. */
export function usageOf(bucket: MediaBucket, path: string, refs: Awaited<ReturnType<typeof loadMediaReferences>>): MediaUsage[] {
  const out: MediaUsage[] = [];
  const urlSuffix = `/${bucket}/${path}`;
  const mentions = (s: string | null | undefined) => !!s && (s.includes(urlSuffix) || s.includes(encodeURI(urlSuffix)));

  if (bucket === "cheatsheets") {
    for (const c of refs.courses) if (c.pdf_path === path) out.push({ kind: "course", id: String(c.id), title: c.title, field: "PDF" });
    return out;
  }
  for (const p of refs.posts) {
    if (mentions(p.cover_image_url)) out.push({ kind: "post", id: String(p.id), title: p.title, field: "Cover" });
    else if (mentions(p.content)) out.push({ kind: "post", id: String(p.id), title: p.title, field: "In content" });
  }
  for (const c of refs.courses) {
    if (mentions(c.preview_image_url)) out.push({ kind: "course", id: String(c.id), title: c.title, field: "Cover" });
    else if (mentions(c.long_description)) out.push({ kind: "course", id: String(c.id), title: c.title, field: "In content" });
  }
  return out;
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
