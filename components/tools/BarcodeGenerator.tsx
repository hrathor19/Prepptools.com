"use client";

import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { Download } from "lucide-react";
import { btnSecondary, ErrorNote, inputCls, labelCls } from "./ToolKit";

type Format = "CODE128" | "EAN13" | "EAN8" | "UPC" | "CODE39" | "ITF14";

const FORMATS: { id: Format; label: string; hint: string; sample: string }[] = [
  { id: "CODE128", label: "Code 128", hint: "Any letters, numbers and symbols. Best general-purpose choice (shipping labels, inventory).", sample: "PREPP-2026-0042" },
  { id: "EAN13", label: "EAN-13", hint: "12 digits (the 13th check digit is added for you). Used on retail products in India, Europe and most of the world.", sample: "890123456789" },
  { id: "EAN8", label: "EAN-8", hint: "7 digits (check digit added). For small retail packages.", sample: "8901234" },
  { id: "UPC", label: "UPC-A", hint: "11 digits (check digit added). Retail products in the US and Canada.", sample: "03600029145" },
  { id: "CODE39", label: "Code 39", hint: "Uppercase A–Z, 0–9 and - . $ / + % space. Common on ID badges and older systems.", sample: "EMP-1024" },
  { id: "ITF14", label: "ITF-14", hint: "13 digits (check digit added). Printed on cartons and outer cases.", sample: "1890123456789" },
];

/** GS1 mod-10 check digit for EAN/UPC/ITF. */
function gs1Check(digits: string) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    const d = Number(digits[digits.length - 1 - i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  return String((10 - (sum % 10)) % 10);
}

const DIGIT_LEN: Partial<Record<Format, number>> = { EAN13: 13, EAN8: 8, UPC: 12, ITF14: 14 };

/** Returns the value to encode, or an error message. */
function prepare(format: Format, raw: string): { value?: string; error?: string; note?: string } {
  const v = raw.trim();
  if (!v) return { error: "Enter a value to encode." };
  const full = DIGIT_LEN[format];
  if (full) {
    if (!/^\d+$/.test(v)) return { error: "Only digits are allowed for this format." };
    if (v.length === full - 1) return { value: v + gs1Check(v), note: `Check digit ${gs1Check(v)} added.` };
    if (v.length === full) {
      const expected = gs1Check(v.slice(0, -1));
      if (v.at(-1) !== expected) return { error: `The last digit should be ${expected} (check digit). Enter ${full - 1} digits and it will be calculated for you.` };
      return { value: v };
    }
    return { error: `Enter ${full - 1} digits (or ${full} including the check digit). You entered ${v.length}.` };
  }
  if (format === "CODE39") {
    const up = v.toUpperCase();
    if (!/^[0-9A-Z\-. $/+%]+$/.test(up)) return { error: "Code 39 supports only A–Z, 0–9, space and - . $ / + %." };
    return { value: up, note: up !== v ? "Converted to uppercase (Code 39 has no lowercase)." : undefined };
  }
  // CODE128: printable ASCII
  if (!/^[\x20-\x7E]+$/.test(v)) return { error: "Code 128 supports standard keyboard characters (no emoji or accented letters)." };
  if (v.length > 80) return { error: "Keep it under 80 characters so scanners can read it." };
  return { value: v };
}

export default function BarcodeGenerator() {
  const [format, setFormat] = useState<Format>("CODE128");
  const [value, setValue] = useState(FORMATS[0].sample);
  const [barWidth, setBarWidth] = useState(2);
  const [height, setHeight] = useState(90);
  const [showText, setShowText] = useState(true);
  const [color, setColor] = useState("#000000");
  const [bg, setBg] = useState("#ffffff");
  const svgRef = useRef<SVGSVGElement>(null);

  const prepared = prepare(format, value);
  const [renderError, setRenderError] = useState("");

  useEffect(() => {
    if (!svgRef.current || !prepared.value) return;
    let valid = true;
    try {
      JsBarcode(svgRef.current, prepared.value, {
        format, width: barWidth, height, displayValue: showText, lineColor: color, background: bg,
        margin: 12, fontSize: 16, font: "monospace",
        valid: (ok: boolean) => { valid = ok; },
      });
    } catch {
      valid = false;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reflects the library's validation result
    setRenderError(valid ? "" : "This value can't be encoded in the selected format.");
  }, [prepared.value, format, barWidth, height, showText, color, bg]);

  function changeFormat(f: Format) {
    setFormat(f);
    setValue(FORMATS.find((x) => x.id === f)!.sample);
  }

  function downloadSvg() {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `barcode-${format.toLowerCase()}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadPng() {
    if (!prepared.value) return;
    const canvas = document.createElement("canvas");
    // Render at 3× for print-quality PNGs.
    JsBarcode(canvas, prepared.value, {
      format, width: barWidth * 3, height: height * 3, displayValue: showText, lineColor: color, background: bg,
      margin: 36, fontSize: 48, font: "monospace",
    });
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `barcode-${format.toLowerCase()}.png`;
    a.click();
  }

  const info = FORMATS.find((f) => f.id === format)!;
  const error = prepared.error || renderError;

  return (
    <div className="space-y-5">
      <div>
        <p className={labelCls}>Barcode type</p>
        <div className="flex flex-wrap gap-2">
          {FORMATS.map((f) => (
            <button key={f.id} onClick={() => changeFormat(f.id)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors ${format === f.id ? "bg-blue-600 text-white border-blue-600" : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-blue-300"}`}>
              {f.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">{info.hint}</p>
      </div>

      <div>
        <label htmlFor="bc-value" className={labelCls}>Value</label>
        <input id="bc-value" value={value} onChange={(e) => setValue(e.target.value)} className={`${inputCls} font-mono`} spellCheck={false} />
        {prepared.note && !error && <p className="text-xs text-green-600 dark:text-green-400 mt-1">{prepared.note}</p>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
        <label className="flex flex-col gap-1 text-gray-600 dark:text-gray-300">Bar width: {barWidth}
          <input type="range" min={1} max={4} step={1} value={barWidth} onChange={(e) => setBarWidth(Number(e.target.value))} className="accent-blue-600" />
        </label>
        <label className="flex flex-col gap-1 text-gray-600 dark:text-gray-300">Height: {height}px
          <input type="range" min={40} max={200} step={10} value={height} onChange={(e) => setHeight(Number(e.target.value))} className="accent-blue-600" />
        </label>
        <label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">Bars
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-10 rounded border border-gray-300" />
        </label>
        <label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">Background
          <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-8 w-10 rounded border border-gray-300" />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
        <input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} className="accent-blue-600" />Show the number under the barcode
      </label>

      {error && <ErrorNote>{error}</ErrorNote>}
      {/* Kept mounted so JsBarcode can redraw into it once the value is valid again. */}
      <div className={`${error ? "hidden" : "flex"} flex-col items-center gap-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white p-6 overflow-x-auto`}>
        <svg ref={svgRef} role="img" aria-label={`${info.label} barcode for ${prepared.value ?? ""}`} />
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={downloadPng} disabled={!!error} className={btnSecondary}><Download className="w-4 h-4" />PNG (print quality)</button>
        <button onClick={downloadSvg} disabled={!!error} className={btnSecondary}><Download className="w-4 h-4" />SVG (vector)</button>
      </div>
      <p className="text-xs text-gray-400">
        For products sold in shops you need an official GS1 barcode number (GS1 India issues them) — this tool draws the barcode, it doesn&apos;t register a number.
        Keep dark bars on a light background so scanners can read it.
      </p>
    </div>
  );
}
