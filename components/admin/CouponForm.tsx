"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Shuffle, X } from "lucide-react";
import { generateCode } from "@/lib/coupons";

const input =
  "h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

export default function CouponForm({ courses, defaultOpen }: { courses: { id: string; title: string }[]; defaultOpen: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("");
  const [cheatsheetId, setCheatsheetId] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setCode(""); setKind("percent"); setValue(""); setCheatsheetId(""); setMaxUses(""); setExpiresAt(""); setDescription(""); setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code, kind, value, cheatsheetId, maxUses, description,
        // End of the chosen day, local time.
        expiresAt: expiresAt ? new Date(`${expiresAt}T23:59:59`).toISOString() : "",
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setError(data.error ?? "Could not create the coupon."); return; }
    reset();
    setOpen(false);
    router.replace("/admin/coupons");
    router.refresh();
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
        <Plus className="h-4 w-4" /> New coupon
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-gray-900/40 px-4 py-16" role="dialog" aria-modal="true" aria-labelledby="coupon-title">
      <form onSubmit={submit} className="w-full max-w-lg rounded-xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 id="coupon-title" className="text-base font-semibold text-gray-900">New coupon</h2>
          <button type="button" onClick={() => { setOpen(false); router.replace("/admin/coupons"); }} aria-label="Close" className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-600">Code</span>
            <div className="flex gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))}
                required minLength={3} maxLength={32} placeholder="DIWALI25" className={`${input} font-mono uppercase`} autoFocus />
              <button type="button" onClick={() => setCode(generateCode())}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50">
                <Shuffle className="h-3.5 w-3.5" /> Generate
              </button>
            </div>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600">Discount type</span>
              <select value={kind} onChange={(e) => setKind(e.target.value as "percent" | "fixed")} className={input}>
                <option value="percent">Percentage</option>
                <option value="fixed">Fixed amount (₹)</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600">{kind === "percent" ? "Percent off" : "Amount off (₹)"}</span>
              <input type="number" value={value} onChange={(e) => setValue(e.target.value)} required
                min={1} max={kind === "percent" ? 100 : undefined} step={kind === "percent" ? 1 : "0.01"}
                placeholder={kind === "percent" ? "20" : "100"} className={input} />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-600">Applies to</span>
            <select value={cheatsheetId} onChange={(e) => setCheatsheetId(e.target.value)} className={input}>
              <option value="">All courses</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600">Usage limit <span className="font-normal text-gray-400">(optional)</span></span>
              <input type="number" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} min={1} step={1} placeholder="Unlimited" className={input} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-600">Expires on <span className="font-normal text-gray-400">(optional)</span></span>
              <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className={input} />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-600">Internal note <span className="font-normal text-gray-400">(optional)</span></span>
            <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} placeholder="e.g. Instagram giveaway, Oct 2026" className={input} />
          </label>

          {kind === "percent" && value === "100" && (
            <p className="text-xs text-amber-700">100% off gives the course away free: buyers skip Razorpay entirely.</p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">
          <button type="button" onClick={() => { setOpen(false); router.replace("/admin/coupons"); }} className="rounded-lg px-3.5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100">Cancel</button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Create coupon
          </button>
        </div>
      </form>
    </div>
  );
}
