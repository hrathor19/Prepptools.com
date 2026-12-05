import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";
import { withOptionalColumns } from "@/lib/schedule";
import { postRow } from "@/lib/post-row";
import { notifyIndexNow } from "@/lib/indexnow";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const body = await request.json();
  const admin = getAdminClient();
  const row = postRow(body);

  const { data: before } = await admin.from("blog_posts").select("published, slug").eq("id", id).maybeSingle();
  const { error } = await withOptionalColumns(row, ["publish_at"], (r) =>
    admin.from("blog_posts").update(r).eq("id", id),
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const action = !before?.published && row.published ? "published" : before?.published && !row.published ? "unpublished" : "updated";
  await logAudit(request, auth, {
    action, entity: "post", entityId: id,
    summary: `${action[0].toUpperCase() + action.slice(1)} post “${row.title}”${row.publish_at ? ` (scheduled for ${row.publish_at})` : ""}`,
  });
  revalidatePath("/blog", "layout");
  // Live now, or just taken down: either way search engines should recrawl.
  if (row.published || before?.published) {
    notifyIndexNow([`/blog/${row.slug}`, before?.slug && before.slug !== row.slug ? `/blog/${before.slug}` : "", "/blog"]);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const admin = getAdminClient();

  const { data: before } = await admin.from("blog_posts").select("title, slug, published").eq("id", id).maybeSingle();
  const { error } = await admin.from("blog_posts").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit(request, auth, { action: "deleted", entity: "post", entityId: id, summary: `Deleted post “${before?.title ?? id}”` });
  revalidatePath("/blog", "layout");
  if (before?.published) notifyIndexNow([`/blog/${before.slug}`, "/blog"]);
  return NextResponse.json({ ok: true });
}
