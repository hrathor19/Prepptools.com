import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { ownerEmails, requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  const auth = await requireApiRole("admin");
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (ownerEmails().includes(email)) {
    return NextResponse.json({ error: "That account is already an owner." }, { status: 400 });
  }

  const { error } = await getAdminClient()
    .from("admin_team")
    .insert({ email, role: "editor", added_by: auth.email ?? "Owner" });
  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "That person is already an editor." }, { status: 409 });
    console.error("team add failed:", error.message);
    return NextResponse.json({ error: "Couldn't add editor. Has the admin migration been run?" }, { status: 500 });
  }

  await logAudit(request, auth, { action: "created", entity: "team", entityId: email, summary: `Added ${email} as an editor` });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiRole("admin");
  if (auth instanceof NextResponse) return auth;

  const email = (request.nextUrl.searchParams.get("email") ?? "").trim().toLowerCase();
  if (!email) return NextResponse.json({ error: "Missing email" }, { status: 400 });

  const { data, error } = await getAdminClient().from("admin_team").delete().eq("email", email).select("email");
  if (error) {
    console.error("team remove failed:", error.message);
    return NextResponse.json({ error: "Couldn't remove editor." }, { status: 500 });
  }
  if (!data?.length) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await logAudit(request, auth, { action: "deleted", entity: "team", entityId: email, summary: `Removed editor ${email} (access revoked)` });
  return NextResponse.json({ ok: true });
}
