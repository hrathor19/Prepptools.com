import { NextRequest } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { rateLimitByIp } from "@/lib/rate-limit";

// Privacy-friendly analytics sink. Stores no IP, no user id, no cookies.
// Always answers 204 so it never leaks errors or slows the page.

const TYPES = new Set(["view", "search", "checkout_start", "tool_error"]);
const SLUG = /^[a-z0-9-]{1,80}$/;
const BOT_UA = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch|go-http/i;

const noContent = () => new Response(null, { status: 204 });

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  try {
    if (!rateLimitByIp(request, "track", 120, 60 * 1000)) return noContent();
    const ua = request.headers.get("user-agent") ?? "";
    if (!ua || BOT_UA.test(ua)) return noContent();

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return noContent();

    const type = str(body.type, 20);
    if (!TYPES.has(type)) return noContent();

    let path = str(body.path, 2000).split(/[?#]/)[0].slice(0, 300);
    if (!path.startsWith("/") || path.startsWith("//")) return noContent();
    if (path.length > 1) path = path.replace(/\/+$/, "");
    if (/^\/(admin|api)(\/|$)/.test(path)) return noContent();

    const ref = str(body.ref, 120) || null;
    if (type !== "view" && !ref) return noContent();
    if (type === "tool_error" && !SLUG.test(ref ?? "")) return noContent();

    const sid = str(body.sid, 64) || null;
    const results = Number.isInteger(body.results) && body.results >= 0 && body.results < 100000 ? body.results : null;

    let referrer: string | null = null;
    const rawRef = str(body.referrer, 500);
    if (rawRef) {
      try {
        const host = new URL(rawRef).hostname.toLowerCase();
        const own = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
        if (host && host !== own) referrer = host.replace(/^www\./, "");
      } catch { /* ignore malformed referrer */ }
    }

    await getAdminClient().from("analytics_events").insert({ type, path, ref, session_id: sid, referrer, results });
  } catch {
    // swallow — analytics must never break anything
  }
  return noContent();
}
