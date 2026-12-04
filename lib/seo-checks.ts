// Pure, dependency-free SEO checks for blog posts and courses.

export type Severity = "error" | "warning";
export type Issue = { severity: Severity; message: string };

export type SeoResult = {
  kind: "post" | "course";
  id: string;
  title: string;
  url: string;
  editUrl: string;
  published: boolean;
  score: number;
  issues: Issue[];
};

export type PostInput = {
  id: string; slug: string; title: string; excerpt: string; content: string;
  coverImageUrl: string | null; tags: string[]; published: boolean;
};

export type CourseInput = {
  id: string; slug: string; title: string; description: string | null;
  long_description: string | null; preview_image_url: string | null; is_published: boolean;
};

export type SiteIndex = {
  postSlugs: Set<string>;   // published posts
  courseSlugs: Set<string>; // published courses
  toolSlugs: Set<string>;
};

const PENALTY: Record<Severity, number> = { error: 20, warning: 8 };
const score = (issues: Issue[]) => Math.max(0, 100 - issues.reduce((a, i) => a + PENALTY[i.severity], 0));

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function lengthCheck(label: string, value: string, min: number, max: number, out: Issue[], missingSeverity: Severity = "error") {
  const n = value.trim().length;
  if (n === 0) out.push({ severity: missingSeverity, message: `${label} is missing` });
  else if (n < min) out.push({ severity: "warning", message: `${label} is short (${n} chars, aim for ${min}–${max})` });
  else if (n > max) out.push({ severity: "warning", message: `${label} is long (${n} chars, aim for ${min}–${max}); Google may cut it off` });
}

/** Strip markdown/HTML to approximate plain text for word counts. */
function plainText(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]/g, " ");
}

export const wordCount = (md: string) => plainText(md).split(/\s+/).filter(Boolean).length;

/** All link targets in markdown or HTML content. */
export function extractLinks(content: string): string[] {
  const links: string[] = [];
  for (const m of content.matchAll(/(?<!!)\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) links.push(m[1]);
  for (const m of content.matchAll(/<a\s[^>]*href\s*=\s*["']([^"']+)["']/gi)) links.push(m[1]);
  return links;
}

/** Internal path for a link, or null if it's external / an anchor / mailto. */
function internalPath(href: string): string | null {
  if (href.startsWith("/") && !href.startsWith("//")) return href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  try {
    const u = new URL(href);
    if (/(^|\.)prepptools\./i.test(u.hostname)) return u.pathname.replace(/\/+$/, "") || "/";
  } catch { /* relative or invalid */ }
  return null;
}

function brokenReason(path: string, site: SiteIndex): string | null {
  const m = /^\/(blog|courses|tools)\/([^/]+)$/.exec(path);
  if (!m) return null;
  const [, section, slug] = m;
  if (section === "blog" && !site.postSlugs.has(slug)) return "no published post";
  if (section === "courses" && !site.courseSlugs.has(slug)) return "no published course";
  if (section === "tools" && site.toolSlugs.size && !site.toolSlugs.has(slug)) return "no such tool";
  return null;
}

export function checkPost(p: PostInput, site: SiteIndex, dupTitles: Set<string>, dupDescriptions: Set<string>): SeoResult {
  const issues: Issue[] = [];
  lengthCheck("Title", p.title, 30, 60, issues);
  lengthCheck("Meta description (excerpt)", p.excerpt ?? "", 70, 160, issues);

  if (!p.coverImageUrl) issues.push({ severity: "warning", message: "No cover image, so social shares show no preview image" });

  if (!SLUG_RE.test(p.slug)) issues.push({ severity: "error", message: "URL slug should be lowercase words separated by hyphens" });
  else if (p.slug.length > 75) issues.push({ severity: "warning", message: `URL slug is long (${p.slug.length} chars)` });

  const content = p.content ?? "";
  const words = wordCount(content);
  if (words < 300) issues.push({ severity: words < 150 ? "error" : "warning", message: `Thin content: ${words} words (aim for 300+)` });

  if (!/^##\s+\S/m.test(content) && !/<h2[\s>]/i.test(content)) {
    issues.push({ severity: "warning", message: "No H2 subheadings; add sections to help readers and search engines" });
  }

  const mdNoAlt = [...content.matchAll(/!\[\s*\]\(/g)].length;
  const htmlNoAlt = [...content.matchAll(/<img\b(?![^>]*\balt\s*=\s*["'][^"']+["'])[^>]*>/gi)].length;
  if (mdNoAlt + htmlNoAlt > 0) issues.push({ severity: "warning", message: `${mdNoAlt + htmlNoAlt} image${mdNoAlt + htmlNoAlt === 1 ? "" : "s"} missing alt text` });

  const internal = extractLinks(content).map(internalPath).filter((x): x is string => !!x);
  if (internal.length === 0) issues.push({ severity: "warning", message: "No internal links to other posts, tools or courses" });
  const broken = [...new Set(internal)].map((path) => ({ path, why: brokenReason(path, site) })).filter((b) => b.why);
  for (const b of broken) issues.push({ severity: "error", message: `Broken internal link ${b.path} (${b.why})` });

  if (dupTitles.has(p.title.trim().toLowerCase())) issues.push({ severity: "error", message: "Another post has the same title" });
  if (p.excerpt?.trim() && dupDescriptions.has(p.excerpt.trim().toLowerCase())) issues.push({ severity: "warning", message: "Another post has the same meta description" });

  if (!p.tags?.length) issues.push({ severity: "warning", message: "No tags" });

  return {
    kind: "post", id: p.id, title: p.title || "(untitled)", url: `/blog/${p.slug}`, editUrl: `/admin/posts/${p.id}/edit`,
    published: p.published, score: score(issues), issues,
  };
}

export function checkCourse(c: CourseInput): SeoResult {
  const issues: Issue[] = [];
  lengthCheck("Title", c.title ?? "", 20, 60, issues);
  lengthCheck("Description", c.description ?? "", 70, 160, issues);
  if (!c.preview_image_url) issues.push({ severity: "warning", message: "No preview image for listings and social shares" });
  const longWords = wordCount(c.long_description ?? "");
  if (longWords < 100) issues.push({ severity: longWords === 0 ? "error" : "warning", message: longWords === 0 ? "No long description on the course page" : `Long description is short (${longWords} words, aim for 100+)` });
  if (!SLUG_RE.test(c.slug)) issues.push({ severity: "warning", message: "URL slug isn't clean lowercase-hyphen format" });
  return {
    kind: "course", id: c.id, title: c.title || "(untitled)", url: `/courses/${c.slug}`, editUrl: `/admin/cheatsheets/${c.id}/edit`,
    published: c.is_published, score: score(issues), issues,
  };
}

/** Values that occur more than once (case-insensitive, trimmed, non-empty). */
export function duplicates(values: string[]): Set<string> {
  const seen = new Map<string, number>();
  for (const v of values) {
    const k = (v ?? "").trim().toLowerCase();
    if (k) seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  return new Set([...seen].filter(([, n]) => n > 1).map(([k]) => k));
}
