"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Wand2, Download } from "lucide-react";
import FileDropZone from "./shared/FileDropZone";
import { downloadBlob } from "./shared/DownloadButton";
import { removeBackground, fillBackground, canvasToBlob, formatMB, type ModelProgress } from "./shared/backgroundRemoval";

const SWATCHES = [
  { label: "Transparent", value: "transparent" },
  { label: "White", value: "#ffffff" },
  { label: "Light blue", value: "#dbeafe" },
  { label: "Passport blue", value: "#4a90d9" },
  { label: "Black", value: "#000000" },
];

const checker = {
  backgroundImage:
    "linear-gradient(45deg,#e5e7eb 25%,transparent 25%),linear-gradient(-45deg,#e5e7eb 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e5e7eb 75%),linear-gradient(-45deg,transparent 75%,#e5e7eb 75%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0,0 8px,8px -8px,-8px 0",
};

export default function BackgroundRemover() {
  const [files, setFiles] = useState<File[]>([]);
  const [original, setOriginal] = useState("");
  const [cutout, setCutout] = useState<HTMLCanvasElement | null>(null);
  const [bg, setBg] = useState("transparent");
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "working" | "done">("idle");
  const [progress, setProgress] = useState<ModelProgress | null>(null);
  const [error, setError] = useState("");
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  function track(url: string) {
    urls.current.push(url);
    return url;
  }

  function onFiles(f: File[]) {
    setFiles(f);
    setCutout(null);
    setPreview("");
    setError("");
    setStatus("idle");
    setOriginal(f[0] ? track(URL.createObjectURL(f[0])) : "");
  }

  async function run() {
    if (!files[0]) return;
    setError("");
    setStatus("loading");
    try {
      const canvas = await removeBackground(files[0], (p) => {
        setProgress(p);
        if (p.done) setStatus("working");
      });
      setCutout(canvas);
      setStatus("done");
    } catch (e) {
      console.error(e);
      setStatus("idle");
      setError("Couldn't remove the background. Check your internet connection (the AI model downloads on first use) and try again.");
    }
  }

  // Re-render the preview whenever the cut-out or background colour changes.
  useEffect(() => {
    if (!cutout) return;
    let cancelled = false;
    const canvas = bg === "transparent" ? cutout : fillBackground(cutout, bg);
    canvasToBlob(canvas).then((blob) => {
      if (!cancelled) setPreview(track(URL.createObjectURL(blob)));
    });
    return () => { cancelled = true; };
  }, [cutout, bg]);

  async function download(type: "image/png" | "image/jpeg") {
    if (!cutout || !files[0]) return;
    const color = type === "image/jpeg" && bg === "transparent" ? "#ffffff" : bg;
    const canvas = color === "transparent" ? cutout : fillBackground(cutout, color);
    const blob = await canvasToBlob(canvas, type, 0.92);
    const base = files[0].name.replace(/\.[^.]+$/, "");
    downloadBlob(blob, `${base}-no-bg.${type === "image/png" ? "png" : "jpg"}`);
  }

  const pct = progress && progress.total ? Math.round((progress.loaded / progress.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <FileDropZone
        accept="image/jpeg,image/png,image/webp"
        files={files}
        onFiles={onFiles}
        label="Click or drag a photo here"
        hint="JPG, PNG or WebP — works best on people, products and pets"
        maxSizeMB={25}
      />

      {files[0] && status !== "done" && (
        <div className="space-y-3">
          <button onClick={run} disabled={status !== "idle"}
            className="flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-violet-700 disabled:opacity-60 transition-colors">
            {status === "idle" ? <Wand2 className="w-5 h-5" /> : <Loader2 className="w-5 h-5 animate-spin" />}
            {status === "idle" ? "Remove Background" : status === "loading" ? "Loading AI model…" : "Removing background…"}
          </button>
          {status === "idle" && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              First use downloads the AI model (about 25 MB), then your browser caches it. Your photo is processed on your device and never uploaded.
            </p>
          )}
          {status === "loading" && progress && progress.total > 0 && (
            <div aria-live="polite">
              <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-violet-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-gray-500 mt-1">Downloading model: {formatMB(progress.loaded)} of {formatMB(progress.total)} ({pct}%)</p>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

      {status === "done" && cutout && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <figure>
              <figcaption className="text-xs font-medium text-gray-500 mb-1.5">Original</figcaption>
              <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex items-center justify-center h-64 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={original} alt="Original" className="max-h-64 max-w-full object-contain" />
              </div>
            </figure>
            <figure>
              <figcaption className="text-xs font-medium text-gray-500 mb-1.5">Background removed</figcaption>
              <div className="rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-center h-64 overflow-hidden" style={checker}>
                {preview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Result with background removed" className="max-h-64 max-w-full object-contain" />
                )}
              </div>
            </figure>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Background</p>
            <div className="flex flex-wrap items-center gap-2">
              {SWATCHES.map((s) => (
                <button key={s.value} onClick={() => setBg(s.value)} aria-pressed={bg === s.value} title={s.label}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-sm transition-colors ${
                    bg === s.value ? "border-violet-500 ring-2 ring-violet-200 text-violet-700 dark:text-violet-300" : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-violet-300"
                  }`}>
                  <span className="w-4 h-4 rounded-full border border-gray-300" style={s.value === "transparent" ? checker : { background: s.value }} />
                  {s.label}
                </button>
              ))}
              <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-600 text-sm text-gray-600 dark:text-gray-300 cursor-pointer">
                <input type="color" value={bg.startsWith("#") ? bg : "#ffffff"} onChange={(e) => setBg(e.target.value)} className="w-5 h-5 rounded cursor-pointer" aria-label="Custom background colour" />
                Custom
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={() => download("image/png")}
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors">
              <Download className="w-5 h-5" /> Download PNG
            </button>
            <button onClick={() => download("image/jpeg")}
              className="flex items-center gap-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <Download className="w-5 h-5" /> Download JPG
            </button>
            <button onClick={() => onFiles([])} className="px-4 py-3 text-sm text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
              Start over
            </button>
          </div>
          <p className="text-xs text-gray-400">PNG keeps transparency. JPG can&apos;t be transparent, so a transparent background is saved as white.</p>
        </div>
      )}
    </div>
  );
}
