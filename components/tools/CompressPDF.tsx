"use client";

import { useState } from "react";
import FileDropZone from "./shared/FileDropZone";
import DownloadButton from "./shared/DownloadButton";
import { Loader2 } from "lucide-react";
import type { ToolProps } from "@/lib/tool-types";

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

type Mode = "optimise" | "strong";

// Rendering resolutions tried in strong mode, best first (1 = 72 DPI).
const SCALES = [2, 1.6, 1.3, 1.1, 0.9, 0.75];
const QUALITIES = [0.8, 0.65, 0.5, 0.4, 0.3];

async function renderPages(bytes: ArrayBuffer, scale: number, onPage: (n: number, total: number) => void) {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
  const canvases: { canvas: HTMLCanvasElement; widthPt: number; heightPt: number }[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, canvas, viewport }).promise;
    canvases.push({ canvas, widthPt: base.width, heightPt: base.height });
    onPage(i, pdf.numPages);
  }
  return canvases;
}

async function buildPdf(pages: { canvas: HTMLCanvasElement; widthPt: number; heightPt: number }[], quality: number) {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  for (const p of pages) {
    const blob = await new Promise<Blob>((res, rej) => p.canvas.toBlob((b) => (b ? res(b) : rej(new Error("Encode failed"))), "image/jpeg", quality));
    const jpg = await doc.embedJpg(await blob.arrayBuffer());
    const page = doc.addPage([p.widthPt, p.heightPt]);
    page.drawImage(jpg, { x: 0, y: 0, width: p.widthPt, height: p.heightPt });
  }
  const out = await doc.save({ useObjectStreams: true });
  return new Blob([out as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
}

export default function CompressPDF({ preset }: ToolProps) {
  const presetKB = typeof preset?.targetKB === "number" ? preset.targetKB : undefined;
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<Mode>(presetKB ? "strong" : "optimise");
  const [targetKB, setTargetKB] = useState(presetKB ? String(presetKB) : "");
  const [result, setResult] = useState<{ blob: Blob; originalSize: number; note?: string; missed?: boolean } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  async function optimise(bytes: ArrayBuffer) {
    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    // Strip metadata to reduce size
    doc.setTitle("");
    doc.setAuthor("");
    doc.setSubject("");
    doc.setKeywords([]);
    doc.setProducer("");
    doc.setCreator("");
    const compressed = await doc.save({ useObjectStreams: true, addDefaultPage: false });
    return new Blob([compressed as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
  }

  async function strong(bytes: ArrayBuffer) {
    const kb = Number(targetKB);
    const target = targetKB && Number.isFinite(kb) && kb > 0 ? kb * 1024 : null;
    let smallest: Blob | null = null;

    for (const scale of SCALES) {
      setProgress(`Rendering pages at ${Math.round(scale * 72)} DPI…`);
      const pages = await renderPages(bytes, scale, (n, t) => setProgress(`Rendering page ${n} of ${t} at ${Math.round(scale * 72)} DPI…`));
      // Without a target: one good-quality pass at the first resolution.
      if (!target) {
        setProgress("Building PDF…");
        return { blob: await buildPdf(pages, 0.7), note: "Pages were re-rendered as images at 144 DPI, 70% quality." };
      }
      for (const q of QUALITIES) {
        setProgress(`Trying ${Math.round(scale * 72)} DPI at ${Math.round(q * 100)}% quality…`);
        const blob = await buildPdf(pages, q);
        if (!smallest || blob.size < smallest.size) smallest = blob;
        if (blob.size <= target) {
          return { blob, note: `Under ${formatBytes(target)} — ${Math.round(scale * 72)} DPI, ${Math.round(q * 100)}% quality.` };
        }
      }
    }
    return {
      blob: smallest!,
      missed: true,
      note: `Smallest we could reach: ${formatBytes(smallest!.size)} (we stop at 54 DPI so text stays legible). Try splitting the PDF or removing pages you don't need.`,
    };
  }

  async function compress() {
    if (!files[0]) return;
    setProcessing(true);
    setError("");
    setResult(null);
    setProgress("");

    try {
      const bytes = await files[0].arrayBuffer();
      if (mode === "optimise") {
        setResult({ blob: await optimise(bytes), originalSize: files[0].size });
      } else {
        const r = await strong(bytes);
        setResult({ ...r, originalSize: files[0].size });
      }
    } catch (e) {
      console.error(e);
      setError(e instanceof Error && /password|encrypt/i.test(e.message)
        ? "This PDF is password-protected. Unlock it first, then compress."
        : "Compression failed. The PDF may be damaged or password-protected.");
    } finally {
      setProcessing(false);
      setProgress("");
    }
  }

  const saving = result
    ? ((result.originalSize - result.blob.size) / result.originalSize) * 100
    : 0;

  const baseName = files[0]?.name.replace(/\.pdf$/i, "") ?? "document";

  return (
    <div className="space-y-6">
      {/* Mode */}
      <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Compression mode">
        {([
          ["optimise", "Optimise (lossless)", "Keeps text selectable. Removes metadata and repacks the file — small savings on most PDFs."],
          ["strong", "Strong (re-render pages)", "Big savings, and can hit a target size. Pages become images, so text is no longer selectable."],
        ] as const).map(([m, title, desc]) => (
          <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)}
            className={`text-left rounded-xl border p-4 transition-colors ${
              mode === m ? "border-orange-400 bg-orange-50 dark:bg-orange-900/20" : "border-gray-200 dark:border-gray-700 hover:border-orange-300"
            }`}>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{title}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">{desc}</p>
          </button>
        ))}
      </div>

      {mode === "strong" && (
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="pdf-target" className="text-sm font-medium text-gray-700 dark:text-gray-300">Target size (optional)</label>
          <input id="pdf-target" type="number" min={20} value={targetKB} onChange={(e) => setTargetKB(e.target.value)} placeholder="e.g. 200"
            className="w-28 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500" />
          <span className="text-sm text-gray-500">KB</span>
          <div className="flex flex-wrap gap-1.5">
            {[100, 200, 500, 1024].map((kb) => (
              <button key={kb} onClick={() => setTargetKB(String(kb))}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  Number(targetKB) === kb ? "bg-orange-50 border-orange-300 text-orange-700" : "border-gray-200 dark:border-gray-600 text-gray-500 hover:border-orange-300"
                }`}>
                {kb >= 1024 ? "1 MB" : `${kb} KB`}
              </button>
            ))}
          </div>
        </div>
      )}

      <FileDropZone
        accept="application/pdf"
        files={files}
        onFiles={(f) => { setFiles(f); setResult(null); }}
        label="Click or drag a PDF here"
        hint={mode === "strong" ? "Best for scanned documents and image-heavy PDFs" : "Works best on PDFs with text content"}
      />

      {files[0] && (
        <button onClick={compress} disabled={processing}
          className="flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-60 transition-colors">
          {processing && <Loader2 className="w-5 h-5 animate-spin" />}
          {processing ? "Compressing…" : "Compress PDF"}
        </button>
      )}

      {processing && progress && <p className="text-sm text-gray-500 dark:text-gray-400" aria-live="polite">{progress}</p>}

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

      {result && (
        <div className="space-y-4">
          {result.note && (
            <p className={`text-sm rounded-xl px-4 py-3 border ${result.missed ? "text-amber-800 bg-amber-50 border-amber-200" : "text-green-800 bg-green-50 border-green-200"}`}>
              {result.note}
            </p>
          )}
          {mode === "optimise" && saving < 5 && (
            <p className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3">
              This PDF was already well packed. Switch to <button className="font-semibold text-orange-600 underline" onClick={() => setMode("strong")}>Strong</button> mode for a much smaller file.
            </p>
          )}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-center">
              <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{formatBytes(result.originalSize)}</p>
              <p className="text-xs text-gray-400 mt-1">Original</p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4 text-center">
              <p className="text-sm font-bold text-orange-700 dark:text-orange-300">{formatBytes(result.blob.size)}</p>
              <p className="text-xs text-gray-400 mt-1">Compressed</p>
            </div>
            <div className={`rounded-xl border p-4 text-center ${saving > 0 ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"}`}>
              <p className={`text-sm font-bold ${saving > 0 ? "text-green-600" : "text-gray-500"}`}>
                {saving > 0 ? `-${saving.toFixed(1)}%` : "~same"}
              </p>
              <p className="text-xs text-gray-400 mt-1">Reduction</p>
            </div>
          </div>
          <DownloadButton blob={result.blob} filename={`${baseName}-compressed.pdf`} label="Download Compressed PDF" />
        </div>
      )}
    </div>
  );
}
