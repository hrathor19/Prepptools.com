// Edge-safe role definitions shared by middleware, server pages and API routes.

export type AdminRole = "admin" | "editor";

export const ROLE_LABEL: Record<AdminRole, string> = { admin: "Admin", editor: "Editor" };

/**
 * Pages only the owner (admin) may open. Editors can write and manage content
 * but never see revenue, customer data, payments or panel settings.
 */
export const ADMIN_ONLY_PREFIXES = [
  "/admin/orders",
  "/admin/users",
  "/admin/coupons",
  "/admin/payments",
  "/admin/analytics",
  "/admin/audit",
  "/admin/team",
];

export function canAccessPath(role: AdminRole, pathname: string): boolean {
  if (role === "admin") return true;
  return !ADMIN_ONLY_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
}
