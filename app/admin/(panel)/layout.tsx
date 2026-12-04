import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminClient } from "@/lib/supabase";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  // Middleware checks the cookie signature; this also catches revoked editors.
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const admin = getAdminClient();
  const [{ count }] = await Promise.all([
    admin.from("questions").select("*", { count: "exact", head: true }).eq("is_answered", false),
    // Fallback for scheduled posts/courses when pg_cron isn't running.
    // Errors (e.g. migration not run yet) are ignored.
    admin.rpc("publish_scheduled").then(() => null, () => null),
  ]);

  return (
    <AdminShell pendingQa={count ?? 0} role={session.role} email={session.email ?? null}>
      {children}
    </AdminShell>
  );
}
