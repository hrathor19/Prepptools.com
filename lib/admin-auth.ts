import { cache } from "react";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAdminToken, readAdminToken } from "@/lib/admin-token";
import type { AdminRole } from "@/lib/admin-roles";
import { getAdminClient } from "@/lib/supabase";

export type AdminSession = {
  role: AdminRole;
  /** Email of the signed-in person; absent for the legacy password login. */
  email?: string;
};

/** Owner Google accounts. Set ADMIN_ALLOWED_EMAILS="a@gmail.com,b@gmail.com". */
export function ownerEmails(): string[] {
  return (process.env.ADMIN_ALLOWED_EMAILS ?? "hrathor19@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** Editors added on the Team page (admin_team table). Empty if the table doesn't exist yet. */
export async function editorEmails(): Promise<string[]> {
  const { data, error } = await getAdminClient().from("admin_team").select("email").eq("role", "editor");
  if (error) return [];
  return (data ?? []).map((r: { email: string }) => r.email.toLowerCase());
}

/** Which panel role (if any) a Google account gets. */
export async function roleForEmail(email: string): Promise<AdminRole | null> {
  const e = email.trim().toLowerCase();
  if (ownerEmails().includes(e)) return "admin";
  if ((await editorEmails()).includes(e)) return "editor";
  return null;
}

/**
 * The signed-in panel user, or null. Fails closed: without ADMIN_SECRET no
 * cookie can authenticate. Cached per request.
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return null;
  const token = (await cookies()).get("admin_token")?.value;
  const claims = await readAdminToken(token, secret);
  if (!claims) return null;
  if (claims.role === "editor") {
    // Editor sessions are revocable: removing someone on the Team page ends
    // their access on the next request, not when the cookie expires.
    if (!claims.sub || !(await editorEmails()).includes(claims.sub)) return null;
  }
  return { role: claims.role, email: claims.sub };
});

/** Any signed-in panel user (admin or editor). */
export async function isAdminAuthenticated() {
  return (await getAdminSession()) !== null;
}

/**
 * Route-handler guard. Returns the session, or a 401/403 response to return as-is.
 *   const auth = await requireApiRole("admin"); if (auth instanceof NextResponse) return auth;
 */
export async function requireApiRole(role: AdminRole | "any" = "any"): Promise<AdminSession | NextResponse> {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (role === "admin" && session.role !== "admin") {
    return NextResponse.json({ error: "Only the account owner can do this." }, { status: 403 });
  }
  return session;
}

// Throws if ADMIN_SECRET is missing so login/verify routes can never issue a
// cookie that the fail-closed check above would silently reject anyway.
export function requireAdminSecret(): string {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) throw new Error("ADMIN_SECRET is not configured");
  return secret;
}

// Issues a signed, expiring session token — never the raw secret itself —
// so a leaked cookie can't be replayed indefinitely.
export async function issueAdminToken(role: AdminRole = "admin", email?: string): Promise<string> {
  return createAdminToken(requireAdminSecret(), { role, sub: email?.toLowerCase() });
}
