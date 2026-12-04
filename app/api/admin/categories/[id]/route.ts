import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  const { name } = await request.json();
  if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  const admin = getAdminClient();
  const { data, error } = await admin
    .from("course_categories")
    .update({ name: name.trim() })
    .eq("id", id)
    .select("id, name")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await logAudit(request, auth, { action: "updated", entity: "category", entityId: id, summary: `Renamed category to “${data.name}”` });
  return NextResponse.json(data);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  const admin = getAdminClient();
  const { data: before } = await admin.from("course_categories").select("name").eq("id", id).maybeSingle();
  const { error } = await admin.from("course_categories").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await logAudit(request, auth, { action: "deleted", entity: "category", entityId: id, summary: `Deleted category “${before?.name ?? id}”` });
  return NextResponse.json({ success: true });
}
