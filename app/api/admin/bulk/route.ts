import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminClient } from "@/lib/supabase";
import { requireApiRole } from "@/lib/admin-auth";
import { logAudit } from "@/lib/admin-audit";
import { withOptionalColumns } from "@/lib/schedule";
import { notifyIndexNow } from "@/lib/indexnow";

const KINDS = {
  posts: { table: "blog_posts", flag: "published", entity: "post", noun: "post", path: "/blog" },
  courses: { table: "cheatsheets", flag: "is_published", entity: "course", noun: "course", path: "/courses" },
} as const;
const ACTIONS = ["publish", "unpublish", "delete"] as const;
type Action = (typeof ACTIONS)[number];
const MAX_IDS = 200;

export async function POST(request: NextRequest) {
  const auth = await requireApiRole();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => null);
  const kind = body?.kind as keyof typeof KINDS;
  const action = body?.action as Action;
  const ids: unknown = body?.ids;

  if (!(kind in KINDS)) return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
  if (!ACTIONS.includes(action)) return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_IDS || !ids.every((id) => typeof id === "string" && id.length > 0 && id.length <= 64)) {
    return NextResponse.json({ error: `Select between 1 and ${MAX_IDS} items` }, { status: 400 });
  }
  const uniqueIds = [...new Set(ids as string[])];

  const cfg = KINDS[kind];
  const admin = getAdminClient();

  const { data: rows, error: loadError } = await admin
    .from(cfg.table)
    .select(kind === "courses" ? "id, title, slug, pdf_path" : "id, title, slug")
    .in("id", uniqueIds);
  if (loadError) return NextResponse.json({ error: loadError.message }, { status: 400 });
  const found = (rows ?? []) as unknown as { id: string; title: string; slug: string; pdf_path?: string | null }[];
  if (found.length === 0) return NextResponse.json({ error: "Nothing found to update" }, { status: 404 });
  const foundIds = found.map((r) => r.id);

  if (action === "delete") {
    const { error } = await admin.from(cfg.table).delete().in("id", foundIds);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    if (kind === "courses") {
      const pdfs = found.map((r) => r.pdf_path).filter((p): p is string => !!p);
      if (pdfs.length) {
        const { error: storageError } = await admin.storage.from("cheatsheets").remove(pdfs);
        if (storageError) console.error("bulk delete: PDF cleanup failed:", storageError.message);
      }
    }
  } else {
    const publish = action === "publish";
    // Publishing or unpublishing by hand always cancels any pending schedule.
    const { error } = await withOptionalColumns({ [cfg.flag]: publish, publish_at: null }, ["publish_at"], (r) =>
      admin.from(cfg.table).update(r).in("id", foundIds),
    );
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const n = found.length;
  const verb = action === "delete" ? "Deleted" : action === "publish" ? "Published" : "Unpublished";
  const titles = found.slice(0, 5).map((r) => `“${r.title}”`).join(", ") + (n > 5 ? ` and ${n - 5} more` : "");
  await logAudit(request, auth, {
    action: action === "delete" ? "deleted" : `${action}ed`,
    entity: cfg.entity,
    entityId: n === 1 ? foundIds[0] : null,
    summary: `${verb} ${n} ${cfg.noun}${n === 1 ? "" : "s"}: ${titles}${action === "delete" && kind === "courses" ? " (and their PDFs)" : ""}`,
    meta: { ids: foundIds, bulk: n > 1 },
  });

  revalidatePath(cfg.path, "layout");
  notifyIndexNow([...found.map((r) => `${cfg.path}/${r.slug}`), cfg.path]);
  return NextResponse.json({ ok: true, count: n });
}
