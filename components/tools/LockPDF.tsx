"use client";

import { useState } from "react";
import FileDropZone from "./shared/FileDropZone";
import DownloadButton from "./shared/DownloadButton";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";

type Perms = { printing: boolean; copying: boolean; modifying: boolean };

function strength(pw: string): { label: string; tone: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: "Weak", tone: "text-red-600" };
  if (score <= 3) return { label: "Okay", tone: "text-amber-600" };
  return { label: "Strong", tone: "text-green-600" };
}

export default function LockPDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [perms, setPerms] = useState<Perms>({ printing: true, copying: false, modifying: false });
  const [result, setResult] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const mismatch = confirm.length > 0 && confirm !== password;
  const canLock = !!files[0] && password.length >= 4 && password === confirm && !processing;

  async function lock() {
    if (!canLock) return;
    setProcessing(true);
    setError("");
    setResult(null);
    try {
      const { PDFDocument, EncryptedPDFError } = await import("@cantoo/pdf-lib");
      const bytes = await files[0].arrayBuffer();
      let doc;
      try {
        doc = await PDFDocument.load(bytes);
      } catch (e) {
        if (e instanceof EncryptedPDFError) throw new Error("This PDF is already password-protected. Remove the existing password first.");
        throw new Error("Could not open this file. It may be damaged or not a PDF.");
      }
      // Owner password lets the owner lift the restrictions later; it's random so
      // the user only has to remember one password.
      const ownerPassword = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");
      doc.encrypt({
        userPassword: password,
        ownerPassword,
        permissions: {
          printing: perms.printing ? "highResolution" : false,
          copying: perms.copying,
          modifying: perms.modifying,
          annotating: perms.modifying,
          fillingForms: true,
          contentAccessibility: true,
          documentAssembly: perms.modifying,
        },
      });
      const out = await doc.save();
      setResult(new Blob([out as Uint8Array<ArrayBuffer>], { type: "application/pdf" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to lock the PDF.");
    } finally {
      setProcessing(false);
    }
  }

  const baseName = files[0]?.name.replace(/\.pdf$/i, "") ?? "document";
  const s = strength(password);
  const toggle = (k: keyof Perms) => { setPerms((p) => ({ ...p, [k]: !p[k] })); setResult(null); };

  return (
    <div className="space-y-6">
      <FileDropZone
        accept="application/pdf,.pdf"
        files={files}
        onFiles={(f) => { setFiles(f); setResult(null); setError(""); }}
        label="Click or drag a PDF here"
        hint="Encrypted in your browser — the file is never uploaded"
      />

      {files[0] && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</span>
              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setResult(null); }}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2.5 pr-10 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  placeholder="At least 4 characters"
                />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password && <span className={`mt-1 block text-xs ${s.tone}`}>Strength: {s.label}</span>}
            </label>
            <label className="block">
              <span className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm password</span>
              <input
                type={show ? "text" : "password"}
                value={confirm}
                onChange={(e) => { setConfirm(e.target.value); setResult(null); }}
                autoComplete="new-password"
                className={`w-full rounded-xl border bg-white dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${mismatch ? "border-red-400" : "border-gray-200 dark:border-gray-600 focus:border-blue-500"}`}
              />
              {mismatch && <span className="mt-1 block text-xs text-red-600">Passwords don&apos;t match</span>}
            </label>
          </div>

          <fieldset className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <legend className="px-1 text-sm font-medium text-gray-700 dark:text-gray-300">After opening, allow people to…</legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-700 dark:text-gray-300">
              <label className="flex items-center gap-2"><input type="checkbox" checked={perms.printing} onChange={() => toggle("printing")} /> Print</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={perms.copying} onChange={() => toggle("copying")} /> Copy text &amp; images</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={perms.modifying} onChange={() => toggle("modifying")} /> Edit &amp; annotate</label>
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Most PDF readers respect these settings, but some ignore them. The password itself is what keeps the file private.
            </p>
          </fieldset>

          <button
            onClick={lock}
            disabled={!canLock}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-5 h-5" />}
            {processing ? "Encrypting…" : "Lock PDF"}
          </button>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>
      )}

      {result && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <p className="text-sm font-semibold text-green-800">Your PDF is locked with AES-256 encryption.</p>
            <p className="text-xs text-green-700 mt-0.5">Keep the password safe — it can&apos;t be recovered if you forget it.</p>
          </div>
          <DownloadButton blob={result} filename={`${baseName}-locked.pdf`} label="Download PDF" />
        </div>
      )}
    </div>
  );
}
