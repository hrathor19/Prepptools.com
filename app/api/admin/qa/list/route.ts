import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";

export async function GET() {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;
  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from("questions")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ questions: data ?? [] });
  } catch (err) {
    console.error("admin/qa/list error:", err);
    return NextResponse.json({ questions: [] });
  }
}
