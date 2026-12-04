"use client";

import { useState } from "react";
import type { DailyPoint } from "@/lib/admin-format";

type Unit = "inr" | "count";

const fmt = (unit: Unit, n: number) =>
  unit === "inr"
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n)
    : n.toLocaleString("en-IN");

/** Round the axis max up to 1, 2 or 5 × 10ⁿ so gridline labels stay clean. */
function niceMax(v: number, unit: Unit) {
  if (v <= 0) return unit === "inr" ? 100 : 4;
  const pow = 10 ** Math.floor(Math.log10(v));
  const step = [1, 2, 5, 10].find((m) => m * pow >= v)!;
  return Math.max(step * pow, unit === "count" ? 2 : 0);
}

/**
 * Single-series daily bars. Bars rise from a shared baseline with 4px rounded
 * tops and a 2px gap; each bar has a hover tooltip. A visually hidden table
 * carries the same numbers for screen readers.
 *
 * `value` is plotted. For unit="inr", `count` is shown in the tooltip as the
 * number of `countNoun`s (e.g. sales).
 */
export default function DailyBarChart({ data, unit = "inr", caption, emptyText = "No data in this period", countNoun = "sale" }: {
  data: DailyPoint[]; unit?: Unit; caption: string; emptyText?: string; countNoun?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.value)), unit);
  const empty = data.every((d) => d.value === 0);
  const ticks = [max, max / 2, 0];
  const active = hover !== null ? data[hover] : null;

  return (
    <div className="relative">
      <div className="flex gap-3">
        <div className="flex h-48 flex-col justify-between text-right text-[11px] tabular-nums text-gray-400" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} className="leading-none">{fmt(unit, t)}</span>
          ))}
        </div>

        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-0 flex h-48 flex-col justify-between" aria-hidden="true">
            <div className="border-t border-dashed border-gray-100" />
            <div className="border-t border-dashed border-gray-100" />
            <div className="border-t border-gray-200" />
          </div>

          <div className="relative flex h-48 items-end gap-[2px]" onMouseLeave={() => setHover(null)} aria-hidden="true">
            {data.map((d, i) => (
              <div key={d.key} className="flex h-full flex-1 items-end" onMouseEnter={() => setHover(i)}>
                <div
                  className={`w-full rounded-t-[4px] transition-colors ${
                    hover === i ? "bg-blue-700" : hover === null ? "bg-blue-600" : "bg-blue-600/45"
                  }`}
                  style={{ height: d.value > 0 ? `max(${(d.value / max) * 100}%, 3px)` : 0 }}
                />
              </div>
            ))}
          </div>

          {active && hover !== null && (
            <div
              className="pointer-events-none absolute -top-2 z-10 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-lg"
              style={{
                left: `${((hover + 0.5) / data.length) * 100}%`,
                transform: `translate(${hover < 4 ? "0%" : hover > data.length - 5 ? "-100%" : "-50%"}, -100%)`,
              }}
            >
              <p className="whitespace-nowrap text-xs text-gray-500">{active.label}</p>
              <p className="whitespace-nowrap text-sm font-semibold tabular-nums text-gray-900">{fmt(unit, active.value)}</p>
              {unit === "inr" && (
                <p className="whitespace-nowrap text-xs text-gray-500">
                  {active.count} {countNoun}{active.count === 1 ? "" : "s"}
                </p>
              )}
            </div>
          )}

          <div className="mt-2 flex justify-between text-[11px] text-gray-400" aria-hidden="true">
            <span>{data[0]?.label}</span>
            <span>{data[Math.floor(data.length / 2)]?.label}</span>
            <span>{data[data.length - 1]?.label}</span>
          </div>

          {empty && (
            <div className="absolute inset-x-0 top-0 flex h-48 items-center justify-center">
              <p className="rounded-full bg-white px-3 py-1 text-xs text-gray-500 ring-1 ring-gray-200">{emptyText}</p>
            </div>
          )}
        </div>
      </div>

      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr><th>Date</th><th>Value</th>{unit === "inr" && <th>Count</th>}</tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}><td>{d.label}</td><td>{fmt(unit, d.value)}</td>{unit === "inr" && <td>{d.count}</td>}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
