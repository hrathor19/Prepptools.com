import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { issueAdminToken } from "@/lib/admin-auth";
import { verifyPassword, hashPassword } from "@/lib/password-hash";
import { rateLimitByIp } from "@/lib/rate-limit";
import { logAudit } from "@/lib/admin-audit";

export async function POST(request: NextRequest) {
  if (!rateLimitByIp(request, "admin-login", 5, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many login attempts. Please try again later." }, { status: 429 });
  }

  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from("admin_credentials")
      .select("password_hash")
      .eq("id", 1)
      .single();

    if (error || !data) {
      console.error("Supabase error:", error?.message);
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    const { valid, needsRehash } = verifyPassword(password, data.password_hash);
    if (!valid) {
      await logAudit(request, "Unknown", { action: "sign_in_failed", entity: "session", summary: "Failed password sign-in attempt" });
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    // Self-healing migration: the first successful login against a legacy
    // unsalted sha256 hash upgrades it to salted scrypt in place.
    if (needsRehash) {
      await supabase
        .from("admin_credentials")
        .update({ password_hash: hashPassword(password) })
        .eq("id", 1);
    }

    // The password login is the owner's (admin_credentials row 1).
    const token = await issueAdminToken("admin");
    await logAudit(request, { role: "admin" }, { action: "signed_in", entity: "session", summary: "Signed in with password" });
    const response = NextResponse.json({ ok: true });
    response.cookies.set("admin_token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
      secure: process.env.NODE_ENV === "production",
    });
    return response;
  } catch (err) {
    console.error("Login route error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
