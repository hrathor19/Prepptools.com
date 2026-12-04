"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, Pencil } from "lucide-react";
import { fmtDate, inr } from "@/lib/admin-format";
import { Badge, Empty, Status } from "@/components/admin/ui";
import DeleteButton from "@/components/admin/DeleteButton";
import {
  BulkBar, Checkbox, ListToolbar, bulkConfirm, statusOf, useBulkRunner, useSelection, type StatusTab,
} from "@/components/admin/BulkSelect";

export type CourseRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number; // paise
  category: string;
  is_published: boolean;
  is_free: boolean;
  created_at: string;
  preview_image_url: string | null;
  publish_at: string | null;
  sales: number;
};

export default function CoursesTable({ courses }: { courses: CourseRow[] }) {
  const [tab, setTab] = useState<StatusTab>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const c: Record<StatusTab, number> = { all: courses.length, published: 0, draft: 0, scheduled: 0 };
    for (const s of courses) c[statusOf(s.is_published, s.publish_at)] += 1;
    return c;
  }, [courses]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((s) => {
      if (tab !== "all" && statusOf(s.is_published, s.publish_at) !== tab) return false;
      if (!q) return true;
      return `${s.title} ${s.slug} ${s.category} ${s.description}`.toLowerCase().includes(q);
    });
  }, [courses, tab, query]);

  const sel = useSelection(visible.map((s) => s.id));
  const { busy, run } = useBulkRunner("courses", sel.clear);

  const th = "whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500";

  const confirmFor = (a: "publish" | "unpublish" | "delete") => {
    const n = sel.selectedIds.length;
    const sold = courses.filter((c) => sel.selectedIds.includes(c.id) && c.sales > 0).length;
    const extra = a === "delete"
      ? `\n\nTheir PDFs are deleted too.${sold ? ` ${sold} of them ha${sold === 1 ? "s" : "ve"} paying customers who will lose access.` : ""}`
      : "";
    return bulkConfirm(a, n, "course", extra);
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <ListToolbar tab={tab} onTab={setTab} counts={counts} query={query} onQuery={setQuery} placeholder="Search title, category…" />
      <BulkBar
        count={sel.selectedIds.length}
        noun="course"
        busy={busy}
        onClear={sel.clear}
        onAction={(a) => run(a, sel.selectedIds, { confirmText: confirmFor(a) })}
      />

      {visible.length === 0 ? (
        <Empty
          text={courses.length === 0 ? "No courses yet" : "No courses match"}
          hint={courses.length === 0 ? "Add your first course with “New course”." : "Try another tab or search term."}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/60">
              <tr>
                <th scope="col" className="w-10 py-2.5 pl-5 pr-2">
                  <Checkbox checked={sel.allChecked} indeterminate={sel.someChecked} onChange={sel.toggleAll} label="Select all visible courses" />
                </th>
                <th scope="col" className={th}>Course</th>
                <th scope="col" className={`${th} hidden sm:table-cell`}>Category</th>
                <th scope="col" className={`${th} text-right`}>Price</th>
                <th scope="col" className={`${th} hidden text-right md:table-cell`}>Sales</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={`${th} pr-5 text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visible.map((s) => {
                const status = statusOf(s.is_published, s.publish_at);
                const checked = sel.isSelected(s.id);
                return (
                  <tr key={s.id} className={checked ? "bg-blue-50/40" : "hover:bg-gray-50/70"}>
                    <td className="py-3 pl-5 pr-2">
                      <Checkbox checked={checked} onChange={() => sel.toggle(s.id)} label={`Select ${s.title}`} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {s.preview_image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element -- Supabase storage URL
                          <img src={s.preview_image_url} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                            <FileText className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <Link href={`/admin/cheatsheets/${s.id}/edit`} className="block max-w-xs truncate font-medium text-gray-900 hover:text-blue-700">
                            {s.title}
                          </Link>
                          <p className="max-w-xs truncate text-xs text-gray-400">{s.description || `Added ${fmtDate(s.created_at)}`}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell"><Badge>{s.category || "General"}</Badge></td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                      {s.is_free ? <Badge tone="success">Free</Badge> : <span className="font-medium text-gray-900">{inr(s.price)}</span>}
                    </td>
                    <td className="hidden px-4 py-3 text-right tabular-nums text-gray-500 md:table-cell">{s.sales}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {status === "scheduled" ? (
                        <Badge tone="info" dot>Scheduled · {fmtDate(s.publish_at, true)}</Badge>
                      ) : (
                        <button
                          type="button"
                          disabled={!!busy}
                          onClick={() => run(s.is_published ? "unpublish" : "publish", [s.id], {
                            busyKey: `row:${s.id}`,
                            confirmText: s.is_published && s.sales > 0 ? `Unpublish “${s.title}”? It has ${s.sales} sale${s.sales === 1 ? "" : "s"}; buyers can't open it while it's unpublished.` : undefined,
                          })}
                          title={s.is_published ? "Click to unpublish" : "Click to publish"}
                          className="rounded-full disabled:opacity-50"
                        >
                          <Status live={s.is_published} />
                        </button>
                      )}
                    </td>
                    <td className="py-3 pl-4 pr-5">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/courses/${s.slug}`} target="_blank" title="Preview" aria-label={`Preview ${s.title}`}
                          className="flex items-center rounded-lg border border-gray-200 px-2.5 py-1.5 text-gray-500 hover:border-gray-300 hover:text-gray-700">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <Link href={`/admin/cheatsheets/${s.id}/edit`}
                          className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50">
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <DeleteButton id={s.id} title={s.title} endpoint="/api/cheatsheets-admin" compact />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
