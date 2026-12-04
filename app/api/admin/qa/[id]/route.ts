import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await params;
    const { answer } = await request.json();
    if (!answer?.trim()) {
      return NextResponse.json({ error: "Answer is required." }, { status: 400 });
    }
    const supabase = getAdminClient();
    const { error } = await supabase
      .from("questions")
      .update({ answer: answer.trim(), is_answered: true, answered_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw error;
    await logAudit(request, auth, { action: "answered", entity: "question", entityId: id, summary: `Answered question #${id}` });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin/qa answer error:", err);
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await params;
    const supabase = getAdminClient();
    const { error } = await supabase.from("questions").delete().eq("id", id);
    if (error) throw error;
    await logAudit(request, auth, { action: "deleted", entity: "question", entityId: id, summary: `Deleted question #${id}` });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin/qa delete error:", err);
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
