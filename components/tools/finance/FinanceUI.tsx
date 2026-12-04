"use client";

// Shared building blocks for the finance calculators (PPF, RD, HRA, gratuity,
// NPS, prepayment, in-hand salary). Visual language matches SIPCalculator /
// FDCalculator, with dark-mode variants.

import { useId } from "react";

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

/** ₹1,23,45,678 → "₹1.23 Cr" / "₹12.35 L" for compact hints. */
export function inrShort(n: number) {
  const a = Math.abs(n);
  if (a >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (a >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return inr(n);
}

export const num = (v: string) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

const inputCls =
  "w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400";

export function NumberField({
  label, value, onChange, prefix, suffix, hint, min, max, step, placeholder,
}: {
  label: string; value: string; onChange: (v: string) => void;
  prefix?: string; suffix?: string; hint?: string; min?: number; max?: number; step?: number | string; placeholder?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputCls} ${prefix ? "pl-8" : ""} ${suffix ? "pr-14" : ""}`}
        />
        {suffix && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
    </div>
  );
}

export function SelectField({ label, value, onChange, options, hint }: {
  label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
    </div>
  );
}

/** Two-to-three way segmented choice. */
export function Segmented<T extends string>({ label, value, onChange, options }: {
  label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[];
}) {
  return (
    <div>
      <p className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</p>
      <div role="radiogroup" aria-label={label} className="inline-flex w-full rounded-xl border border-gray-300 dark:border-gray-600 p-1 bg-gray-50 dark:bg-gray-900">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              value === o.value
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Checkbox({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start gap-2.5">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-blue-600" />
      <label htmlFor={id} className="text-sm text-gray-700 dark:text-gray-300">
        {label}
        {hint && <span className="block text-xs text-gray-500 dark:text-gray-400">{hint}</span>}
      </label>
    </div>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2.5">{children}</p>;
}

export function Hero({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-blue-600 text-white rounded-xl p-6 text-center" aria-live="polite">
      <p className="text-sm text-blue-100 mb-1">{label}</p>
      <p className="text-3xl sm:text-4xl font-bold tabular-nums">{value}</p>
      {sub && <p className="text-sm text-blue-100 mt-1">{sub}</p>}
    </div>
  );
}

const tones = {
  blue: "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300",
  green: "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300",
  amber: "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300",
  gray: "bg-gray-50 dark:bg-gray-900/40 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-100",
  red: "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300",
};

export function Stat({ label, value, tone = "gray", note }: { label: string; value: string; tone?: keyof typeof tones; note?: string }) {
  return (
    <div className={`border rounded-xl p-4 text-center ${tones[tone]}`}>
      <p className="text-xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{label}</p>
      {note && <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">{note}</p>}
    </div>
  );
}

/** Two-part proportion bar, e.g. invested vs returns. */
export function SplitBar({ a, b, aLabel, bLabel }: { a: number; b: number; aLabel: string; bLabel: string }) {
  const total = a + b;
  const pct = total > 0 ? (a / total) * 100 : 0;
  return (
    <div className="bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
      <div className="h-5 rounded-full overflow-hidden bg-green-200 dark:bg-green-800/60 flex" role="img" aria-label={`${aLabel} ${pct.toFixed(1)}%, ${bLabel} ${(100 - pct).toFixed(1)}%`}>
        <div className="h-full bg-blue-500 transition-all" style={{ width: `${pct.toFixed(1)}%` }} />
      </div>
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
        <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-blue-500" />{aLabel} {pct.toFixed(1)}%</span>
        <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-green-200 dark:bg-green-800/60" />{bLabel} {(100 - pct).toFixed(1)}%</span>
      </div>
    </div>
  );
}

export function DataTable({ caption, head, rows, collapsible = true }: {
  caption: string; head: string[]; rows: (string | number)[][]; collapsible?: boolean;
}) {
  const table = (
    <div className="overflow-x-auto max-h-96 overflow-y-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900">
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 ${i === 0 ? "text-left" : "text-right"}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
          {rows.map((r, ri) => (
            <tr key={ri}>
              {r.map((c, ci) => (
                <td key={ci} className={`px-4 py-2 tabular-nums ${ci === 0 ? "text-left text-gray-600 dark:text-gray-300" : "text-right text-gray-800 dark:text-gray-100"}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  if (!collapsible) return <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">{table}</div>;
  return (
    <details className="group border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-900/40 flex items-center justify-between">
        {caption}
        <span className="text-xs font-normal text-gray-400 group-open:hidden">Show</span>
        <span className="text-xs font-normal text-gray-400 hidden group-open:inline">Hide</span>
      </summary>
      {table}
    </details>
  );
}

export function Disclaimer({ children }: { children?: React.ReactNode }) {
  return (
    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
      {children ? <>{children} </> : null}
      Estimates for planning — check with your bank/employer/a tax advisor.
    </p>
  );
}
