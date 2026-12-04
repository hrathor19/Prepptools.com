import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await params;
    const admin = getAdminClient();
    const { data: before } = await admin.from("tool_suggestions").select("tool_name").eq("id", id).maybeSingle();
    const { error } = await admin.from("tool_suggestions").delete().eq("id", id);
    if (error) throw error;
    await logAudit(request, auth, { action: "deleted", entity: "suggestion", entityId: id, summary: `Deleted tool suggestion “${before?.tool_name ?? id}”` });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin/suggestions delete error:", err);
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
