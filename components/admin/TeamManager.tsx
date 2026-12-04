"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, Trash2 } from "lucide-react";
import { inputCls } from "@/components/admin/ui";

export function AddEditorForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.error ?? "Something went wrong"); return; }
    setEmail("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="border-b border-gray-100 px-5 py-4">
      <label htmlFor="editor-email" className="text-xs font-medium text-gray-500">Google account email</label>
      <div className="mt-1 flex flex-wrap gap-2">
        <input id="editor-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="name@gmail.com" className={`${inputCls} min-w-[220px] flex-1`} />
        <button type="submit" disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Add editor
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <p className="mt-2 text-xs text-gray-500">They sign in at /admin/login with Google using this exact email.</p>
    </form>
  );
}

export function RemoveEditorButton({ email }: { email: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!confirm(`Remove ${email}? They'll lose access to the admin panel immediately.`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/team?email=${encodeURIComponent(email)}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Couldn't remove editor");
      return;
    }
    router.refresh();
  }

  return (
    <button onClick={remove} disabled={busy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50">
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Remove
    </button>
  );
}
