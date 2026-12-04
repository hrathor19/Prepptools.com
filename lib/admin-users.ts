import { redirect } from "next/navigation";
import { getAdminSession, type AdminSession } from "./admin-auth";
import type { AdminRole } from "./admin-roles";
import { getAdminClient } from "./supabase";

/**
 * Defence in depth for admin pages. Middleware already guards /admin/*; this
 * makes each page safe on its own. Pages showing revenue, customer data or
 * settings pass "admin" so editors are bounced back to the dashboard.
 */
export async function requireAdminPage(role: AdminRole | "any" = "admin"): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if (role === "admin" && session.role !== "admin") redirect("/admin?denied=1");
  return session;
}

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  provider: string;
  createdAt: string;
  lastSignInAt: string | null;
  emailConfirmed: boolean;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toAdminUser(u: any): AdminUser {
  const meta = u.user_metadata ?? {};
  return {
    id: u.id,
    email: u.email ?? "",
    name: meta.full_name || meta.name || "",
    avatar: meta.avatar_url || meta.picture || null,
    provider: u.app_metadata?.provider ?? "email",
    createdAt: u.created_at,
    lastSignInAt: u.last_sign_in_at ?? null,
    emailConfirmed: !!u.email_confirmed_at,
  };
}

const PER_PAGE = 1000;
const MAX_PAGES = 20; // 20k users; move to a DB view/RPC before outgrowing this.

/** All auth users, newest first. */
export async function getAllAuthUsers(): Promise<AdminUser[]> {
  const admin = getAdminClient();
  const users: AdminUser[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: PER_PAGE });
    if (error) {
      console.error("listUsers failed:", error.message);
      break;
    }
    users.push(...data.users.map(toAdminUser));
    if (data.users.length < PER_PAGE) break;
  }
  return users.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getAuthUser(id: string): Promise<AdminUser | null> {
  const { data, error } = await getAdminClient().auth.admin.getUserById(id);
  if (error || !data.user) return null;
  return toAdminUser(data.user);
}

/** Label for display: name, else email, else short id. */
export const userLabel = (u: AdminUser | undefined, fallbackId?: string) =>
  u ? u.name || u.email || u.id.slice(0, 8) : fallbackId ? `Deleted user (${fallbackId.slice(0, 8)})` : "Unknown";
