import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { isSafeMediaPath } from "@/lib/admin-media";

/** GET ?path=… — redirects to a 60-second signed URL for a private course PDF. */
export async function GET(request: NextRequest) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;

  const path = request.nextUrl.searchParams.get("path");
  if (!isSafeMediaPath(path)) return NextResponse.json({ error: "Invalid file path" }, { status: 400 });

  const { data, error } = await getAdminClient().storage.from("cheatsheets").createSignedUrl(path, 60);
  if (error || !data?.signedUrl) return NextResponse.json({ error: error?.message ?? "File not found" }, { status: 404 });

  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "private, no-store" } });
}
