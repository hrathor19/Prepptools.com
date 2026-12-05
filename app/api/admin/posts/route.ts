import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";
import { withOptionalColumns } from "@/lib/schedule";
import { postRow } from "@/lib/post-row";
import { notifyIndexNow } from "@/lib/indexnow";

export async function POST(request: NextRequest) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const admin = getAdminClient();
  const row = postRow(body);

  const { data, error } = await withOptionalColumns(row, ["publish_at"], (r) =>
    admin.from("blog_posts").insert(r).select("id").single(),
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit(request, auth, {
    action: "created", entity: "post", entityId: data.id,
    summary: `Created post “${row.title}”${row.published ? " (published)" : row.publish_at ? " (scheduled)" : " (draft)"}`,
  });
  revalidatePath("/blog", "layout");
  if (row.published) notifyIndexNow([`/blog/${row.slug}`, "/blog"]);
  return NextResponse.json({ id: data.id });
}
