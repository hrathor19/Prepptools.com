import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";
import { MEDIA_BUCKETS, isMediaBucket, isSafeMediaPath, loadMediaReferences, usageOf } from "@/lib/admin-media";

/** DELETE { bucket, path, force? } — refuses files still in use unless force is true. */
export async function DELETE(request: NextRequest) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => null);
  const { bucket, path, force } = (body ?? {}) as { bucket?: unknown; path?: unknown; force?: unknown };
  if (!isMediaBucket(bucket)) return NextResponse.json({ error: "Unknown bucket" }, { status: 400 });
  if (!isSafeMediaPath(path)) return NextResponse.json({ error: "Invalid file path" }, { status: 400 });

  const usage = usageOf(bucket, path, await loadMediaReferences());
  if (usage.length > 0 && force !== true) {
    return NextResponse.json(
      { error: `This file is used by ${usage.length} item${usage.length === 1 ? "" : "s"}.`, code: "in_use", usage },
      { status: 409 },
    );
  }

  const { error } = await getAdminClient().storage.from(bucket).remove([path]);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit(request, auth, {
    action: "deleted",
    entity: "media",
    entityId: `${bucket}/${path}`,
    summary: `Deleted ${MEDIA_BUCKETS[bucket].label.toLowerCase()} file “${path}”${usage.length ? ` (was used by ${usage.map((u) => `“${u.title}”`).join(", ")})` : ""}`,
    meta: { bucket, path, forced: usage.length > 0 },
  });
  return NextResponse.json({ ok: true });
}
