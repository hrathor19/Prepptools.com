import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { issueAdminToken, roleForEmail } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";
import { rateLimitByIp } from "@/lib/rate-limit";

// Owners: ADMIN_ALLOWED_EMAILS env. Editors: added on /admin/team (admin_team table).
export async function POST(request: NextRequest) {
  if (!rateLimitByIp(request, "admin-verify", 10, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }

  const { access_token } = await request.json().catch(() => ({}));
  if (!access_token) return NextResponse.json({ error: "Missing token" }, { status: 400 });

  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: { user }, error } = await client.auth.getUser(access_token);
  if (error || !user?.email) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

  const role = await roleForEmail(user.email);
  if (!role) {
    return NextResponse.json({ error: "Not authorized", code: "unauthorized" }, { status: 403 });
  }

  let token: string;
  try {
    token = await issueAdminToken(role, user.email);
  } catch {
    return NextResponse.json({ error: "Server misconfigured: ADMIN_SECRET not set" }, { status: 500 });
  }

  await logAudit(request, { role, email: user.email.toLowerCase() }, {
    action: "signed_in", entity: "session", summary: `Signed in with Google as ${role}`,
  });

  const response = NextResponse.json({ ok: true, role });
  response.cookies.set("admin_token", token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
