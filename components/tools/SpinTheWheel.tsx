"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Shuffle, RotateCcw, Link2, Trash2 } from "lucide-react";
import { btnPrimary, btnSecondary, labelCls, textareaCls } from "./ToolKit";

const PALETTE = ["#2563eb", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1"];
const DEFAULT = "Aarav\nPriya\nRohan\nAnanya\nKabir\nMeera";
const SPIN_MS = 4800;
const MAX_ENTRIES = 200;

const parse = (raw: string) => raw.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, MAX_ENTRIES);

/** Unbiased random integer in [0, n). */
function fairIndex(n: number) {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / n) * n;
  let x: number;
  do {
    crypto.getRandomValues(buf);
    x = buf[0];
  } while (x >= limit);
  return x % n;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

function readHash(): string | null {
  if (typeof window === "undefined") return null;
  const m = window.location.hash.match(/(?:^#|&)names=([^&]+)/);
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]).split("|").join("\n");
  } catch {
    return null;
  }
}

export default function SpinTheWheel() {
  const [raw, setRaw] = useState(DEFAULT);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [removeWinner, setRemoveWinner] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [shareMsg, setShareMsg] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0); // current rotation (radians)
  const rafRef = useRef<number | null>(null);

  const entries = useMemo(() => parse(raw), [raw]);

  // Load names from a shared link after mount (reading the hash during render would mismatch SSR).
  useEffect(() => {
    const shared = readHash();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL hash
    if (shared) setRaw(shared);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const size = canvas.clientWidth;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const r = size / 2;
    ctx.clearRect(0, 0, size, size);

    const n = Math.max(entries.length, 1);
    const slice = (Math.PI * 2) / n;
    ctx.save();
    ctx.translate(r, r);
    ctx.rotate(angleRef.current);
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r - 4, i * slice, (i + 1) * slice);
      ctx.closePath();
      ctx.fillStyle = entries.length ? PALETTE[i % PALETTE.length] : "#e5e7eb";
      // Avoid two equal colours touching when the count wraps the palette.
      if (entries.length && i === n - 1 && n % PALETTE.length === 1 && n > 1) ctx.fillStyle = PALETTE[5];
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();

      if (entries.length) {
        ctx.save();
        ctx.rotate(i * slice + slice / 2);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        const fontSize = Math.max(10, Math.min(18, (r * slice) / 2.2));
        ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
        let label = entries[i];
        const maxW = r - 36;
        while (ctx.measureText(label).width > maxW && label.length > 1) label = label.slice(0, -2) + "…";
        ctx.fillText(label, r - 18, 0);
        ctx.restore();
      }
    }
    ctx.restore();

    // Hub
    ctx.beginPath();
    ctx.arc(r, r, Math.max(14, r * 0.12), 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [entries]);

  useEffect(() => {
    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [draw]);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  function spin() {
    if (spinning || entries.length < 2) return;
    setWinner(null);
    const n = entries.length;
    const pick = fairIndex(n);
    const slice = (Math.PI * 2) / n;
    // Pointer sits at the top (-90°). Land the middle of `pick` (with a little
    // random offset inside the slice) under it after several full turns.
    const jitter = (fairIndex(1000) / 1000 - 0.5) * slice * 0.7;
    const target = -Math.PI / 2 - (pick * slice + slice / 2 + jitter);
    const start = angleRef.current;
    const base = start - (start % (Math.PI * 2));
    let end = base + target + Math.PI * 2 * (6 + fairIndex(3));
    while (end < start + Math.PI * 2 * 5) end += Math.PI * 2;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const duration = reduceMotion ? 600 : SPIN_MS;
    const t0 = performance.now();
    setSpinning(true);

    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      angleRef.current = start + (end - start) * easeOut(t);
      draw();
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        const name = entries[pick];
        setSpinning(false);
        setWinner(name);
        setHistory((h) => [name, ...h].slice(0, 20));
        if (removeWinner) {
          const lines = raw.split("\n");
          const idx = lines.findIndex((l) => l.trim() === name);
          if (idx >= 0) lines.splice(idx, 1);
          setRaw(lines.join("\n"));
        }
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }

  function shuffle() {
    const arr = [...entries];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = fairIndex(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setRaw(arr.join("\n"));
  }

  async function share() {
    const hash = `names=${encodeURIComponent(entries.join("|"))}`;
    const url = `${window.location.origin}${window.location.pathname}#${hash}`;
    window.history.replaceState(null, "", `#${hash}`);
    try {
      await navigator.clipboard.writeText(url);
      setShareMsg("Link copied — anyone opening it sees these names.");
    } catch {
      setShareMsg("Link added to the address bar — copy it from there.");
    }
    setTimeout(() => setShareMsg(""), 3500);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-full max-w-[420px]">
          {/* Pointer */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 -top-1 z-10 -translate-x-1/2 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-gray-900 dark:border-t-white drop-shadow"
          />
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Spinning wheel with ${entries.length} entries`}
            className="w-full aspect-square"
          />
        </div>

        <button onClick={spin} disabled={spinning || entries.length < 2} className={`${btnPrimary} px-8 py-3 text-base`}>
          {spinning ? "Spinning…" : "Spin the wheel"}
        </button>

        <div aria-live="polite" className="min-h-[56px] text-center">
          {winner && (
            <div className="rounded-xl bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 px-6 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-300">Winner</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white break-all">{winner}</p>
            </div>
          )}
          {entries.length < 2 && <p className="text-sm text-gray-500">Add at least two entries to spin.</p>}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="wheel-entries" className={labelCls}>
            Entries <span className="font-normal text-gray-400">({entries.length}, one per line)</span>
          </label>
          <textarea
            id="wheel-entries"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            rows={10}
            disabled={spinning}
            className={textareaCls}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <input type="checkbox" checked={removeWinner} onChange={(e) => setRemoveWinner(e.target.checked)} className="w-4 h-4 accent-blue-600" />
          Remove the winner after each spin
        </label>

        <div className="flex flex-wrap gap-2">
          <button onClick={shuffle} disabled={spinning || entries.length < 2} className={btnSecondary}><Shuffle className="w-4 h-4" />Shuffle</button>
          <button onClick={share} disabled={!entries.length} className={btnSecondary}><Link2 className="w-4 h-4" />Share</button>
          <button onClick={() => { setRaw(DEFAULT); setWinner(null); }} disabled={spinning} className={btnSecondary}><RotateCcw className="w-4 h-4" />Reset</button>
        </div>
        {shareMsg && <p className="text-xs text-green-600 dark:text-green-400">{shareMsg}</p>}

        {history.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Previous results</p>
              <button onClick={() => setHistory([])} className="text-xs text-gray-400 hover:text-red-500 inline-flex items-center gap-1">
                <Trash2 className="w-3 h-3" />Clear
              </button>
            </div>
            <ol className="text-sm text-gray-600 dark:text-gray-400 space-y-0.5 list-decimal list-inside">
              {history.map((h, i) => <li key={i} className="truncate">{h}</li>)}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
