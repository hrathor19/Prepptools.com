"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Download, CheckCircle2, AlertCircle } from "lucide-react";
import FileDropZone from "./shared/FileDropZone";
import { downloadBlob } from "./shared/DownloadButton";

type Item = { name: string; status: "pending" | "working" | "done" | "error"; blob?: Blob; url?: string; error?: string; size: number };

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const isHeic = (f: File) => /\.(heic|heif)$/i.test(f.name) || /image\/hei[cf]/.test(f.type);

export default function HeicToJpg() {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");
  const [quality, setQuality] = useState(90);
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const ext = format === "image/jpeg" ? "jpg" : "png";

  async function convert() {
    if (!files.length) return;
    setBusy(true);
    const list: Item[] = files.map((f) => ({ name: f.name, status: "pending", size: f.size }));
    setItems([...list]);
    const { default: heic2any } = await import("heic2any");

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      list[i] = { ...list[i], status: "working" };
      setItems([...list]);
      try {
        if (!isHeic(f)) throw new Error("Not a HEIC/HEIF file");
        const out = await heic2any({ blob: f, toType: format, quality: format === "image/jpeg" ? quality / 100 : undefined });
        // Multi-image HEIC (e.g. Live Photos, bursts) returns an array; keep the first frame.
        const blob = Array.isArray(out) ? out[0] : out;
        const url = URL.createObjectURL(blob);
        urls.current.push(url);
        list[i] = { ...list[i], status: "done", blob, url };
      } catch (e) {
        console.error(e);
        list[i] = { ...list[i], status: "error", error: e instanceof Error && e.message.startsWith("Not a") ? e.message : "Couldn't convert this file. It may be damaged or use an unsupported HEIC variant." };
      }
      setItems([...list]);
    }
    setBusy(false);
  }

  function outName(name: string) {
    return `${name.replace(/\.(heic|heif)$/i, "")}.${ext}`;
  }

  async function downloadAll() {
    for (const it of items) {
      if (it.blob) {
        downloadBlob(it.blob, outName(it.name));
        // Small gap so browsers don't block a burst of downloads.
        await new Promise((r) => setTimeout(r, 350));
      }
    }
  }

  const done = items.filter((i) => i.status === "done").length;

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".heic,.heif,image/heic,image/heif"
        multiple
        files={files}
        onFiles={(f) => { setFiles(f); setItems([]); }}
        label="Click or drag HEIC photos here"
        hint="iPhone and iPad photos (.heic / .heif) — add as many as you like"
        maxSizeMB={50}
      />

      {files.length > 0 && (
        <div className="space-y-5">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Convert to</p>
            <div className="flex gap-2">
              {(["image/jpeg", "image/png"] as const).map((f) => (
                <button key={f} onClick={() => setFormat(f)} aria-pressed={format === f}
                  className={`px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${
                    format === f ? "bg-violet-600 text-white border-violet-600" : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-violet-300"
                  }`}>
                  {f === "image/jpeg" ? "JPG" : "PNG"}
                </button>
              ))}
            </div>
          </div>
          {format === "image/jpeg" && (
            <div>
              <label htmlFor="heic-quality" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Quality: <span className="text-violet-600 font-bold">{quality}%</span>
              </label>
              <input id="heic-quality" type="range" min={50} max={100} step={5} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-violet-600" />
            </div>
          )}
          <button onClick={convert} disabled={busy}
            className="flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-violet-700 disabled:opacity-60 transition-colors">
            {busy && <Loader2 className="w-5 h-5 animate-spin" />}
            {busy ? `Converting ${done + 1} of ${files.length}…` : `Convert ${files.length} file${files.length === 1 ? "" : "s"} to ${ext.toUpperCase()}`}
          </button>
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-3">
          <ul className="space-y-2">
            {items.map((it, i) => (
              <li key={`${it.name}-${i}`} className="flex items-center gap-3 border border-gray-200 dark:border-gray-700 rounded-xl p-3">
                {it.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.url} alt="" className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                ) : (
                  <span className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    {it.status === "error" ? <AlertCircle className="w-5 h-5 text-red-500" /> : <Loader2 className={`w-5 h-5 text-gray-400 ${it.status === "working" ? "animate-spin" : ""}`} />}
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{it.status === "done" ? outName(it.name) : it.name}</p>
                  <p className={`text-xs ${it.status === "error" ? "text-red-600" : "text-gray-400"}`}>
                    {it.status === "done" && it.blob ? `${formatBytes(it.size)} → ${formatBytes(it.blob.size)}` : it.status === "error" ? it.error : it.status === "working" ? "Converting…" : "Waiting"}
                  </p>
                </div>
                {it.status === "done" && it.blob && (
                  <button onClick={() => downloadBlob(it.blob!, outName(it.name))} aria-label={`Download ${outName(it.name)}`}
                    className="p-2 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20">
                    <Download className="w-5 h-5" />
                  </button>
                )}
                {it.status === "done" && <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" aria-hidden="true" />}
              </li>
            ))}
          </ul>
          {done > 1 && !busy && (
            <button onClick={downloadAll}
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors">
              <Download className="w-5 h-5" /> Download all {done}
            </button>
          )}
          {done > 1 && <p className="text-xs text-gray-400">If your browser asks, allow multiple downloads from this site.</p>}
        </div>
      )}
    </div>
  );
}
