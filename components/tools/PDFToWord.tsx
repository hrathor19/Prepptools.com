"use client";

import { useState } from "react";
import FileDropZone from "./shared/FileDropZone";
import { downloadBlob } from "./shared/DownloadButton";
import { Loader2, Download, Info } from "lucide-react";

type Line = { text: string; size: number; y: number };
type Block = { text: string; kind: "h1" | "h2" | "p"; pageStart: boolean };

/** Groups pdf.js text items into lines using their y position and end-of-line flags. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toLines(items: any[]): Line[] {
  const lines: Line[] = [];
  let cur: Line | null = null;
  for (const it of items) {
    if (typeof it.str !== "string") continue;
    const y = it.transform?.[5] ?? 0;
    const size = Math.abs(it.transform?.[3] ?? it.height ?? 10) || 10;
    if (cur && Math.abs(cur.y - y) > size * 0.5) { lines.push(cur); cur = null; }
    if (!cur) cur = { text: "", size, y };
    cur.text += it.str;
    cur.size = Math.max(cur.size, size);
    if (it.hasEOL) { lines.push(cur); cur = null; }
  }
  if (cur) lines.push(cur);
  return lines.map((l) => ({ ...l, text: l.text.replace(/\s+/g, " ").trim() })).filter((l) => l.text);
}

/** Merges lines into paragraphs and marks headings by relative font size. */
function toBlocks(pages: Line[][]): Block[] {
  const sizes = pages.flat().map((l) => l.size).sort((a, b) => a - b);
  const body = sizes[Math.floor(sizes.length / 2)] || 10;
  const blocks: Block[] = [];
  pages.forEach((lines, pageIdx) => {
    let para: Block | null = null;
    let prev: Line | null = null;
    let first = true;
    const flush = () => { if (para) blocks.push(para); para = null; };
    for (const l of lines) {
      const ratio = l.size / body;
      const heading = l.text.length <= 120 && ratio >= 1.25 ? (ratio >= 1.6 ? "h1" : "h2") : null;
      if (heading) {
        flush();
        blocks.push({ text: l.text, kind: heading, pageStart: first && pageIdx > 0 });
        first = false;
        prev = l;
        continue;
      }
      const gap = prev ? Math.abs(prev.y - l.y) : 0;
      const newPara = !para || gap > l.size * 1.8 || Math.abs(l.size - (prev?.size ?? l.size)) > 1 || /[.!?:]$/.test(para.text) && gap > l.size * 1.4;
      if (newPara) {
        flush();
        para = { text: l.text, kind: "p", pageStart: first && pageIdx > 0 };
        first = false;
      } else if (para) {
        // Join hyphenated line breaks ("experi-" + "ence").
        para.text = /[A-Za-z]-$/.test(para.text) ? para.text.slice(0, -1) + l.text : `${para.text} ${l.text}`;
      }
      prev = l;
    }
    flush();
  });
  return blocks;
}

export default function PDFToWord() {
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<Blob | null>(null);
  const [stats, setStats] = useState({ words: 0, headings: 0, pages: 0 });
  const [pageBreaks, setPageBreaks] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState("");

  async function convert() {
    if (!files[0]) return;
    setProcessing(true);
    setError("");
    setResult(null);

    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

      const buffer = await files[0].arrayBuffer();
      let pdf;
      try {
        pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
      } catch (e) {
        throw new Error(e instanceof Error && /password/i.test(e.message)
          ? "This PDF is password-protected. Unlock it first, then convert."
          : "Could not open this PDF. It may be damaged.");
      }
      const total = pdf.numPages;
      setProgress({ current: 0, total });

      const pages: Line[][] = [];
      for (let i = 1; i <= total; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pages.push(toLines(content.items));
        setProgress({ current: i, total });
      }

      const blocks = toBlocks(pages);
      const words = blocks.reduce((n, b) => n + b.text.split(/\s+/).filter(Boolean).length, 0);
      if (words === 0) throw new Error("No selectable text found. This looks like a scanned or image-only PDF — try Image to Text (OCR) instead.");

      const { Document, Packer, Paragraph, HeadingLevel, TextRun } = await import("docx");
      const doc = new Document({
        styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
        sections: [{
          children: blocks.map((b) => new Paragraph({
            heading: b.kind === "h1" ? HeadingLevel.HEADING_1 : b.kind === "h2" ? HeadingLevel.HEADING_2 : undefined,
            pageBreakBefore: pageBreaks && b.pageStart,
            spacing: { after: 160 },
            children: [new TextRun(b.text)],
          })),
        }],
      });
      setResult(await Packer.toBlob(doc));
      setStats({ words, headings: blocks.filter((b) => b.kind !== "p").length, pages: total });
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Could not convert this PDF.");
    } finally {
      setProcessing(false);
    }
  }

  const outName = (files[0]?.name ?? "document").replace(/\.pdf$/i, "") + ".docx";

  return (
    <div className="space-y-6">
      {/* Info banner */}
      <div className="flex gap-3 bg-sky-50 border border-sky-200 rounded-xl px-4 py-3">
        <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
        <p className="text-xs text-sky-700 leading-relaxed">
          This tool <strong>extracts the text</strong> into an editable Word (.docx) file, keeping paragraphs and detecting headings.
          <strong> Images, tables, columns, fonts and exact layout are not preserved</strong>, and scanned PDFs (photos of pages) have no text to extract.
          It runs in your browser — the file is never uploaded.
        </p>
      </div>

      <FileDropZone
        accept="application/pdf,.pdf"
        multiple={false}
        files={files}
        onFiles={(f) => { setFiles(f); setResult(null); setError(""); }}
        label="Click or drag a PDF here"
        hint="PDF must have selectable text"
        maxSizeMB={50}
      />

      {files.length > 0 && !result && (
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" checked={pageBreaks} onChange={(e) => setPageBreaks(e.target.checked)} />
            Start each PDF page on a new Word page
          </label>
          <button
            onClick={convert}
            disabled={processing}
            className="flex items-center gap-2 bg-sky-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-sky-700 disabled:opacity-60 transition-colors"
          >
            {processing && <Loader2 className="w-5 h-5 animate-spin" />}
            {processing
              ? progress.total > 0
                ? `Reading page ${progress.current} of ${progress.total}…`
                : "Loading…"
              : "Convert to Word"}
          </button>
        </div>
      )}

      {processing && progress.total > 0 && (
        <div className="space-y-1">
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-500 rounded-full transition-all duration-300"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-400">{progress.current} / {progress.total} pages</p>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>
      )}

      {result && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-green-800">Word file ready</p>
            <p className="text-xs text-green-600 mt-0.5">
              {stats.words.toLocaleString("en-IN")} words from {stats.pages} page{stats.pages === 1 ? "" : "s"}
              {stats.headings > 0 ? ` · ${stats.headings} heading${stats.headings === 1 ? "" : "s"} detected` : ""} — check formatting before sharing
            </p>
          </div>
          <button
            onClick={() => downloadBlob(result, outName)}
            className="flex items-center gap-2 bg-sky-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-sky-700 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download .docx
          </button>
        </div>
      )}
    </div>
  );
}
