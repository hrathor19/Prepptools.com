"use client";

import { useState } from "react";
import FileDropZone from "./shared/FileDropZone";
import DownloadButton from "./shared/DownloadButton";
import { Eye, EyeOff, Loader2, LockOpen } from "lucide-react";

type Stage = "idle" | "needs-password" | "done";

const isPasswordError = (e: unknown) =>
  e instanceof Error && /password/i.test(`${e.name} ${e.message}`);

export default function UnlockPDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [stage, setStage] = useState<Stage>("idle");
  const [result, setResult] = useState<Blob | null>(null);
  const [note, setNote] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  function reset(f: File[]) {
    setFiles(f);
    setPassword("");
    setStage("idle");
    setResult(null);
    setNote("");
    setError("");
  }

  async function unlock() {
    if (!files[0]) return;
    setProcessing(true);
    setError("");
    setResult(null);

    try {
      const { PDFDocument } = await import("@cantoo/pdf-lib");
      const bytes = await files[0].arrayBuffer();

      // Without a password: works for files that only restrict printing/copying/
      // editing. A file that needs a password to open throws a password error.
      let doc;
      try {
        doc = await PDFDocument.load(bytes, { password: stage === "needs-password" ? password : "" });
      } catch (e) {
        if (isPasswordError(e)) {
          if (stage === "needs-password") {
            setError("That password isn't right. Check capitals and try again.");
          } else {
            setStage("needs-password");
          }
          return;
        }
        throw new Error("Could not open this file. It may be damaged or not a PDF.");
      }

      if (!doc.isEncrypted && stage !== "needs-password") {
        setNote("This PDF wasn't protected — here's a copy anyway.");
      } else {
        setNote(stage === "needs-password"
          ? "Password removed. The new copy opens without a password."
          : "Restrictions removed. You can now print, copy and edit this copy.");
      }

      // Saving after a decrypted load writes an unencrypted file.
      const out = await doc.save();
      setResult(new Blob([out as Uint8Array<ArrayBuffer>], { type: "application/pdf" }));
      setStage("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to unlock the PDF.");
    } finally {
      setProcessing(false);
    }
  }

  const baseName = files[0]?.name.replace(/\.pdf$/i, "") ?? "document";

  return (
    <div className="space-y-6">
      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3">
        Removes print/copy/edit restrictions straight away. If the PDF needs a password to open, you&apos;ll be asked for it —
        this tool can&apos;t guess or bypass a password you don&apos;t know. Runs in your browser; the file is never uploaded.
        Only unlock files you have the right to.
      </p>

      <FileDropZone
        accept="application/pdf,.pdf"
        files={files}
        onFiles={reset}
        label="Click or drag a protected PDF here"
        hint="Password-protected or restricted PDFs"
      />

      {stage === "needs-password" && (
        <div className="space-y-2">
          <label htmlFor="unlock-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            This PDF needs a password to open
          </label>
          <div className="relative max-w-sm">
            <input
              id="unlock-password"
              type={show ? "text" : "password"}
              value={password}
              autoFocus
              autoComplete="off"
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && password) unlock(); }}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-2.5 pr-11 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      )}

      {files[0] && stage !== "done" && (
        <button
          onClick={unlock}
          disabled={processing || (stage === "needs-password" && !password)}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : <LockOpen className="w-5 h-5" />}
          {processing ? "Unlocking…" : stage === "needs-password" ? "Unlock with password" : "Unlock PDF"}
        </button>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">{error}</p>
      )}

      {result && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <p className="flex-1 text-sm font-semibold text-green-800 dark:text-green-300">{note}</p>
          <DownloadButton blob={result} filename={`${baseName}-unlocked.pdf`} label="Download PDF" />
        </div>
      )}
    </div>
  );
}
