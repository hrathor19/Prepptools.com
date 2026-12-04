"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { btnSecondary, downloadBlob, segBtn, textareaCls } from "./ToolKit";

const STOP_WORDS = new Set(
  ("a about above after again against all am an and any are aren't as at be because been before being below between both but by " +
    "can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from further had hadn't has hasn't " +
    "have haven't having he he'd he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into is isn't " +
    "it it's its itself let's me more most mustn't my myself no nor not of off on once only or other ought our ours ourselves out over own " +
    "same shan't she she'd she'll she's should shouldn't so some such than that that's the their theirs them themselves then there there's " +
    "these they they'd they'll they're they've this those through to too under until up very was wasn't we we'd we'll we're we've were " +
    "weren't what what's when when's where where's which while who who's whom why why's will with won't would wouldn't you you'd you'll " +
    "you're you've your yours yourself yourselves also just get got like one two may might much many us via etc")
    .split(" "),
);

const SAMPLE = `Search engine optimisation is the practice of improving a website so that search engines understand it better. Good search engine optimisation starts with useful content, clear headings and fast pages. Keyword density matters less than it used to, but repeating a keyword too often still looks unnatural to readers and to search engines.`;

type Row = { phrase: string; count: number; density: number };

function tokenize(text: string, caseSensitive: boolean) {
  const src = caseSensitive ? text : text.toLowerCase();
  // Letters (any script, incl. Devanagari), digits, apostrophes and hyphens inside words.
  return src.match(/[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
}

export default function WordFrequencyCounter() {
  const [text, setText] = useState(SAMPLE);
  const [n, setN] = useState<1 | 2 | 3>(1);
  const [skipStop, setSkipStop] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [minLen, setMinLen] = useState(2);
  const [limit, setLimit] = useState(50);

  const { rows, totalWords, unique } = useMemo(() => {
    const words = tokenize(text, caseSensitive);
    const isStop = (w: string) => STOP_WORDS.has(w.toLowerCase().replace("’", "'"));
    const counts = new Map<string, number>();
    for (let i = 0; i + n <= words.length; i++) {
      const gram = words.slice(i, i + n);
      if (n === 1) {
        const w = gram[0];
        if (w.length < minLen || (skipStop && isStop(w)) || /^\d+$/.test(w)) continue;
      } else if (skipStop && (isStop(gram[0]) || isStop(gram[n - 1]))) {
        continue; // phrases shouldn't start or end with a stop word
      }
      const key = gram.join(" ");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const totalWords = words.length;
    const list: Row[] = [...counts.entries()]
      .filter(([, c]) => n === 1 || c > 1)
      .map(([phrase, count]) => ({ phrase, count, density: totalWords ? (count * n * 100) / totalWords : 0 }))
      .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase));
    return { rows: list, totalWords, unique: new Set(words.map((w) => w.toLowerCase())).size };
  }, [text, n, skipStop, caseSensitive, minLen]);

  const shown = rows.slice(0, limit);
  const max = shown[0]?.count ?? 1;

  function exportCsv() {
    const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
    const body = ["Phrase,Count,Density %", ...rows.map((r) => `${esc(r.phrase)},${r.count},${r.density.toFixed(2)}`)].join("\n");
    downloadBlob("﻿" + body, `word-frequency-${n}-gram.csv`, "text/csv");
  }

  return (
    <div className="space-y-4">
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} aria-label="Text to analyse"
        placeholder="Paste an article, essay or web page text…" className={textareaCls} />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-gray-700 dark:text-gray-300">
        <div className="flex gap-2" role="group" aria-label="Phrase length">
          {([1, 2, 3] as const).map((k) => (
            <button key={k} onClick={() => setN(k)} className={segBtn(n === k)}>{k === 1 ? "Words" : `${k}-word phrases`}</button>
          ))}
        </div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={skipStop} onChange={(e) => setSkipStop(e.target.checked)} className="accent-blue-600" />Ignore common words (the, and, is…)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-blue-600" />Case-sensitive</label>
        {n === 1 && (
          <label className="flex items-center gap-2">Min length
            <input type="number" min={1} max={15} value={minLen} onChange={(e) => setMinLen(Math.max(1, Number(e.target.value) || 1))}
              className="w-16 border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-900" />
          </label>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[["Total words", totalWords], ["Unique words", unique], [n === 1 ? "Counted words" : "Repeated phrases", rows.length]].map(([label, value]) => (
          <div key={label as string} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 px-4 py-3">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-xl font-bold tabular-nums text-gray-900 dark:text-white">{(value as number).toLocaleString("en-IN")}</p>
          </div>
        ))}
      </div>

      {shown.length > 0 ? (
        <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 dark:bg-gray-900/60 border-b border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Top {shown.length} of {rows.length}</p>
            <div className="flex items-center gap-2">
              {rows.length > limit && <button onClick={() => setLimit((l) => l + 50)} className="text-xs text-blue-600 hover:underline">Show more</button>}
              <button onClick={exportCsv} className={`${btnSecondary} !px-3 !py-1`}><Download className="w-4 h-4" />CSV</button>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="text-xs text-gray-500 text-left">
              <tr><th className="px-4 py-2 font-medium">#</th><th className="px-4 py-2 font-medium">{n === 1 ? "Word" : "Phrase"}</th><th className="px-4 py-2 font-medium text-right">Count</th><th className="px-4 py-2 font-medium text-right">Density</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {shown.map((r, i) => (
                <tr key={r.phrase}>
                  <td className="px-4 py-2 text-gray-400 tabular-nums">{i + 1}</td>
                  <td className="px-4 py-2 text-gray-900 dark:text-gray-100">
                    <span className="block">{r.phrase}</span>
                    <span className="mt-1 block h-1.5 rounded-full bg-blue-500/80" style={{ width: `${(r.count / max) * 100}%` }} aria-hidden="true" />
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700 dark:text-gray-300">{r.count}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700 dark:text-gray-300">{r.density.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-gray-500 text-center py-6">{text.trim() ? (n === 1 ? "No words left after filtering." : "No phrase appears more than once yet.") : "Paste some text to see word counts."}</p>
      )}
      <p className="text-xs text-gray-400">Density = times a word or phrase appears × its word count ÷ total words. For SEO, aim for natural writing rather than a target percentage.</p>
    </div>
  );
}
