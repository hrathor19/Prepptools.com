import { after } from "next/server";

// IndexNow tells Bing, Yandex, Seznam, Naver and others that a page was added,
// changed or removed, so they recrawl it within minutes instead of days.
// The key is public by design: it's served from /<key>.txt to prove ownership.
// (Google doesn't use IndexNow; it reads the sitemap.)
export const INDEXNOW_KEY = "13c0a110f2c64fbd99af73567f1c5874";
const HOST = "www.prepptools.com";
const BASE = `https://${HOST}`;

/** Submits URLs to IndexNow. Only runs on the production deployment. */
export async function submitToIndexNow(paths: string[]): Promise<{ ok: boolean; status?: number; skipped?: string }> {
  if (process.env.VERCEL_ENV !== "production") return { ok: false, skipped: "not production" };
  const urlList = [...new Set(paths.filter(Boolean).map((p) => (p.startsWith("http") ? p : `${BASE}${p}`)))];
  if (!urlList.length) return { ok: false, skipped: "no urls" };
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOST, key: INDEXNOW_KEY, keyLocation: `${BASE}/${INDEXNOW_KEY}.txt`, urlList: urlList.slice(0, 10000) }),
      signal: AbortSignal.timeout(8000),
    });
    // 200 = accepted, 202 = accepted while the key is being verified.
    if (!res.ok) console.warn(`IndexNow responded ${res.status} for ${urlList.length} URL(s)`);
    return { ok: res.ok, status: res.status };
  } catch (err) {
    console.warn("IndexNow submission failed", err);
    return { ok: false };
  }
}

/** Schedules an IndexNow submission after the response is sent. */
export function notifyIndexNow(paths: string[]) {
  after(() => submitToIndexNow(paths));
}
