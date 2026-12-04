"use client";

// Shared selection + bulk-action building blocks for admin content lists.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Search, Trash2, X } from "lucide-react";

export type BulkKind = "posts" | "courses";
export type BulkAction = "publish" | "unpublish" | "delete";

export type ContentStatus = "published" | "draft" | "scheduled";
export const statusOf = (published: boolean, publishAt: string | null | undefined): ContentStatus =>
  published ? "published" : publishAt ? "scheduled" : "draft";

/** Selection state scoped to the currently visible ids. */
export function useSelection(visibleIds: string[]) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // Only count selections that are still visible (filters/search can hide rows).
  const visibleSelected = visibleIds.filter((id) => selected.has(id));
  const allChecked = visibleIds.length > 0 && visibleSelected.length === visibleIds.length;
  const someChecked = visibleSelected.length > 0 && !allChecked;

  return {
    selectedIds: visibleSelected,
    isSelected: (id: string) => selected.has(id),
    toggle: (id: string) =>
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    toggleAll: () =>
      setSelected((prev) => {
        const next = new Set(prev);
        if (allChecked) visibleIds.forEach((id) => next.delete(id));
        else visibleIds.forEach((id) => next.add(id));
        return next;
      }),
    clear: () => setSelected(new Set()),
    allChecked,
    someChecked,
  };
}

export function Checkbox({ checked, indeterminate = false, onChange, label }: {
  checked: boolean; indeterminate?: boolean; onChange: () => void; label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label={label}
      className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-blue-600"
    />
  );
}

/** POSTs to /api/admin/bulk. Returns an error message, or null on success. */
export async function runBulk(kind: BulkKind, action: BulkAction, ids: string[]): Promise<string | null> {
  try {
    const res = await fetch("/api/admin/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, action, ids }),
    });
    if (res.ok) return null;
    const data = await res.json().catch(() => ({}));
    return data.error ?? "Something went wrong. Please try again.";
  } catch {
    return "Network error. Please try again.";
  }
}

/** Hook wrapping runBulk with loading state, confirmation and a refresh. */
export function useBulkRunner(kind: BulkKind, onDone?: () => void) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null); // `${action}` or `${action}:${id}`

  async function run(action: BulkAction, ids: string[], opts: { busyKey?: string; confirmText?: string } = {}) {
    if (ids.length === 0) return;
    if (opts.confirmText && !confirm(opts.confirmText)) return;
    setBusy(opts.busyKey ?? action);
    const err = await runBulk(kind, action, ids);
    setBusy(null);
    if (err) {
      alert(err);
      return;
    }
    onDone?.();
    router.refresh();
  }
  return { busy, run };
}

export function BulkBar({ count, noun, busy, onAction, onClear }: {
  count: number; noun: string; busy: string | null; onAction: (a: BulkAction) => void; onClear: () => void;
}) {
  if (count === 0) return null;
  const btn = "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50";
  const spin = (a: BulkAction) => busy === a;
  return (
    <div className="sticky top-16 z-10 flex flex-wrap items-center gap-2 border-b border-blue-100 bg-blue-50/95 px-5 py-2.5 backdrop-blur" role="region" aria-label="Bulk actions">
      <p className="mr-2 text-sm font-medium text-blue-900">
        {count} {noun}{count === 1 ? "" : "s"} selected
      </p>
      <button type="button" disabled={!!busy} onClick={() => onAction("publish")} className={`${btn} bg-blue-600 text-white hover:bg-blue-700`}>
        {spin("publish") ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />} Publish
      </button>
      <button type="button" disabled={!!busy} onClick={() => onAction("unpublish")} className={`${btn} border border-gray-200 bg-white text-gray-700 hover:bg-gray-50`}>
        {spin("unpublish") ? <Loader2 className="h-4 w-4 animate-spin" /> : <EyeOff className="h-4 w-4" />} Unpublish
      </button>
      <button type="button" disabled={!!busy} onClick={() => onAction("delete")} className={`${btn} border border-red-200 bg-white text-red-600 hover:bg-red-50`}>
        {spin("delete") ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete
      </button>
      <button type="button" onClick={onClear} className={`${btn} ml-auto text-blue-800 hover:bg-blue-100`}>
        <X className="h-4 w-4" /> Clear
      </button>
    </div>
  );
}

export type StatusTab = "all" | ContentStatus;

export function ListToolbar({ tab, onTab, counts, query, onQuery, placeholder }: {
  tab: StatusTab; onTab: (t: StatusTab) => void; counts: Record<StatusTab, number>;
  query: string; onQuery: (q: string) => void; placeholder: string;
}) {
  const tabs: { key: StatusTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "published", label: "Published" },
    { key: "draft", label: "Drafts" },
    { key: "scheduled", label: "Scheduled" },
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-3">
      <div role="tablist" aria-label="Filter by status" className="inline-flex rounded-lg bg-gray-100 p-0.5">
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTab(t.key)}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${active ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"}`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${active ? "bg-gray-100 text-gray-700" : "bg-gray-200/70 text-gray-500"}`}>{counts[t.key]}</span>
            </button>
          );
        })}
      </div>
      <label className="relative w-full sm:w-64">
        <span className="sr-only">Search</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </label>
    </div>
  );
}

/** Confirmation text for a bulk action. */
export function bulkConfirm(action: BulkAction, count: number, noun: string, extra = "") {
  const n = `${count} ${noun}${count === 1 ? "" : "s"}`;
  if (action === "delete") return `Delete ${n}?${extra}\n\nThis cannot be undone.`;
  if (action === "publish") return `Publish ${n} now? Any pending schedules are cancelled.`;
  return `Unpublish ${n}? They'll be hidden from the site.`;
}
