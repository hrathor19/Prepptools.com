import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminClient } from "@/lib/supabase";
import { notifyIndexNow } from "@/lib/indexnow";

export const dynamic = "force-dynamic";

/**
 * Publishes scheduled posts/courses whose time has come.
 * Call with `Authorization: Bearer $CRON_SECRET` (Vercel Cron sends this
 * automatically when CRON_SECRET is set). Fails closed if CRON_SECRET is unset.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 503 });

  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await getAdminClient().rpc("publish_scheduled");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const published = typeof data === "number" ? data : 0;
  if (published > 0) {
    // Expire immediately (not stale-while-revalidate) so new posts show on the next visit.
    revalidateTag("blog-posts", { expire: 0 });
    revalidatePath("/blog", "layout");
    revalidatePath("/courses", "layout");
    revalidatePath("/sitemap.xml");
    // The listing pages link to whatever just went live.
    notifyIndexNow(["/blog", "/courses"]);
  }
  return NextResponse.json({ published });
}

