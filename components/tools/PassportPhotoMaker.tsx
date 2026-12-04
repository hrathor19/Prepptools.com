"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Download, Wand2, Printer, Info } from "lucide-react";
import FileDropZone from "./shared/FileDropZone";
import { downloadBlob } from "./shared/DownloadButton";
import CropFrame, { loadImageFile, renderCrop, type CropRect } from "./shared/CropFrame";
import { removeBackground, canvasToBlob, formatMB, type ModelProgress } from "./shared/backgroundRemoval";
import type { ToolProps } from "@/lib/tool-types";

const DPI = 300;
const mmToPx = (mm: number) => Math.round((mm / 25.4) * DPI);

type Spec = { id: string; label: string; wMM: number; hMM: number; bg: string; note: string };

const SPECS: Spec[] = [
  { id: "in-passport", label: "India passport / OCI (2 × 2 in)", wMM: 51, hMM: 51, bg: "#ffffff", note: "Passport Seva: 2 × 2 in (51 × 51 mm), white background, face centred, both ears visible." },
  { id: "in-35x45", label: "India forms, PAN, exams (3.5 × 4.5 cm)", wMM: 35, hMM: 45, bg: "#ffffff", note: "The common Indian “passport size” for forms, PAN applications and exams: 35 × 45 mm, light background." },
  { id: "us", label: "US passport / visa (2 × 2 in)", wMM: 51, hMM: 51, bg: "#ffffff", note: "2 × 2 in, plain white or off-white background, head 1–1⅜ in from chin to top of hair, no glasses." },
  { id: "uk", label: "UK passport (35 × 45 mm)", wMM: 35, hMM: 45, bg: "#eeeeee", note: "35 × 45 mm, plain cream or light grey background, head 29–34 mm from chin to crown." },
  { id: "schengen", label: "Schengen visa (35 × 45 mm)", wMM: 35, hMM: 45, bg: "#eeeeee", note: "35 × 45 mm, light uniform background, face 70–80% of the photo height." },
  { id: "canada", label: "Canada passport (50 × 70 mm)", wMM: 50, hMM: 70, bg: "#ffffff", note: "50 × 70 mm, plain white or light background, face 31–36 mm from chin to crown." },
  { id: "australia", label: "Australia passport (35 × 45 mm)", wMM: 35, hMM: 45, bg: "#eeeeee", note: "35 × 45 mm, plain light grey or white background, face 32–36 mm from chin to crown." },
  { id: "china", label: "China visa (33 × 48 mm)", wMM: 33, hMM: 48, bg: "#ffffff", note: "33 × 48 mm, white background, head 28–33 mm wide." },
];

const BACKGROUNDS = [
  { label: "Keep original", value: "original" },
  { label: "White", value: "#ffffff" },
  { label: "Light grey", value: "#eeeeee" },
  { label: "Light blue", value: "#dbeafe" },
  { label: "Blue", value: "#4a90d9" },
];

export default function PassportPhotoMaker({ preset }: ToolProps) {
  const [specId, setSpecId] = useState(typeof preset?.spec === "string" && SPECS.some((s) => s.id === preset.spec) ? preset.spec : "in-35x45");
  const spec = SPECS.find((s) => s.id === specId)!;
  const [files, setFiles] = useState<File[]>([]);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [cutout, setCutout] = useState<HTMLCanvasElement | null>(null);
  const [bg, setBg] = useState("original");
  const [rect, setRect] = useState<CropRect | null>(null);
  const [copies, setCopies] = useState(0); // 0 = as many as fit
  const [single, setSingle] = useState<{ blob: Blob; url: string } | null>(null);
  const [bgStatus, setBgStatus] = useState<"idle" | "loading" | "working">("idle");
  const [progress, setProgress] = useState<ModelProgress | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const outW = mmToPx(spec.wMM), outH = mmToPx(spec.hMM);

  async function onFiles(f: File[]) {
    setFiles(f);
    setImage(null);
    setCutout(null);
    setSingle(null);
    setBg("original");
    setError("");
    if (!f[0]) return;
    try {
      const img = await loadImageFile(f[0]);
      urls.current.push(img.src);
      setImage(img);
    } catch {
      setError("Couldn't open this image. Try a JPG or PNG.");
    }
  }

  const onCrop = useCallback((r: CropRect) => { setRect(r); setSingle(null); }, []);

  async function chooseBackground(value: string) {
    setBg(value);
    setSingle(null);
    if (value === "original" || cutout || !files[0]) return;
    setBgStatus("loading");
    setError("");
    try {
      const c = await removeBackground(files[0], (p) => { setProgress(p); if (p.done) setBgStatus("working"); });
      setCutout(c);
    } catch (e) {
      console.error(e);
      setBg("original");
      setError("Couldn't replace the background (the AI model needs an internet connection the first time). You can still use the original background — choose a photo taken against a plain wall.");
    } finally {
      setBgStatus("idle");
    }
  }

  /** The finished single photo at 300 DPI. */
  function renderSingle(): HTMLCanvasElement | null {
    if (!image || !rect) return null;
    if (bg === "original" || !cutout) return renderCrop(image, rect, outW, outH, "#ffffff");
    // The cut-out may differ in size from the original; scale the crop to match.
    const kx = cutout.width / image.naturalWidth, ky = cutout.height / image.naturalHeight;
    return renderCrop(cutout, { sx: rect.sx * kx, sy: rect.sy * ky, sw: rect.sw * kx, sh: rect.sh * ky }, outW, outH, bg);
  }

  async function makeSingle() {
    setBusy(true);
    try {
      const c = renderSingle();
      if (!c) return;
      const blob = await canvasToBlob(c, "image/jpeg", 0.95);
      const url = URL.createObjectURL(blob);
      urls.current.push(url);
      setSingle({ blob, url });
    } finally {
      setBusy(false);
    }
  }

  /** Lays out copies on a 6 × 4 in (landscape) print sheet with cut guides. */
  function renderSheet(photo: HTMLCanvasElement): { canvas: HTMLCanvasElement; count: number } {
    const sheetW = 6 * DPI, sheetH = 4 * DPI, gap = mmToPx(3), margin = mmToPx(4);
    const cols = Math.max(1, Math.floor((sheetW - 2 * margin + gap) / (outW + gap)));
    const rows = Math.max(1, Math.floor((sheetH - 2 * margin + gap) / (outH + gap)));
    const max = cols * rows;
    const count = copies > 0 ? Math.min(copies, max) : max;
    const canvas = document.createElement("canvas");
    canvas.width = sheetW;
    canvas.height = sheetH;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sheetW, sheetH);
    const gridW = cols * outW + (cols - 1) * gap, gridH = rows * outH + (rows - 1) * gap;
    const x0 = (sheetW - gridW) / 2, y0 = (sheetH - gridH) / 2;
    ctx.strokeStyle = "#cccccc";
    ctx.lineWidth = 2;
    for (let i = 0; i < count; i++) {
      const x = x0 + (i % cols) * (outW + gap), y = y0 + Math.floor(i / cols) * (outH + gap);
      ctx.drawImage(photo, x, y, outW, outH);
      ctx.strokeRect(x - 1, y - 1, outW + 2, outH + 2);
    }
    return { canvas, count };
  }

  async function downloadSheet(type: "jpg" | "pdf") {
    const photo = renderSingle();
    if (!photo) return;
    setBusy(true);
    try {
      const { canvas } = renderSheet(photo);
      if (type === "jpg") {
        downloadBlob(await canvasToBlob(canvas, "image/jpeg", 0.95), `passport-photos-4x6-${spec.id}.jpg`);
      } else {
        const { default: jsPDF } = await import("jspdf");
        const pdf = new jsPDF({ orientation: "landscape", unit: "in", format: [6, 4] });
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 6, 4);
        downloadBlob(pdf.output("blob"), `passport-photos-4x6-${spec.id}.pdf`);
      }
    } finally {
      setBusy(false);
    }
  }

  const fits = (() => {
    const gap = mmToPx(3), margin = mmToPx(4);
    return Math.max(1, Math.floor((6 * DPI - 2 * margin + gap) / (outW + gap))) * Math.max(1, Math.floor((4 * DPI - 2 * margin + gap) / (outH + gap)));
  })();
  const pct = progress && progress.total ? Math.round((progress.loaded / progress.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="pp-spec" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Photo size</label>
        <select id="pp-spec" value={specId} onChange={(e) => { setSpecId(e.target.value); setSingle(null); }}
          className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-violet-400">
          {SPECS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <p className="flex items-start gap-1.5 text-xs text-gray-500 dark:text-gray-400 mt-2">
          <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <span>{spec.note} Output: {outW} × {outH} px at 300 DPI. Rules can change — check the official guidance before you submit.</span>
        </p>
      </div>

      <FileDropZone
        accept="image/jpeg,image/png,image/webp"
        files={files}
        onFiles={onFiles}
        label="Click or drag a photo of your face here"
        hint="Face the camera, neutral expression, even lighting, no shadows"
        maxSizeMB={25}
      />

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

      {image && (
        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 text-center">1. Position your face</p>
            <CropFrame image={image} aspect={spec.wMM / spec.hMM} onChange={onCrop} guides="face" maxWidth={280} />
          </div>

          <div className="space-y-5">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">2. Background</p>
              <div className="flex flex-wrap gap-2">
                {BACKGROUNDS.map((b) => (
                  <button key={b.value} onClick={() => chooseBackground(b.value)} aria-pressed={bg === b.value} disabled={bgStatus !== "idle"}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-sm transition-colors disabled:opacity-60 ${
                      bg === b.value ? "border-violet-500 ring-2 ring-violet-200 text-violet-700 dark:text-violet-300" : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-violet-300"
                    }`}>
                    {b.value !== "original" && <span className="w-4 h-4 rounded-full border border-gray-300" style={{ background: b.value }} />}
                    {b.label}
                  </button>
                ))}
              </div>
              {bgStatus !== "idle" ? (
                <div className="mt-2" aria-live="polite">
                  <p className="flex items-center gap-2 text-xs text-gray-500"><Loader2 className="w-3.5 h-3.5 animate-spin" />
                    {bgStatus === "loading" && progress?.total ? `Downloading AI model: ${formatMB(progress.loaded)} of ${formatMB(progress.total)} (${pct}%)` : "Removing background…"}
                  </p>
                </div>
              ) : (
                <p className="flex items-center gap-1.5 text-xs text-gray-400 mt-2"><Wand2 className="w-3.5 h-3.5" /> Changing the colour uses on-device AI (about 25 MB download the first time).</p>
              )}
            </div>

            {spec.bg !== "#ffffff" && bg === "original" && (
              <p className="text-xs text-gray-500">Tip: this document usually wants a light grey or cream background.</p>
            )}

            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">3. Create</p>
              <button onClick={makeSingle} disabled={busy || !rect || bgStatus !== "idle"}
                className="flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-violet-700 disabled:opacity-60 transition-colors">
                {busy && <Loader2 className="w-5 h-5 animate-spin" />} Make passport photo
              </button>
            </div>
          </div>
        </div>
      )}

      {single && (
        <div className="space-y-5 border-t border-gray-100 dark:border-gray-700 pt-5">
          <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={single.url} alt="Your passport photo" className="w-40 border border-gray-200 dark:border-gray-700 shadow-sm" style={{ aspectRatio: `${spec.wMM} / ${spec.hMM}` }} />
            <div className="space-y-3 flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-300">{spec.wMM} × {spec.hMM} mm · {outW} × {outH} px · 300 DPI JPG</p>
              <button onClick={() => downloadBlob(single.blob, `passport-photo-${spec.id}.jpg`)}
                className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors">
                <Download className="w-5 h-5" /> Download photo
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100"><Printer className="w-4 h-4" /> Printable 4 × 6 in sheet</p>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <label htmlFor="pp-copies" className="text-gray-600 dark:text-gray-300">Copies</label>
              <select id="pp-copies" value={copies} onChange={(e) => setCopies(Number(e.target.value))}
                className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-lg px-2 py-1.5 text-sm text-gray-800 dark:text-gray-100">
                <option value={0}>As many as fit ({fits})</option>
                {Array.from({ length: fits }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => downloadSheet("jpg")} disabled={busy}
                className="flex items-center gap-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-60">
                <Download className="w-4 h-4" /> Sheet as JPG
              </button>
              <button onClick={() => downloadSheet("pdf")} disabled={busy}
                className="flex items-center gap-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-60">
                <Download className="w-4 h-4" /> Sheet as PDF
              </button>
            </div>
            <p className="text-xs text-gray-400">Print at 100% / “actual size” on 4 × 6 in (10 × 15 cm) photo paper — don&apos;t use “fit to page”. Cut along the grey lines.</p>
          </div>
        </div>
      )}
    </div>
  );
}
