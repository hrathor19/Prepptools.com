import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";
import { courseRow, parseCheatsheetInput } from "@/lib/cheatsheet-validation";
import { withOptionalColumns } from "@/lib/schedule";
import { notifyIndexNow } from "@/lib/indexnow";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;

  const body = await request.json();
  const parsed = parseCheatsheetInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const input = parsed.data;

  const admin = getAdminClient();
  const { data: before } = await admin.from("cheatsheets").select("is_published, price, slug").eq("id", id).maybeSingle();
  const { error } = await withOptionalColumns(
    { ...courseRow(input), updated_at: new Date().toISOString() },
    ["publish_at"],
    (r) => admin.from("cheatsheets").update(r).eq("id", id),
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const action = !before?.is_published && input.isPublished ? "published" : before?.is_published && !input.isPublished ? "unpublished" : "updated";
  const priceNote = before && before.price !== input.price ? ` · price ₹${before.price / 100} → ₹${input.price / 100}` : "";
  await logAudit(request, auth, {
    action, entity: "course", entityId: id,
    summary: `${action[0].toUpperCase() + action.slice(1)} course “${input.title}”${priceNote}${input.publishAt ? ` (scheduled for ${input.publishAt})` : ""}`,
  });
  revalidatePath("/courses", "layout");
  if (before?.slug && (input.isPublished || before.is_published)) notifyIndexNow([`/courses/${before.slug}`, "/courses"]);
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  const admin = getAdminClient();

  // Get pdf_path first to delete from storage
  const { data: sheet } = await admin.from("cheatsheets").select("title, slug, is_published, pdf_path, preview_image_url").eq("id", id).single();

  if (sheet?.pdf_path) {
    await admin.storage.from("cheatsheets").remove([sheet.pdf_path]);
  }

  const { error } = await admin.from("cheatsheets").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit(request, auth, { action: "deleted", entity: "course", entityId: id, summary: `Deleted course “${sheet?.title ?? id}” and its PDF` });
  revalidatePath("/courses", "layout");
  if (sheet?.is_published && sheet.slug) notifyIndexNow([`/courses/${sheet.slug}`, "/courses"]);
  return NextResponse.json({ success: true });
}
