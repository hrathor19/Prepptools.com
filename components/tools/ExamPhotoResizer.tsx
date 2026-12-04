"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, CheckCircle2, XCircle, Info, Download } from "lucide-react";
import FileDropZone from "./shared/FileDropZone";
import { downloadBlob } from "./shared/DownloadButton";
import CropFrame, { loadImageFile, renderCrop, type CropRect } from "./shared/CropFrame";
import { EXAM_SPECS, getExamSpec, type DocSpec } from "./shared/examSpecs";
import { fitJpeg, type FitResult } from "./shared/jpegFit";
import type { ToolProps } from "@/lib/tool-types";

type DocKey = "photo" | "signature" | "thumb" | "declaration";
const CUSTOM = "custom";

function kb(bytes: number) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function ExamPhotoResizer({ preset }: ToolProps) {
  const initialExam = getExamSpec(typeof preset?.exam === "string" ? preset.exam : undefined)?.id ?? "ibps";
  const [examId, setExamId] = useState<string>(initialExam);
  const [docKey, setDocKey] = useState<DocKey>(preset?.doc === "signature" ? "signature" : "photo");
  const [custom, setCustom] = useState<DocSpec>({ label: "Custom", width: 200, height: 230, exactPixels: true, minKB: 20, maxKB: 50 });
  const [files, setFiles] = useState<File[]>([]);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [rect, setRect] = useState<CropRect | null>(null);
  const [result, setResult] = useState<(FitResult & { url: string; width: number; height: number }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const exam = getExamSpec(examId);
  const docs = exam ? (Object.entries(exam.docs) as [DocKey, DocSpec][]) : [];
  const spec: DocSpec = examId === CUSTOM ? custom : (exam?.docs[docKey] ?? exam?.docs.photo ?? custom);

  async function onFiles(f: File[]) {
    setFiles(f);
    setResult(null);
    setError("");
    setImage(null);
    if (!f[0]) return;
    try {
      const img = await loadImageFile(f[0]);
      urls.current.push(img.src);
      setImage(img);
    } catch {
      setError("Couldn't open this image. Try a JPG or PNG.");
    }
  }

  const onCrop = useCallback((r: CropRect) => { setRect(r); setResult(null); }, []);

  async function make() {
    if (!image || !rect) return;
    setBusy(true);
    setError("");
    try {
      const canvas = renderCrop(image, rect, spec.width, spec.height, "#ffffff");
      const fit = await fitJpeg(canvas, spec.minKB, spec.maxKB);
      const url = URL.createObjectURL(fit.blob);
      urls.current.push(url);
      setResult({ ...fit, url, width: spec.width, height: spec.height });
    } catch (e) {
      console.error(e);
      setError("Something went wrong while resizing. Please try another image.");
    } finally {
      setBusy(false);
    }
  }

  const sizeOk = result ? result.blob.size <= spec.maxKB * 1024 && result.blob.size >= spec.minKB * 1024 : false;
  const checks = result ? [
    { ok: result.width === spec.width && result.height === spec.height, label: `Dimensions ${result.width} × ${result.height} px`, need: `${spec.width} × ${spec.height} px` },
    { ok: sizeOk, label: `File size ${kb(result.blob.size)}`, need: `${spec.minKB}–${spec.maxKB} KB` },
    { ok: true, label: "Format JPG / JPEG", need: "JPG" },
  ] : [];

  const fileName = `${examId === CUSTOM ? "resized" : examId}-${docKey === "photo" ? "photo" : docKey}.jpg`;

  return (
    <div className="space-y-6">
      {/* Exam + document */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="exam" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Exam</label>
          <select id="exam" value={examId} onChange={(e) => { setExamId(e.target.value); setDocKey("photo"); setResult(null); }}
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-400">
            {EXAM_SPECS.map((e) => <option key={e.id} value={e.id}>{e.name} — {e.covers.split(",")[0]}{e.covers.includes(",") ? " & more" : ""}</option>)}
            <option value={CUSTOM}>Custom size…</option>
          </select>
        </div>
        {examId !== CUSTOM && (
          <div>
            <p className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Document</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Document type">
              {docs.map(([k, d]) => (
                <button key={k} role="radio" aria-checked={docKey === k} onClick={() => { setDocKey(k); setResult(null); }}
                  className={`px-3 py-2 rounded-xl border text-sm font-medium transition-colors ${
                    docKey === k ? "bg-violet-600 text-white border-violet-600" : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-violet-300"
                  }`}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {examId === CUSTOM && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {([["width", "Width (px)"], ["height", "Height (px)"], ["minKB", "Min size (KB)"], ["maxKB", "Max size (KB)"]] as const).map(([k, label]) => (
            <div key={k}>
              <label htmlFor={`custom-${k}`} className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
              <input id={`custom-${k}`} type="number" min={k.endsWith("KB") ? 1 : 20} value={custom[k]}
                onChange={(e) => { setCustom((c) => ({ ...c, [k]: Math.max(0, Number(e.target.value)) })); setResult(null); }}
                className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </div>
          ))}
        </div>
      )}

      {/* Requirement summary */}
      <div className="rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-900/20 p-4 text-sm">
        <p className="font-semibold text-violet-900 dark:text-violet-200">
          {examId === CUSTOM ? "Custom" : `${exam?.name} · ${spec.label}`}: {spec.width} × {spec.height} px · {spec.minKB}–{spec.maxKB} KB · JPG
          {!spec.exactPixels && examId !== CUSTOM && <span className="font-normal"> (recommended size)</span>}
        </p>
        {spec.note && <p className="text-violet-800 dark:text-violet-300 mt-1">{spec.note}</p>}
        {exam && examId !== CUSTOM && docKey === "photo" && <p className="text-violet-800 dark:text-violet-300 mt-1">Background: {exam.background}</p>}
        {exam?.notes?.map((n) => <p key={n} className="text-violet-800 dark:text-violet-300 mt-1">{n}</p>)}
        <p className="flex items-start gap-1.5 text-xs text-violet-700 dark:text-violet-400 mt-2">
          <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          Requirements change between notifications. Always check the official notification for your exam and adjust with “Custom size” if it differs.
        </p>
      </div>

      <FileDropZone
        accept="image/jpeg,image/png,image/webp"
        files={files}
        onFiles={onFiles}
        label={`Click or drag your ${spec.label.toLowerCase()} here`}
        hint={docKey === "signature" ? "Sign in black ink on plain white paper and photograph it in good light" : "JPG, PNG or WebP — a phone photo is fine"}
        maxSizeMB={25}
      />

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

      {image && (
        <div className="space-y-4">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 text-center">Drag to position, zoom to frame</p>
          <CropFrame image={image} aspect={spec.width / spec.height} onChange={onCrop} guides={docKey === "photo" ? "face" : "none"} maxWidth={docKey === "photo" ? 260 : 360} />
          <div className="flex justify-center">
            <button onClick={make} disabled={busy || !rect}
              className="flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-violet-700 disabled:opacity-60 transition-colors">
              {busy && <Loader2 className="w-5 h-5 animate-spin" />}
              {busy ? "Resizing…" : `Create ${spec.width}×${spec.height} JPG`}
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-4 border-t border-gray-100 dark:border-gray-700 pt-5">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result.url} alt="Resized result" className="border border-gray-200 dark:border-gray-700 rounded-lg max-w-[200px] max-h-[200px] object-contain bg-white"
              style={{ width: Math.min(200, result.width), aspectRatio: `${result.width} / ${result.height}` }} />
            <ul className="space-y-2 flex-1" aria-label="Requirement checks">
              {checks.map((c) => (
                <li key={c.label} className="flex items-center gap-2 text-sm">
                  {c.ok ? <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" /> : <XCircle className="w-5 h-5 text-red-600 shrink-0" />}
                  <span className="text-gray-800 dark:text-gray-100">{c.label}</span>
                  <span className="text-gray-400 text-xs">(needs {c.need})</span>
                </li>
              ))}
            </ul>
          </div>
          {result.padded > 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5">
              The image was naturally smaller than {spec.minKB} KB, so we added harmless padding inside the file to meet the minimum. The picture itself is unchanged.
            </p>
          )}
          {result.overMax && (
            <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
              Couldn&apos;t get under {spec.maxKB} KB at this pixel size. Crop tighter around the subject or use a plainer background, then try again.
            </p>
          )}
          <button onClick={() => downloadBlob(result.blob, fileName)}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors">
            <Download className="w-5 h-5" /> Download {fileName}
          </button>
        </div>
      )}
    </div>
  );
}
