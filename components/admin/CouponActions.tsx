"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check, Loader2, Pause, Play, Trash2 } from "lucide-react";

const btn = "inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); }}
      className="text-gray-400 hover:text-gray-700" aria-label={`Copy ${code}`} title="Copy code"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

export default function CouponActions({ id, code, active, used }: { id: string; code: string; active: boolean; used: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"toggle" | "delete" | null>(null);

  async function toggle() {
    setBusy("toggle");
    const res = await fetch(`/api/admin/coupons/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !active }),
    });
    setBusy(null);
    if (!res.ok) { alert("Could not update the coupon."); return; }
    router.refresh();
  }

  async function remove() {
    const note = used ? `\n\nIt has been used ${used} time${used === 1 ? "" : "s"}; those orders keep the code in their history.` : "";
    if (!confirm(`Delete coupon ${code}?${note}\n\nPausing keeps it for reporting; deleting can't be undone.`)) return;
    setBusy("delete");
    const res = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    setBusy(null);
    if (!res.ok) { alert("Delete failed. Please try again."); return; }
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      <button onClick={toggle} disabled={!!busy} className={btn}>
        {busy === "toggle" ? <Loader2 className="h-3 w-3 animate-spin" /> : active ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
        {active ? "Pause" : "Resume"}
      </button>
      <button onClick={remove} disabled={!!busy} className={`${btn} hover:border-red-200 hover:bg-red-50 hover:text-red-600`} aria-label={`Delete ${code}`} title="Delete">
        {busy === "delete" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
      </button>
    </div>
  );
}
