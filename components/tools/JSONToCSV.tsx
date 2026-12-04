"use client";

import { useMemo, useState } from "react";
import Papa from "papaparse";
import { ArrowLeftRight, Download } from "lucide-react";
import { CopyButton, ErrorNote, btnSecondary, downloadBlob, labelCls, panelCls, segBtn, textareaCls } from "./ToolKit";

type Mode = "json-to-csv" | "csv-to-json";

const SAMPLE_JSON = `[
  { "name": "Priya", "age": 28, "city": "Pune", "skills": ["SQL", "Python"], "address": { "pin": "411001" } },
  { "name": "Rohan", "age": 31, "city": "Delhi", "skills": ["Excel"], "address": { "pin": "110001" } }
]`;
const SAMPLE_CSV = `name,age,city
Priya,28,Pune
Rohan,31,Delhi`;

/** Flattens nested objects to dot keys; arrays of primitives join with "; ", other arrays become JSON. */
function flatten(value: unknown, prefix = "", out: Record<string, unknown> = {}) {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0 && prefix) out[prefix] = "";
    for (const [k, v] of entries) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  } else if (Array.isArray(value)) {
    out[prefix] = value.every((v) => v === null || typeof v !== "object") ? value.join("; ") : JSON.stringify(value);
  } else {
    out[prefix || "value"] = value ?? "";
  }
  return out;
}

/** Rebuilds nested objects from dot keys ("address.pin"). */
function unflatten(row: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(row)) {
    const parts = key.split(".");
    let cur = out;
    parts.forEach((p, i) => {
      if (i === parts.length - 1) cur[p] = val;
      else {
        if (typeof cur[p] !== "object" || cur[p] === null) cur[p] = {};
        cur = cur[p] as Record<string, unknown>;
      }
    });
  }
  return out;
}

export default function JSONToCSV() {
  const [mode, setMode] = useState<Mode>("json-to-csv");
  const [input, setInput] = useState(SAMPLE_JSON);
  const [delimiter, setDelimiter] = useState(",");
  const [nest, setNest] = useState(true);
  const [typed, setTyped] = useState(true);

  const result = useMemo((): { output: string; error: string; rows: number } => {
    if (!input.trim()) return { output: "", error: "", rows: 0 };
    if (mode === "json-to-csv") {
      let data: unknown;
      try {
        data = JSON.parse(input);
      } catch (e) {
        return { output: "", error: `Invalid JSON: ${(e as Error).message}`, rows: 0 };
      }
      const list = Array.isArray(data) ? data : [data];
      const rows = list.map((item) => flatten(item));
      const fields = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
      const output = Papa.unparse({ fields, data: rows.map((r) => fields.map((f) => r[f] ?? "")) }, { delimiter });
      return { output, error: "", rows: rows.length };
    }
    const parsed = Papa.parse<Record<string, unknown>>(input.trim(), { header: true, skipEmptyLines: true, dynamicTyping: typed, delimiter: delimiter === "auto" ? "" : delimiter });
    if (parsed.errors.length && !parsed.data.length) return { output: "", error: `CSV error on row ${(parsed.errors[0].row ?? 0) + 1}: ${parsed.errors[0].message}`, rows: 0 };
    const data = nest ? parsed.data.map(unflatten) : parsed.data;
    const warn = parsed.errors.length ? `Parsed with ${parsed.errors.length} warning(s), first on row ${(parsed.errors[0].row ?? 0) + 1}: ${parsed.errors[0].message}` : "";
    return { output: JSON.stringify(data, null, 2), error: warn, rows: data.length };
  }, [input, mode, delimiter, nest, typed]);

  function switchMode(next: Mode) {
    if (next === mode) return;
    // Carry the current output across so users can round-trip.
    setInput(result.output && !result.error ? result.output : next === "json-to-csv" ? SAMPLE_JSON : SAMPLE_CSV);
    setMode(next);
    if (next === "json-to-csv" && delimiter === "auto") setDelimiter(",");
  }

  function onFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => setInput(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  const outExt = mode === "json-to-csv" ? "csv" : "json";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => switchMode("json-to-csv")} className={segBtn(mode === "json-to-csv")}>JSON → CSV</button>
        <button onClick={() => switchMode("csv-to-json")} className={segBtn(mode === "csv-to-json")}>CSV → JSON</button>
        <button onClick={() => switchMode(mode === "json-to-csv" ? "csv-to-json" : "json-to-csv")} className="p-2 text-gray-400 hover:text-blue-600" aria-label="Swap direction">
          <ArrowLeftRight className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 ml-auto">
          <label htmlFor="delim" className="text-sm text-gray-600 dark:text-gray-300">Delimiter</label>
          <select id="delim" value={delimiter} onChange={(e) => setDelimiter(e.target.value)}
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100">
            <option value=",">Comma ,</option>
            <option value=";">Semicolon ;</option>
            <option value={"\t"}>Tab</option>
            <option value="|">Pipe |</option>
            {mode === "csv-to-json" && <option value="auto">Auto-detect</option>}
          </select>
        </div>
      </div>

      {mode === "csv-to-json" && (
        <div className="flex flex-wrap gap-4 text-sm text-gray-700 dark:text-gray-300">
          <label className="flex items-center gap-2"><input type="checkbox" checked={typed} onChange={(e) => setTyped(e.target.checked)} className="accent-blue-600" />Convert numbers &amp; true/false</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={nest} onChange={(e) => setNest(e.target.checked)} className="accent-blue-600" />Nest dot-keys (address.pin → {"{ address: { pin } }"})</label>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="jc-input" className={labelCls + " !mb-0"}>{mode === "json-to-csv" ? "JSON input" : "CSV input"}</label>
            <label className="text-xs text-blue-600 hover:underline cursor-pointer">
              Upload file
              <input type="file" accept={mode === "json-to-csv" ? ".json,application/json" : ".csv,text/csv,.tsv,.txt"} className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
            </label>
          </div>
          <textarea id="jc-input" value={input} onChange={(e) => setInput(e.target.value)} rows={16} spellCheck={false} className={`${textareaCls} font-mono`} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <p className={labelCls + " !mb-0"}>{mode === "json-to-csv" ? "CSV output" : "JSON output"} {result.rows > 0 && <span className="font-normal text-gray-400">· {result.rows} row{result.rows === 1 ? "" : "s"}</span>}</p>
            <div className="flex gap-2">
              <CopyButton text={result.output} className="!px-3 !py-1" />
              <button onClick={() => downloadBlob(mode === "json-to-csv" ? "﻿" + result.output : result.output, `converted.${outExt}`, mode === "json-to-csv" ? "text/csv" : "application/json")}
                disabled={!result.output} className={`${btnSecondary} !px-3 !py-1`}>
                <Download className="w-4 h-4" />Download
              </button>
            </div>
          </div>
          <pre className={`${panelCls} p-4 text-sm font-mono text-gray-800 dark:text-gray-100 overflow-auto h-[386px] whitespace-pre`}>{result.output}</pre>
        </div>
      </div>
      {result.error && <ErrorNote>{result.error}</ErrorNote>}
      <p className="text-xs text-gray-400">Nested objects become dot-separated columns (address.pin). Lists of plain values are joined with “; ”. Your data never leaves your browser.</p>
    </div>
  );
}
