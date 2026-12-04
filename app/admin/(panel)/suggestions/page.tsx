import { Lightbulb, Inbox, Mail, Phone, TrendingUp } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-users";
import { getAdminClient } from "@/lib/supabase";
import { DAY, fmtDate, num, param, requestNow, timeAgo, withParams } from "@/lib/admin-format";
import { Badge, Card, CardHeader, Empty, Field, FilterBar, PageHeader, Pagination, StatTile, inputCls } from "@/components/admin/ui";
import DeleteButton from "@/components/admin/DeleteButton";
import ExportCsvButton from "@/components/admin/ExportCsvButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tool Suggestions" };

const PER_PAGE = 20;

type Suggestion = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  tool_name: string;
  description: string | null;
  created_at?: string | null;
};

/** Group near-identical requests ("PDF to Word", "pdf-to-word ") together. */
const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export default async function SuggestionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage("any");
  const sp = await searchParams;
  const q = param(sp, "q").toLowerCase();
  const page = Math.max(1, Number(param(sp, "page")) || 1);
  const now = requestNow();

  const admin = getAdminClient();
  let res = await admin.from("tool_suggestions").select("*").order("created_at", { ascending: false });
  // Fall back to unordered if the table has no created_at column.
  if (res.error) res = await admin.from("tool_suggestions").select("*");
  if (res.error) console.error("tool_suggestions load failed:", res.error.message);
  const all = (res.data ?? []) as Suggestion[];

  // Most requested tools
  const groups = new Map<string, { label: string; count: number }>();
  for (const s of all) {
    const key = normalise(s.tool_name);
    if (!key) continue;
    const g = groups.get(key) ?? { label: s.tool_name.trim(), count: 0 };
    g.count += 1;
    groups.set(key, g);
  }
  const top = [...groups.values()].sort((a, b) => b.count - a.count).slice(0, 8);
  const topMax = top[0]?.count || 1;
  const last7 = all.filter((s) => s.created_at && new Date(s.created_at).getTime() >= now - 7 * DAY).length;
  const withContact = all.filter((s) => s.email || s.phone).length;

  const list = q ? all.filter((s) => `${s.tool_name} ${s.description ?? ""} ${s.name} ${s.email ?? ""}`.toLowerCase().includes(q)) : all;
  const pageCount = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const rows = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="space-y-6">
      <PageHeader title="Tool suggestions" description="Ideas visitors submitted through the “Suggest a tool” form.">
        <ExportCsvButton
          filename={`tool-suggestions-${new Date(now).toISOString().slice(0, 10)}.csv`}
          headers={["Submitted (IST)", "Tool", "Description", "Name", "Email", "Phone"]}
          rows={list.map((s) => [fmtDate(s.created_at, true), s.tool_name, s.description, s.name, s.email, s.phone])}
        />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Total suggestions" period="All time" value={num(all.length)} icon={Inbox} />
        <StatTile label="This week" period="Last 7 days" value={num(last7)} icon={Lightbulb} />
        <StatTile label="Contactable" period="Left an email or phone" value={num(withContact)} icon={Mail} foot="You can follow up when you ship it" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <FilterBar action="/admin/suggestions" resetHref="/admin/suggestions" active={!!q}>
            <Field label="Search" grow>
              <input name="q" defaultValue={param(sp, "q")} placeholder="Tool, description, name or email…" className={inputCls} />
            </Field>
          </FilterBar>

          {rows.length === 0 ? (
            <Empty text={all.length ? "No suggestions match your search" : "No suggestions yet"} hint={all.length ? undefined : "Submissions from the Suggest a tool form will land here."} />
          ) : (
            <ul className="divide-y divide-gray-100">
              {rows.map((s) => {
                const count = groups.get(normalise(s.tool_name))?.count ?? 1;
                return (
                  <li key={s.id} className="flex gap-4 px-5 py-4">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                      <Lightbulb className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-gray-900">{s.tool_name}</p>
                        {count > 1 && <Badge tone="info">Requested {count}×</Badge>}
                      </div>
                      {s.description && <p className="mt-1 whitespace-pre-line text-sm text-gray-600">{s.description}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span className="font-medium text-gray-700">{s.name}</span>
                        {s.email && <a href={`mailto:${s.email}?subject=${encodeURIComponent(`Your PreppTools suggestion: ${s.tool_name}`)}`} className="inline-flex items-center gap-1 hover:text-blue-700"><Mail className="h-3.5 w-3.5" />{s.email}</a>}
                        {s.phone && <a href={`tel:${s.phone}`} className="inline-flex items-center gap-1 hover:text-blue-700"><Phone className="h-3.5 w-3.5" />{s.phone}</a>}
                        {s.created_at && <span title={fmtDate(s.created_at, true)}>{timeAgo(s.created_at, now)}</span>}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <DeleteButton id={s.id} title={s.tool_name} endpoint="/api/admin/suggestions" compact />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Pagination page={Math.min(page, pageCount)} pageCount={pageCount} total={list.length} perPage={PER_PAGE} hrefFor={(n) => withParams("/admin/suggestions", sp, { page: n })} />
        </Card>

        <Card className="self-start">
          <CardHeader title="Most requested" subtitle="Similar names grouped together" />
          {top.length === 0 ? <Empty text="Nothing yet" /> : (
            <ul className="space-y-4 px-5 py-4">
              {top.map((t) => (
                <li key={t.label}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-medium text-gray-800">{t.label}</p>
                    <p className="shrink-0 text-sm tabular-nums text-gray-900">{t.count}</p>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: `${(t.count / topMax) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {top.length > 0 && (
            <p className="flex items-center gap-1.5 border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
              <TrendingUp className="h-3.5 w-3.5" /> Build the top request next — demand is proven.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
