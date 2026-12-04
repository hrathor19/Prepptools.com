"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Undo2 } from "lucide-react";

/** `amount` = what can still be refunded (paise). */
export default function RefundButton({ purchaseId, amount, course }: { purchaseId: string; amount: number; course: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"full" | "partial">("full");
  const [rupees, setRupees] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const fmt = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const partialPaise = Math.round(Number(rupees) * 100);
  const value = mode === "full" ? amount : partialPaise;
  const valid = mode === "full" || (Number.isFinite(partialPaise) && partialPaise >= 100 && partialPaise <= amount);
  const isFull = value >= amount;

  async function submit() {
    if (!valid) return;
    const consequence = isFull
      ? "Their access to the course is removed."
      : "They keep access to the course.";
    if (!confirm(`Refund ${fmt(value)} for “${course}”?\n\nThe money goes back through Razorpay (5–7 working days). ${consequence} This cannot be undone.`)) return;
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/refunds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purchaseId, amount: value }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Refund failed. Please try again.");
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <div ref={ref} className="relative inline-block">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2 py-1 text-xs font-medium text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
      >
        <Undo2 className="h-3 w-3" /> Refund
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 w-64 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-lg">
          <p className="text-sm font-semibold text-gray-900">Refund order</p>
          <p className="mt-0.5 text-xs text-gray-500">Up to {fmt(amount)} can be refunded.</p>
          <div className="mt-3 space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" checked={mode === "full"} onChange={() => setMode("full")} />
              Full refund · {fmt(amount)}
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={mode === "partial"} onChange={() => setMode("partial")} />
              Partial amount
            </label>
            {mode === "partial" && (
              <div className="flex items-center gap-1.5 pl-6">
                <span className="text-gray-500">₹</span>
                <input
                  type="number" min={1} max={amount / 100} step="0.01" value={rupees} autoFocus
                  onChange={(e) => setRupees(e.target.value)}
                  className="h-8 w-28 rounded-lg border border-gray-200 px-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            )}
          </div>
          <p className="mt-3 text-xs text-gray-500">
            {isFull ? "Access to the course will be removed." : "The customer keeps access to the course."}
          </p>
          {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
          <button
            onClick={submit}
            disabled={!valid || loading}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Refund {valid ? fmt(value) : ""}
          </button>
        </div>
      )}
    </div>
  );
}
