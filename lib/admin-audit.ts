import { getAdminClient } from "@/lib/supabase";
import { getClientIp } from "@/lib/rate-limit";
import type { AdminSession } from "@/lib/admin-auth";
import { ROLE_LABEL } from "@/lib/admin-roles";

export type AuditEntity =
  | "post" | "course" | "category" | "question" | "suggestion" | "coupon"
  | "order" | "media" | "team" | "session";

export type AuditEntry = {
  action: string; // e.g. "created", "updated", "deleted", "published", "refunded", "signed_in"
  entity: AuditEntity;
  entityId?: string | number | null;
  summary: string; // human-readable, e.g. `Deleted post "How to negotiate salary"`
  meta?: Record<string, unknown>;
};

/**
 * Records an admin action in admin_audit_log. Never throws: an audit failure
 * (e.g. the migration hasn't been run yet) must not break the action itself.
 */
export async function logAudit(request: Request | null, actor: AdminSession | string, entry: AuditEntry): Promise<void> {
  try {
    const { error } = await getAdminClient().from("admin_audit_log").insert({
      actor: typeof actor === "string" ? actor : actor.email || (actor.role === "admin" ? "Owner" : ROLE_LABEL[actor.role]),
      actor_role: typeof actor === "string" ? null : actor.role,
      action: entry.action,
      entity: entry.entity,
      entity_id: entry.entityId == null ? null : String(entry.entityId),
      summary: entry.summary.slice(0, 500),
      ip: request ? getClientIp(request) : null,
      meta: entry.meta ?? null,
    });
    if (error && !/admin_audit_log/.test(error.message)) console.error("audit log insert failed:", error.message);
  } catch (err) {
    console.error("audit log error:", err);
  }
}
