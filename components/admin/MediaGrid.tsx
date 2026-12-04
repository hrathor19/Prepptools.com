"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, ExternalLink, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { Badge } from "@/components/admin/ui";
import { fmtDate } from "@/lib/admin-format";

export type GridFile = {
  path: string;
  name: string;
  size: string;
  createdAt: string | null;
  url: string | null;
  isImage: boolean;
  usage: { kind: "post" | "course"; id: string; title: string; field: string }[];
};

const editHref = (u: GridFile["usage"][number]) => (u.kind === "post" ? `/admin/posts/${u.id}/edit` : `/admin/cheatsheets/${u.id}/edit`);

export function UploadImageButton() {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      alert(data.error ?? "Upload failed");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={busy}
        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload image
      </button>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={onFile} />
    </>
  );
}

export default function MediaGrid({ bucket, files }: { bucket: string; files: GridFile[] }) {
  const router = useRouter();
  const [copied, setCopied] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      setTimeout(() => setCopied((c) => (c === url ? null : c)), 1500);
    } catch {
      prompt("Copy this URL:", url);
    }
  }

  async function remove(f: GridFile) {
    if (!confirm(`Delete “${f.name}”?\n\nThis cannot be undone.`)) return;
    let force = false;
    if (f.usage.length > 0) {
      const list = f.usage.map((u) => `• ${u.title} (${u.field})`).join("\n");
      if (!confirm(`This file is still used by:\n${list}\n\nDeleting it will break those images/downloads. Delete anyway?`)) return;
      force = true;
    }
    setDeleting(f.path);
    const res = await fetch("/api/admin/media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bucket, path: f.path, force }),
    });
    setDeleting(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Delete failed");
      return;
    }
    router.refresh();
  }

  return (
    <ul className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {files.map((f) => (
        <li key={f.path} className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="relative flex aspect-[16/10] items-center justify-center bg-gray-50">
            {f.isImage && f.url ? (
              // eslint-disable-next-line @next/next/no-img-element -- Supabase public storage URL
              <img src={f.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            ) : (
              <FileText className="h-10 w-10 text-gray-300" />
            )}
            <span className="absolute left-2 top-2">
              {f.usage.length > 0 ? <Badge tone="success" dot>In use</Badge> : <Badge tone="warning" dot>Unused</Badge>}
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-2 p-3">
            <div className="min-w-0">
              <p className="truncate font-mono text-xs text-gray-900" title={f.path}>{f.path}</p>
              <p className="text-xs text-gray-500">{f.size} · {fmtDate(f.createdAt)}</p>
            </div>
            {f.usage.length > 0 && (
              <ul className="space-y-0.5">
                {f.usage.slice(0, 3).map((u) => (
                  <li key={`${u.kind}-${u.id}-${u.field}`} className="truncate text-xs text-gray-600">
                    <span className="text-gray-400">{u.field}:</span>{" "}
                    <Link href={editHref(u)} className="hover:text-blue-700">{u.title}</Link>
                  </li>
                ))}
                {f.usage.length > 3 && <li className="text-xs text-gray-400">+{f.usage.length - 3} more</li>}
              </ul>
            )}
            <div className="mt-auto flex items-center gap-2 pt-1">
              {f.url ? (
                <button type="button" onClick={() => copy(f.url!)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                  {copied === f.url ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied === f.url ? "Copied" : "Copy URL"}
                </button>
              ) : (
                <a href={`/api/admin/media/signed?path=${encodeURIComponent(f.path)}`} target="_blank" rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                  <ExternalLink className="h-3.5 w-3.5" /> Open PDF
                </a>
              )}
              <button type="button" onClick={() => remove(f)} disabled={deleting === f.path}
                aria-label={`Delete ${f.name}`} title="Delete"
                className="inline-flex items-center rounded-lg border border-red-200 px-2.5 py-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50">
                {deleting === f.path ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
