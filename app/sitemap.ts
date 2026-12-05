import { MetadataRoute } from "next";
import { tools } from "@/lib/tools-data";
import { toolVariants } from "@/lib/tool-variants";
import { getAllBlogPosts } from "@/lib/blog-data";
import { getAdminClient } from "@/lib/supabase";

const BASE_URL = "https://www.prepptools.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // No lastModified on hand-written pages: a date that changes on every request
  // teaches search engines to ignore it. Posts and courses carry real dates.
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL,                              changeFrequency: "weekly",  priority: 1.0 },
    { url: `${BASE_URL}/tools`,                   changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/blog`,                    changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE_URL}/courses`,                 changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/toolkits`,                changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/compare`,                 changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/compare/prepptools-vs-smallpdf`,          changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/compare/free-grammarly-alternatives`,     changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/compare/prepptools-vs-ilovepdf`,          changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/compare/free-currency-converter-tools`,   changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/exam-photo-size`,         changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/glossary`,                changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/formulas`,                changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/resume-templates`,        changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/resume-builder`,          changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/interview-prep`,           changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/freelancer`,               changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/qa`,                       changeFrequency: "weekly",  priority: 0.7 },
    { url: `${BASE_URL}/about`,                   changeFrequency: "yearly",  priority: 0.5 },
    { url: `${BASE_URL}/privacy-policy`,          changeFrequency: "yearly",  priority: 0.4 },
  ];

  const toolPages: MetadataRoute.Sitemap = tools.map((tool) => ({
    url: `${BASE_URL}/tools/${tool.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Keyword landing pages (e.g. "compress image to 50kb").
  const variantPages: MetadataRoute.Sitemap = toolVariants.map((v) => ({
    url: `${BASE_URL}/tools/${v.slug}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const posts = await getAllBlogPosts();
    blogPages = posts.map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));
  } catch {
    // Supabase unavailable during build — skip blog pages
  }

  let coursePages: MetadataRoute.Sitemap = [];
  try {
    const admin = getAdminClient();
    const { data: courses } = await admin
      .from("cheatsheets")
      .select("slug, updated_at")
      .eq("is_published", true);
    coursePages = (courses ?? []).map((c) => ({
      url: `${BASE_URL}/courses/${c.slug}`,
      ...(c.updated_at ? { lastModified: new Date(c.updated_at) } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));
  } catch {
    // Supabase unavailable during build — skip course pages
  }

  // De-duplicate in case a page is ever listed twice.
  const seen = new Set<string>();
  return [...staticPages, ...toolPages, ...variantPages, ...blogPages, ...coursePages].filter((e) =>
    seen.has(e.url) ? false : (seen.add(e.url), true));
}
