"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, Pause, Flag, RotateCcw, Download, Maximize2 } from "lucide-react";
import { btnPrimary, btnSecondary, downloadBlob } from "./ToolKit";

type Lap = { n: number; lap: number; split: number };

function fmt(ms: number, withCentis = true) {
  const total = Math.floor(ms);
  const h = Math.floor(total / 3_600_000);
  const m = Math.floor((total % 3_600_000) / 60_000);
  const s = Math.floor((total % 60_000) / 1000);
  const cs = Math.floor((total % 1000) / 10);
  const pad = (x: number, l = 2) => String(x).padStart(l, "0");
  return `${h ? `${pad(h)}:` : ""}${pad(m)}:${pad(s)}${withCentis ? `.${pad(cs)}` : ""}`;
}

export default function Stopwatch() {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<Lap[]>([]);
  const startRef = useRef(0);   // performance.now() when the current run began
  const baseRef = useRef(0);    // ms accumulated before the current run
  const rafRef = useRef<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!running) return;
    const loop = () => {
      setElapsed(baseRef.current + performance.now() - startRef.current);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [running]);

  const toggle = useCallback(() => {
    if (running) {
      baseRef.current += performance.now() - startRef.current;
      setElapsed(baseRef.current);
      setRunning(false);
    } else {
      startRef.current = performance.now();
      setRunning(true);
    }
  }, [running]);

  const lap = useCallback(() => {
    if (!running) return;
    const split = baseRef.current + performance.now() - startRef.current;
    setLaps((prev) => {
      const last = prev[0]?.split ?? 0;
      return [{ n: prev.length + 1, lap: split - last, split }, ...prev];
    });
  }, [running]);

  const reset = useCallback(() => {
    setRunning(false);
    baseRef.current = 0;
    setElapsed(0);
    setLaps([]);
  }, []);

  // Keyboard shortcuts: Space start/stop, L lap, R reset (ignored while typing in a field).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      else if (e.key.toLowerCase() === "l") lap();
      else if (e.key.toLowerCase() === "r") reset();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, lap, reset]);

  const fastest = laps.length > 1 ? Math.min(...laps.map((l) => l.lap)) : null;
  const slowest = laps.length > 1 ? Math.max(...laps.map((l) => l.lap)) : null;

  function exportCsv() {
    const rows = [...laps].reverse().map((l) => `${l.n},${fmt(l.lap)},${fmt(l.split)},${(l.lap / 1000).toFixed(2)}`);
    downloadBlob(["Lap,Lap time,Total time,Lap seconds", ...rows].join("\n"), "stopwatch-laps.csv", "text/csv");
  }

  function fullscreen() {
    boxRef.current?.requestFullscreen?.().catch(() => {});
  }

  return (
    <div className="space-y-6">
      <div ref={boxRef} className="flex flex-col items-center justify-center rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 py-10 px-4 [&:fullscreen]:bg-gray-950 [&:fullscreen]:text-white">
        <p className="font-mono font-bold tabular-nums text-gray-900 dark:text-white text-6xl sm:text-7xl tracking-tight" role="timer" aria-live="off">
          {fmt(elapsed)}
        </p>
        {laps.length > 0 && <p className="mt-2 font-mono text-gray-500 tabular-nums">Lap {laps.length + 1} · {fmt(elapsed - laps[0].split)}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={toggle} className={`${btnPrimary} min-w-[120px] py-3`} aria-keyshortcuts="Space">
            {running ? <><Pause className="w-4 h-4" />Stop</> : <><Play className="w-4 h-4" />{elapsed ? "Resume" : "Start"}</>}
          </button>
          <button onClick={lap} disabled={!running} className={`${btnSecondary} min-w-[100px] py-3`} aria-keyshortcuts="L"><Flag className="w-4 h-4" />Lap</button>
          <button onClick={reset} disabled={!elapsed} className={`${btnSecondary} min-w-[100px] py-3`} aria-keyshortcuts="R"><RotateCcw className="w-4 h-4" />Reset</button>
          <button onClick={fullscreen} className={`${btnSecondary} py-3`} aria-label="Full screen"><Maximize2 className="w-4 h-4" /></button>
        </div>
        <p className="mt-4 text-xs text-gray-400">Shortcuts: <kbd className="font-mono">Space</kbd> start/stop · <kbd className="font-mono">L</kbd> lap · <kbd className="font-mono">R</kbd> reset</p>
      </div>

      {laps.length > 0 && (
        <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 dark:bg-gray-900/60 border-b border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{laps.length} lap{laps.length === 1 ? "" : "s"}</p>
            <button onClick={exportCsv} className={`${btnSecondary} !px-3 !py-1`}><Download className="w-4 h-4" />CSV</button>
          </div>
          <table className="w-full text-sm">
            <thead className="text-xs text-gray-500 text-left">
              <tr><th className="px-4 py-2 font-medium">Lap</th><th className="px-4 py-2 font-medium text-right">Lap time</th><th className="px-4 py-2 font-medium text-right">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 font-mono tabular-nums">
              {laps.map((l) => (
                <tr key={l.n} className={l.lap === fastest ? "text-green-600 dark:text-green-400" : l.lap === slowest ? "text-red-600 dark:text-red-400" : "text-gray-700 dark:text-gray-300"}>
                  <td className="px-4 py-2">
                    {l.n}
                    {l.lap === fastest && <span className="ml-2 font-sans text-xs">fastest</span>}
                    {l.lap === slowest && <span className="ml-2 font-sans text-xs">slowest</span>}
                  </td>
                  <td className="px-4 py-2 text-right">{fmt(l.lap)}</td>
                  <td className="px-4 py-2 text-right">{fmt(l.split)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-gray-400">
        Timing uses your device&apos;s high-resolution clock, so it stays accurate even if the display updates slowly. Need to count down instead? Use the{" "}
        <Link href="/tools/countdown-timer" className="text-blue-600 hover:underline">countdown timer</Link>.
      </p>
    </div>
  );
}
