import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";
import { courseRow, parseCheatsheetInput } from "@/lib/cheatsheet-validation";
import { withOptionalColumns } from "@/lib/schedule";
import { notifyIndexNow } from "@/lib/indexnow";

export async function GET() {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;
  const admin = getAdminClient();
  const { data, error } = await admin
    .from("cheatsheets")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const parsed = parseCheatsheetInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const input = parsed.data;

  const slug = input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const admin = getAdminClient();
  const { data, error } = await withOptionalColumns({ slug, ...courseRow(input) }, ["publish_at"], (r) =>
    admin.from("cheatsheets").insert(r).select("id, slug").single(),
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit(request, auth, {
    action: "created", entity: "course", entityId: data.id,
    summary: `Created course “${input.title}”${input.isPublished ? " (published)" : input.publishAt ? " (scheduled)" : " (draft)"}`,
  });
  revalidatePath("/courses", "layout");
  if (input.isPublished) notifyIndexNow([`/courses/${data.slug}`, "/courses"]);
  return NextResponse.json(data);
}
