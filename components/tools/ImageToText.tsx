"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, ScanText, Copy, Check, Download, ClipboardPaste } from "lucide-react";
import FileDropZone from "./shared/FileDropZone";
import { downloadBlob } from "./shared/DownloadButton";

const LANGUAGES = [
  { code: "eng", label: "English" },
  { code: "hin", label: "Hindi (हिन्दी)" },
  { code: "mar", label: "Marathi (मराठी)" },
  { code: "ben", label: "Bengali (বাংলা)" },
  { code: "tam", label: "Tamil (தமிழ்)" },
  { code: "tel", label: "Telugu (తెలుగు)" },
  { code: "guj", label: "Gujarati (ગુજરાતી)" },
  { code: "kan", label: "Kannada (ಕನ್ನಡ)" },
  { code: "pan", label: "Punjabi (ਪੰਜਾਬੀ)" },
  { code: "urd", label: "Urdu (اردو)" },
  { code: "spa", label: "Spanish" },
  { code: "fra", label: "French" },
  { code: "deu", label: "German" },
];

const STATUS_LABEL: Record<string, string> = {
  "loading tesseract core": "Loading OCR engine…",
  "initializing tesseract": "Starting OCR engine…",
  "loading language traineddata": "Downloading language data…",
  "initializing api": "Preparing…",
  "recognizing text": "Reading text…",
};

export default function ImageToText() {
  const [files, setFiles] = useState<File[]>([]);
  const [preview, setPreview] = useState("");
  const [langs, setLangs] = useState<string[]>(["eng"]);
  const [text, setText] = useState("");
  const [confidence, setConfidence] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const previewRef = useRef("");

  useEffect(() => () => { if (previewRef.current) URL.revokeObjectURL(previewRef.current); }, []);

  function setImage(f: File[]) {
    setFiles(f);
    setText("");
    setConfidence(null);
    setError("");
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = f[0] ? URL.createObjectURL(f[0]) : "";
    setPreview(previewRef.current);
  }

  // Paste a screenshot straight from the clipboard (Ctrl/Cmd+V anywhere on the page).
  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const item = Array.from(e.clipboardData?.items ?? []).find((i) => i.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (file) setImage([new File([file], "pasted-image.png", { type: file.type })]);
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  async function pasteFromClipboard() {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) {
          const blob = await item.getType(type);
          setImage([new File([blob], "pasted-image.png", { type })]);
          return;
        }
      }
      setError("No image found on the clipboard. Copy a screenshot first, or press Ctrl/Cmd+V.");
    } catch {
      setError("Your browser blocked clipboard access. Press Ctrl+V (or Cmd+V) on this page instead.");
    }
  }

  function toggleLang(code: string) {
    setLangs((prev) => (prev.includes(code) ? (prev.length > 1 ? prev.filter((c) => c !== code) : prev) : [...prev, code]));
  }

  async function recognize() {
    if (!files[0]) return;
    setBusy(true);
    setError("");
    setText("");
    setProgress(0);
    setStatus("Loading OCR engine…");
    let worker: Awaited<ReturnType<typeof import("tesseract.js")["createWorker"]>> | null = null;
    try {
      const { createWorker } = await import("tesseract.js");
      worker = await createWorker(langs, 1, {
        logger: (m: { status: string; progress: number }) => {
          setStatus(STATUS_LABEL[m.status] ?? m.status);
          setProgress(Math.round((m.progress ?? 0) * 100));
        },
      });
      const { data } = await worker.recognize(files[0]);
      const out = data.text.trim();
      setText(out);
      setConfidence(Math.round(data.confidence));
      if (!out) setError("No text was found. Try a sharper, well-lit image, or check the language selection.");
    } catch (e) {
      console.error(e);
      setError("Text recognition failed. Check your internet connection (language data downloads on first use) and try again.");
    } finally {
      await worker?.terminate();
      setBusy(false);
      setStatus("");
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="space-y-6">
      <FileDropZone
        accept="image/jpeg,image/png,image/webp,image/bmp,image/gif"
        files={files}
        onFiles={setImage}
        label="Click or drag an image or screenshot here"
        hint="JPG, PNG, WebP, BMP — or paste a screenshot with Ctrl/Cmd+V"
        maxSizeMB={20}
      />
      <button onClick={pasteFromClipboard} className="flex items-center gap-2 text-sm font-medium text-violet-600 hover:text-violet-700">
        <ClipboardPaste className="w-4 h-4" /> Paste image from clipboard
      </button>

      <fieldset>
        <legend className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Language(s) in the image</legend>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <button key={l.code} type="button" onClick={() => toggleLang(l.code)} aria-pressed={langs.includes(l.code)}
              className={`px-3 py-1.5 rounded-xl border text-sm transition-colors ${
                langs.includes(l.code) ? "bg-violet-600 text-white border-violet-600" : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-violet-300"
              }`}>
              {l.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-2">Pick every language that appears. Each extra language makes recognition a little slower.</p>
      </fieldset>

      {files[0] && (
        <div className="grid sm:grid-cols-[180px_1fr] gap-4 items-start">
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Selected image" className="w-full max-h-48 object-contain rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" />
          )}
          <div className="space-y-3">
            <button onClick={recognize} disabled={busy}
              className="flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-violet-700 disabled:opacity-60 transition-colors">
              {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ScanText className="w-5 h-5" />}
              {busy ? "Extracting text…" : "Extract Text"}
            </button>
            {busy && (
              <div aria-live="polite">
                <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-violet-500 transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-1">{status} {progress > 0 && `${progress}%`}</p>
              </div>
            )}
            {!busy && !text && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Your image is read on your device. The first run downloads the OCR engine and language data (a few MB), which your browser then caches.
              </p>
            )}
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

      {text && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {words} words · {text.length} characters
              {confidence !== null && <span className={confidence < 60 ? "text-amber-600" : ""}> · {confidence}% confidence</span>}
            </p>
            <div className="flex gap-2">
              <button onClick={copy} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />} {copied ? "Copied" : "Copy"}
              </button>
              <button onClick={() => downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), `${files[0]?.name.replace(/\.[^.]+$/, "") ?? "text"}.txt`)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
                <Download className="w-4 h-4" /> .txt
              </button>
            </div>
          </div>
          <label htmlFor="ocr-text" className="sr-only">Extracted text</label>
          <textarea id="ocr-text" value={text} onChange={(e) => setText(e.target.value)} rows={12}
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 font-mono leading-relaxed" />
          {confidence !== null && confidence < 60 && (
            <p className="text-xs text-amber-700">Low confidence — check the text carefully. Straight-on, well-lit, high-resolution images give much better results.</p>
          )}
        </div>
      )}
    </div>
  );
}
