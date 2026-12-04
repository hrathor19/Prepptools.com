import { requireAdminPage } from "@/lib/admin-users";
import { getAdminClient } from "@/lib/supabase";
import { fmtDate, num, param, requestNow, timeAgo, withParams } from "@/lib/admin-format";
import { Badge, Card, Empty, Field, FilterBar, MigrationNotice, PageHeader, Pagination, Table, inputCls, isMissingSchema } from "@/components/admin/ui";
import ExportCsvButton from "@/components/admin/ExportCsvButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Audit log" };

const PER_PAGE = 50;
const EXPORT_CAP = 5000;

const ENTITIES = ["post", "course", "category", "question", "suggestion", "coupon", "order", "media", "team", "session"];
const ACTIONS = ["created", "updated", "deleted", "published", "unpublished", "answered", "refunded", "signed_in", "sign_in_failed"];

type Entry = {
  id: number; created_at: string; actor: string; actor_role: string | null; action: string;
  entity: string; entity_id: string | null; summary: string; ip: string | null;
};

function actionTone(action: string) {
  if (/deleted|refunded|failed/.test(action)) return "danger" as const;
  if (/created|published|answered/.test(action)) return "success" as const;
  if (/signed_in/.test(action)) return "info" as const;
  return "neutral" as const;
}

const label = (s: string) => s.replace(/_/g, " ");

export default async function AuditPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const entity = param(sp, "entity");
  const action = param(sp, "action");
  const actor = param(sp, "actor");
  const q = param(sp, "q");
  const page = Math.max(1, Number(param(sp, "page")) || 1);
  const now = requestNow();
  const admin = getAdminClient();

  // Escape PostgREST ilike wildcards in user input.
  const like = (s: string) => `%${s.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
  const filtered = () => {
    let query = admin.from("admin_audit_log").select("*", { count: "exact" });
    if (entity) query = query.eq("entity", entity);
    if (action) query = query.eq("action", action);
    if (actor) query = query.ilike("actor", like(actor));
    if (q) query = query.ilike("summary", like(q));
    return query.order("created_at", { ascending: false });
  };

  const [pageRes, exportRes] = await Promise.all([
    filtered().range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    filtered().range(0, EXPORT_CAP - 1),
  ]);

  if (isMissingSchema(pageRes.error)) {
    return (
      <div className="space-y-6">
        <PageHeader title="Audit log" description="Who changed what in the admin panel, and when." />
        <MigrationNotice feature="the audit log" />
      </div>
    );
  }
  if (pageRes.error) console.error("audit log load failed:", pageRes.error.message);

  const rows = (pageRes.data ?? []) as Entry[];
  const total = pageRes.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));
  const exportRows = (exportRes.data ?? []) as Entry[];
  const active = !!(entity || action || actor || q);

  return (
    <div className="space-y-6">
      <PageHeader title="Audit log" description="Who changed what in the admin panel, and when. Entries can't be edited or deleted from here.">
        <ExportCsvButton
          filename={`audit-log-${new Date(now).toISOString().slice(0, 10)}.csv`}
          headers={["When (IST)", "Who", "Role", "Action", "Entity", "Entity ID", "Summary", "IP"]}
          rows={exportRows.map((e) => [fmtDate(e.created_at, true), e.actor, e.actor_role, e.action, e.entity, e.entity_id, e.summary, e.ip])}
          disabled={exportRows.length === 0}
        />
      </PageHeader>

      <Card>
        <FilterBar action="/admin/audit" resetHref="/admin/audit" active={active}>
          <Field label="Search" grow>
            <input name="q" defaultValue={q} placeholder="Search summaries…" className={inputCls} />
          </Field>
          <Field label="Who">
            <input name="actor" defaultValue={actor} placeholder="Email" className={`${inputCls} w-44`} />
          </Field>
          <Field label="Area">
            <select name="entity" defaultValue={entity} className={inputCls}>
              <option value="">Everything</option>
              {ENTITIES.map((e) => <option key={e} value={e}>{label(e)}</option>)}
            </select>
          </Field>
          <Field label="Action">
            <select name="action" defaultValue={action} className={inputCls}>
              <option value="">Any action</option>
              {ACTIONS.map((a) => <option key={a} value={a}>{label(a)}</option>)}
            </select>
          </Field>
        </FilterBar>

        {rows.length === 0 ? (
          <Empty text={active ? "No entries match these filters" : "No activity recorded yet"} hint={active ? undefined : "Changes made in the panel will appear here."} />
        ) : (
          <Table head={[{ label: "When" }, { label: "Who" }, { label: "Action" }, { label: "Summary" }, { label: "IP" }]}>
            {rows.map((e) => (
              <tr key={e.id} className="align-top hover:bg-gray-50/70">
                <td className="whitespace-nowrap px-5 py-3 text-gray-500" title={fmtDate(e.created_at, true)}>{timeAgo(e.created_at, now)}</td>
                <td className="px-5 py-3">
                  <p className="max-w-[220px] truncate font-medium text-gray-900" title={e.actor}>{e.actor}</p>
                  {e.actor_role && <Badge tone={e.actor_role === "admin" ? "info" : "neutral"}>{e.actor_role === "admin" ? "Owner" : "Editor"}</Badge>}
                </td>
                <td className="whitespace-nowrap px-5 py-3">
                  <Badge tone={actionTone(e.action)}>{label(e.action)}</Badge>
                  <p className="mt-1 text-xs text-gray-400">{label(e.entity)}</p>
                </td>
                <td className="px-5 py-3"><p className="max-w-[480px] text-gray-700">{e.summary}</p></td>
                <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-gray-500">{e.ip ?? "—"}</td>
              </tr>
            ))}
          </Table>
        )}
        <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} total={total} perPage={PER_PAGE} hrefFor={(n) => withParams("/admin/audit", sp, { page: n })} />
      </Card>

      {total > EXPORT_CAP && <p className="text-xs text-gray-500">CSV export includes the newest {num(EXPORT_CAP)} matching entries.</p>}
    </div>
  );
}
