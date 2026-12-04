"use client";

import { useState } from "react";

const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu;
const STOPWORDS = new Set("a an and are as at be but by for from has have he her his i in is it its of on or our she that the their them they this to was we were with you your".split(" "));
const SHINGLE = 5; // phrases of 5+ identical words in a row count as copied

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(WORD) ?? []).map((w) => w.replace(/’/g, "'"));
}

function jaccardSimilarity(a: string[], b: string[]): number {
  const setA = new Set(a.filter((w) => !STOPWORDS.has(w)));
  const setB = new Set(b.filter((w) => !STOPWORDS.has(w)));
  if (setA.size === 0 && setB.size === 0) return 0;
  let intersection = 0;
  setA.forEach((w) => { if (setB.has(w)) intersection++; });
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function getSentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 10);
}

interface MatchResult {
  sentence: string;
  bestMatch: string;
  score: number;
}

/** Marks every word of `checked` that is part of a run of SHINGLE+ words also found in `source`. */
function copiedWords(source: string[], checked: string[]): boolean[] {
  const grams = new Set<string>();
  for (let i = 0; i + SHINGLE <= source.length; i++) grams.add(source.slice(i, i + SHINGLE).join(" "));
  const marked = new Array<boolean>(checked.length).fill(false);
  for (let i = 0; i + SHINGLE <= checked.length; i++) {
    if (grams.has(checked.slice(i, i + SHINGLE).join(" "))) for (let j = i; j < i + SHINGLE; j++) marked[j] = true;
  }
  return marked;
}

function analyze(original: string, compared: string) {
  const tokensOrig = tokenize(original);
  const tokensComp = tokenize(compared);
  const marked = copiedWords(tokensOrig, tokensComp);
  const copied = marked.filter(Boolean).length;

  const sentencesOrig = getSentences(original);
  const matches: MatchResult[] = [];
  for (const s1 of getSentences(compared)) {
    const t1 = tokenize(s1);
    let best = 0;
    let bestMatch = "";
    for (const s2 of sentencesOrig) {
      const sim = jaccardSimilarity(t1, tokenize(s2));
      if (sim > best) { best = sim; bestMatch = s2; }
    }
    if (best >= 0.4) matches.push({ sentence: s1, bestMatch, score: best });
  }
  matches.sort((a, b) => b.score - a.score);

  return {
    overallScore: tokensComp.length ? Math.round((copied / tokensComp.length) * 100) : 0,
    vocabOverlap: Math.round(jaccardSimilarity(tokensOrig, tokensComp) * 100),
    copiedWords: copied,
    totalWords: tokensComp.length,
    marked,
    matchingSentences: matches.slice(0, 10),
  };
}

/** Renders the checked text with copied phrases highlighted. */
function Highlighted({ text, marked }: { text: string; marked: boolean[] }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  let w = 0;
  for (const m of text.matchAll(WORD)) {
    const idx = m.index ?? 0;
    if (idx > last) parts.push(text.slice(last, idx));
    parts.push(marked[w]
      ? <mark key={idx} className="bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100 rounded-sm">{m[0]}</mark>
      : m[0]);
    last = idx + m[0].length;
    w++;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-200">{parts}</p>;
}

function ScoreRing({ score }: { score: number }) {
  const color = score >= 40 ? "#ef4444" : score >= 15 ? "#f59e0b" : "#22c55e";
  const label = score >= 40 ? "Heavily copied" : score >= 15 ? "Some copied phrases" : "Mostly original";
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dash = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={radius} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          style={{ transition: "stroke-dasharray 0.5s ease" }}
        />
        <text x="60" y="56" textAnchor="middle" dominantBaseline="middle" fontSize="22" fontWeight="bold" fill={color}>{score}%</text>
        <text x="60" y="74" textAnchor="middle" dominantBaseline="middle" fontSize="10" fill="#6b7280">copied</text>
      </svg>
      <p className="text-sm font-semibold" style={{ color }}>{label}</p>
    </div>
  );
}

export default function PlagiarismChecker() {
  const [original, setOriginal] = useState("");
  const [compared, setCompared] = useState("");
  const [result, setResult] = useState<ReturnType<typeof analyze> | null>(null);

  function check() {
    if (!original.trim() || !compared.trim()) return;
    setResult(analyze(original, compared));
  }

  const textareaCls = "w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none placeholder-gray-400";

  return (
    <div className="space-y-5">
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl px-4 py-3 text-sm text-blue-800 dark:text-blue-300">
        <strong>This compares two texts you paste — it does not search the internet or published papers.</strong> Paste the source in the left box and the text to check on the right. It finds phrases of {SHINGLE}+ words copied word-for-word and sentences that were closely paraphrased. Useful for teachers comparing a submission with a source, or for checking your own rewrite.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5">Original / Reference Text</label>
          <textarea
            rows={10}
            value={original}
            onChange={(e) => { setOriginal(e.target.value); setResult(null); }}
            placeholder="Paste the original text here…"
            className={textareaCls}
          />
          <p className="text-xs text-gray-400 mt-1">{original.trim() ? tokenize(original).length + " words" : ""}</p>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5">Text to Check</label>
          <textarea
            rows={10}
            value={compared}
            onChange={(e) => { setCompared(e.target.value); setResult(null); }}
            placeholder="Paste the text you want to check for similarity…"
            className={textareaCls}
          />
          <p className="text-xs text-gray-400 mt-1">{compared.trim() ? tokenize(compared).length + " words" : ""}</p>
        </div>
      </div>

      <button
        onClick={check}
        disabled={!original.trim() || !compared.trim()}
        className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold text-sm transition-colors"
      >
        Check Similarity
      </button>

      {result && (
        <div className="space-y-5">
          {/* Overview */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
            <ScoreRing score={result.overallScore} />
            <div className="flex-1 grid grid-cols-2 gap-3 w-full">
              {[
                { label: "Copied word-for-word", value: result.overallScore + "%" },
                { label: "Copied words", value: `${result.copiedWords} / ${result.totalWords}` },
                { label: "Paraphrased sentences", value: result.matchingSentences.length.toString() },
                { label: "Shared vocabulary", value: result.vocabOverlap + "%" },
              ].map((stat) => (
                <div key={stat.label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
                  <p className="text-lg font-bold text-gray-800 dark:text-gray-100 mt-0.5">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Highlighted text */}
          {result.copiedWords > 0 && (
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Copied phrases in the checked text</h3>
              <Highlighted text={compared} marked={result.marked} />
            </div>
          )}

          {/* Matching sentences */}
          {result.matchingSentences.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">Similar sentence pairs (possible paraphrasing)</h3>
              <div className="space-y-3">
                {result.matchingSentences.map((m, i) => (
                  <div key={i} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                    <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 px-4 py-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">Match #{i + 1}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        m.score >= 0.7 ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" :
                        m.score >= 0.5 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" :
                        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                      }`}>{Math.round(m.score * 100)}% similar</span>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Original</p>
                        <p className="text-gray-700 dark:text-gray-200 leading-relaxed">{m.bestMatch}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">Checked</p>
                        <p className="text-gray-700 dark:text-gray-200 leading-relaxed">{m.sentence}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.matchingSentences.length === 0 && result.copiedWords === 0 && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl px-4 py-6 text-center">
              <p className="text-green-700 dark:text-green-400 font-semibold text-sm">No copied phrases or closely paraphrased sentences found between these two texts.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
