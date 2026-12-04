import { Check, X, Crown } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-users";
import { ownerEmails } from "@/lib/admin-auth";
import { getAdminClient } from "@/lib/supabase";
import { fmtDate } from "@/lib/admin-format";
import { Avatar, Badge, Card, CardHeader, Empty, MigrationNotice, PageHeader, isMissingSchema } from "@/components/admin/ui";
import { AddEditorForm, RemoveEditorButton } from "@/components/admin/TeamManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team" };

const CAN = ["Blog posts", "Courses", "Categories", "Media library", "SEO checks", "Q&A", "Reviews", "Tool suggestions"];
const CANNOT = ["Orders & revenue", "Payments & refunds", "Coupons", "Users", "Analytics", "Audit log", "Team"];

export default async function TeamPage() {
  const session = await requireAdminPage();
  const owners = ownerEmails();
  const res = await getAdminClient().from("admin_team").select("email, role, added_by, created_at").order("created_at", { ascending: false });
  const missing = isMissingSchema(res.error);
  const editors = (res.data ?? []) as { email: string; role: string; added_by: string | null; created_at: string }[];

  return (
    <div className="space-y-6">
      <PageHeader title="Team" description="Give writers access to manage content without seeing revenue or customer data." />
      {missing && <MigrationNotice feature="team access" />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Owners" subtitle="Full access. Set with the ADMIN_ALLOWED_EMAILS environment variable." />
            <ul className="divide-y divide-gray-100">
              {owners.map((e) => (
                <li key={e} className="flex items-center gap-3 px-5 py-3">
                  <Avatar label={e} />
                  <p className="min-w-0 flex-1 truncate text-sm font-medium text-gray-900">{e}</p>
                  {session.email === e && <Badge>You</Badge>}
                  <Badge tone="info"><Crown className="h-3 w-3" />Owner</Badge>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Editors" subtitle={`${editors.length} editor${editors.length === 1 ? "" : "s"}`} />
            {!missing && <AddEditorForm />}
            {editors.length === 0 ? (
              <Empty text="No editors yet" hint="Add a Google account above to give someone content access." />
            ) : (
              <ul className="divide-y divide-gray-100">
                {editors.map((e) => (
                  <li key={e.email} className="flex items-center gap-3 px-5 py-3">
                    <Avatar label={e.email} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">{e.email}</p>
                      <p className="text-xs text-gray-500">Added {fmtDate(e.created_at)}{e.added_by ? ` by ${e.added_by}` : ""}</p>
                    </div>
                    <Badge>Editor</Badge>
                    <RemoveEditorButton email={e.email} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="self-start">
          <CardHeader title="What editors can do" />
          <div className="space-y-4 px-5 py-4">
            <ul className="space-y-1.5">
              {CAN.map((c) => (
                <li key={c} className="flex items-center gap-2 text-sm text-gray-700"><Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />{c}</li>
              ))}
            </ul>
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Owner only</p>
              <ul className="space-y-1.5">
                {CANNOT.map((c) => (
                  <li key={c} className="flex items-center gap-2 text-sm text-gray-500"><X className="h-4 w-4 text-gray-400" aria-hidden="true" />{c}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">Removing an editor ends their access on their next click, even if they&apos;re signed in.</p>
        </Card>
      </div>
    </div>
  );
}
