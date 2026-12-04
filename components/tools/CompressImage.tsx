"use client";

import { useState, useRef } from "react";
import FileDropZone from "./shared/FileDropZone";
import DownloadButton from "./shared/DownloadButton";
import { Loader2, Target } from "lucide-react";
import type { ToolProps } from "@/lib/tool-types";

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

type Format = "image/jpeg" | "image/png" | "image/webp";

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image")); };
    img.src = url;
  });
}

function encode(img: HTMLImageElement, scale: number, format: Format, quality?: number): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d")!;
  if (format === "image/jpeg") {
    // JPEG has no transparency: paint white instead of black behind transparent pixels.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Compression failed"))), format, quality)
  );
}

/**
 * Smallest-loss encode that fits under `targetBytes`: binary-search quality at
 * full size first; if even the lowest acceptable quality is too big, shrink the
 * dimensions step by step. Returns the best blob found plus what was changed.
 */
async function compressToTarget(img: HTMLImageElement, format: Format, targetBytes: number) {
  const lossy = format !== "image/png";
  let scale = 1;
  for (let step = 0; step < 14; step++) {
    if (lossy) {
      let lo = 0.3, hi = 0.95, best: Blob | null = null, bestQ = 0;
      const top = await encode(img, scale, format, hi);
      if (top.size <= targetBytes) return { blob: top, scale, quality: hi };
      for (let i = 0; i < 7; i++) {
        const q = (lo + hi) / 2;
        const b = await encode(img, scale, format, q);
        if (b.size <= targetBytes) { best = b; bestQ = q; lo = q; } else { hi = q; }
      }
      if (best) return { blob: best, scale, quality: bestQ };
    } else {
      const b = await encode(img, scale, format);
      if (b.size <= targetBytes) return { blob: b, scale, quality: undefined };
    }
    scale *= 0.85;
    if (img.naturalWidth * scale < 32 || img.naturalHeight * scale < 32) break;
  }
  // Could not reach the target: return the smallest attempt.
  const smallest = await encode(img, scale, format, lossy ? 0.3 : undefined);
  return { blob: smallest, scale, quality: lossy ? 0.3 : undefined, missed: true as const };
}

export default function CompressImage({ preset }: ToolProps) {
  const presetKB = typeof preset?.targetKB === "number" ? preset.targetKB : undefined;
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(80);
  const [outputFormat, setOutputFormat] = useState<Format>("image/jpeg");
  const [useTarget, setUseTarget] = useState(presetKB !== undefined);
  const [targetKB, setTargetKB] = useState(String(presetKB ?? 100));
  const [result, setResult] = useState<{
    blob: Blob; name: string; originalSize: number;
    width?: number; height?: number; note?: string; missed?: boolean;
  } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const previewUrl = useRef<string>("");

  async function compress() {
    if (!files[0]) return;
    setProcessing(true);
    setError("");
    setResult(null);

    try {
      const file = files[0];
      const img = await loadImage(file);
      const ext = outputFormat.split("/")[1].replace("jpeg", "jpg");
      const baseName = file.name.replace(/\.[^.]+$/, "");
      let blob: Blob;
      let note: string | undefined;
      let missed = false;
      let width = img.naturalWidth, height = img.naturalHeight;

      if (useTarget) {
        const kb = Number(targetKB);
        if (!Number.isFinite(kb) || kb < 5) throw new Error("Enter a target size of at least 5 KB.");
        const r = await compressToTarget(img, outputFormat, kb * 1024);
        blob = r.blob;
        width = Math.round(img.naturalWidth * r.scale);
        height = Math.round(img.naturalHeight * r.scale);
        missed = "missed" in r;
        const parts: string[] = [];
        if (r.quality !== undefined) parts.push(`quality ${Math.round(r.quality * 100)}%`);
        if (r.scale < 0.999) parts.push(`resized to ${width}×${height}px`);
        note = missed
          ? `Smallest we could reach: ${formatBytes(blob.size)}. Try JPG or WebP, or crop the image first.`
          : `Under ${kb} KB${parts.length ? ` — ${parts.join(", ")}` : ""}.`;
      } else {
        blob = await encode(img, 1, outputFormat, outputFormat === "image/png" ? undefined : quality / 100);
      }

      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = URL.createObjectURL(blob);
      setResult({ blob, name: `${baseName}-compressed.${ext}`, originalSize: file.size, width, height, note, missed });
    } catch (e) {
      setError(e instanceof Error && e.message.startsWith("Enter") ? e.message : "Compression failed. Please try a different image.");
      console.error(e);
    } finally {
      setProcessing(false);
    }
  }

  const saving = result ? Math.max(0, ((result.originalSize - result.blob.size) / result.originalSize) * 100) : 0;

  return (
    <div className="space-y-6">
      <FileDropZone
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp"
        files={files}
        onFiles={(f) => { setFiles(f); setResult(null); }}
        label="Click or drag an image here"
        hint="Supports JPG, PNG, WebP, GIF, BMP"
      />

      {files[0] && (
        <div className="space-y-5">
          {/* Output format */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Output Format</label>
            <div className="flex gap-2">
              {(["image/jpeg", "image/png", "image/webp"] as const).map((fmt) => (
                <button key={fmt} onClick={() => setOutputFormat(fmt)}
                  className={`px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${
                    outputFormat === fmt ? "bg-violet-600 text-white border-violet-600" : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-violet-300"
                  }`}>
                  {fmt.split("/")[1].toUpperCase().replace("JPEG", "JPG")}
                </button>
              ))}
            </div>
            {useTarget && outputFormat === "image/png" && (
              <p className="text-xs text-amber-600 mt-2">PNG is lossless, so only resizing can shrink it. JPG or WebP reach small targets with far better quality.</p>
            )}
          </div>

          {/* Target size */}
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
              <input type="checkbox" checked={useTarget} onChange={(e) => setUseTarget(e.target.checked)} className="w-4 h-4 accent-violet-600" />
              <Target className="w-4 h-4 text-violet-600" /> Compress to a target file size
            </label>
            {useTarget && (
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="target-kb" className="sr-only">Target size in KB</label>
                <input id="target-kb" type="number" min={5} value={targetKB} onChange={(e) => setTargetKB(e.target.value)}
                  className="w-28 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-500" />
                <span className="text-sm text-gray-500">KB max</span>
                <div className="flex flex-wrap gap-1.5 ml-1">
                  {[20, 50, 100, 200, 500, 1024].map((kb) => (
                    <button key={kb} onClick={() => setTargetKB(String(kb))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        Number(targetKB) === kb ? "bg-violet-50 border-violet-300 text-violet-700" : "border-gray-200 dark:border-gray-600 text-gray-500 hover:border-violet-300"
                      }`}>
                      {kb >= 1024 ? "1 MB" : `${kb} KB`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quality slider (not relevant for PNG lossless or target mode) */}
          {!useTarget && outputFormat !== "image/png" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Quality: <span className="text-violet-600 font-bold">{quality}%</span>
                <span className="text-gray-400 font-normal ml-2 text-xs">
                  {quality >= 80 ? "High" : quality >= 50 ? "Medium" : "Low"}
                </span>
              </label>
              <input type="range" min={10} max={100} step={5} value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                aria-label="Quality"
                className="w-full accent-violet-600" />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Smallest file</span><span>Best quality</span>
              </div>
            </div>
          )}

          <button onClick={compress} disabled={processing}
            className="flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-violet-700 disabled:opacity-60 transition-colors">
            {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
            {processing ? "Compressing…" : useTarget ? `Compress to ${Number(targetKB) >= 1024 ? `${(Number(targetKB) / 1024).toFixed(Number(targetKB) % 1024 ? 1 : 0)} MB` : `${targetKB} KB`}` : "Compress Image"}
          </button>
        </div>
      )}

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

      {result && (
        <div className="space-y-4">
          {/* Preview */}
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 max-h-64 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl.current} alt="Compressed preview" className="max-h-64 max-w-full object-contain" />
          </div>

          {result.note && (
            <p className={`text-sm rounded-xl px-4 py-3 border ${result.missed ? "text-amber-800 bg-amber-50 border-amber-200" : "text-green-800 bg-green-50 border-green-200"}`}>
              {result.note}
            </p>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-center">
              <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{formatBytes(result.originalSize)}</p>
              <p className="text-xs text-gray-400 mt-1">Original</p>
            </div>
            <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-xl p-4 text-center">
              <p className="text-sm font-bold text-violet-700 dark:text-violet-300">{formatBytes(result.blob.size)}</p>
              <p className="text-xs text-gray-400 mt-1">Compressed</p>
            </div>
            <div className={`rounded-xl border p-4 text-center ${saving > 0 ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
              <p className={`text-sm font-bold ${saving > 0 ? "text-green-600" : "text-amber-600"}`}>
                {saving > 0 ? `-${saving.toFixed(1)}%` : "~same"}
              </p>
              <p className="text-xs text-gray-400 mt-1">Size change</p>
            </div>
          </div>

          <DownloadButton blob={result.blob} filename={result.name} label="Download Compressed Image" />
        </div>
      )}
    </div>
  );
}
