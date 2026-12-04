"use client";

import { Download } from "lucide-react";

type Cell = string | number | null | undefined;

function escapeCell(v: Cell) {
  let s = v === null || v === undefined ? "" : String(v);
  // Neutralise spreadsheet formula injection (=, +, -, @, tab, CR at start).
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function ExportCsvButton({ filename, headers, rows, disabled }: {
  filename: string; headers: string[]; rows: Cell[][]; disabled?: boolean;
}) {
  function download() {
    const csv = [headers, ...rows].map((r) => r.map(escapeCell).join(",")).join("\r\n");
    // BOM so Excel opens UTF-8 (₹, names) correctly.
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={download}
      disabled={disabled || rows.length === 0}
      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Download className="h-4 w-4" /> Export CSV
    </button>
  );
}
