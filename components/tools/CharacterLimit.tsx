"use client";
import { useState } from "react";
import type { ToolProps } from "@/lib/tool-types";

const LIMITS = [
  { platform: "Twitter / X", limit: 280 },
  { platform: "LinkedIn Post", limit: 3000 },
  { platform: "Instagram Caption", limit: 2200 },
  { platform: "SMS", limit: 160 },
  { platform: "Meta Title", limit: 60 },
  { platform: "Meta Description", limit: 160 },
  { platform: "WhatsApp", limit: 65536 },
];

/**
 * X (Twitter) weighted length: links always count as 23, and characters
 * outside Latin/common punctuation ranges (CJK, emoji, etc.) count as 2.
 */
function xLength(text: string) {
  const withoutUrls = text.replace(/https?:\/\/\S+/g, "");
  const urls = (text.match(/https?:\/\/\S+/g) ?? []).length;
  let n = 0;
  for (const ch of withoutUrls) {
    const cp = ch.codePointAt(0)!;
    const light = (cp <= 0x10ff) || (cp >= 0x2000 && cp <= 0x200d) || (cp >= 0x2010 && cp <= 0x201f) || (cp >= 0x2032 && cp <= 0x2037);
    n += light ? 1 : 2;
  }
  return n + urls * 23;
}

type Focus = {
  key: string; name: string; limit: number; count: (t: string) => number;
  fold?: { at: number; label: string }; tips: string[];
};

const FOCUS: Record<string, Focus> = {
  instagram: {
    key: "instagram", name: "Instagram caption", limit: 2200, count: (t) => [...t].length,
    fold: { at: 125, label: "Shown before “… more”" },
    tips: [
      "Only about the first 125 characters show before “… more” — put the hook there.",
      "Maximum 30 hashtags per post; extra ones stop the caption from posting.",
      "Line breaks count as characters.",
    ],
  },
  twitter: {
    key: "twitter", name: "X (Twitter) post", limit: 280, count: xLength,
    tips: [
      "Every link counts as 23 characters, however long it is.",
      "Emoji and many non-Latin characters (e.g. Chinese, Japanese, Korean) count as 2.",
      "Premium accounts can post up to 25,000 characters; 280 is the standard limit.",
    ],
  },
  linkedin: {
    key: "linkedin", name: "LinkedIn post", limit: 3000, count: (t) => [...t].length,
    fold: { at: 210, label: "Shown before “…see more”" },
    tips: [
      "Roughly the first 200–210 characters show before “…see more” on desktop (less on mobile).",
      "Comments are limited to 1,250 characters; your headline to 220.",
      "Short paragraphs with line breaks read far better in the feed.",
    ],
  },
};

export default function CharacterLimit({ preset }: ToolProps) {
  const focus = typeof preset?.platform === "string" ? FOCUS[preset.platform] : undefined;
  const [text, setText] = useState("");
  const len = text.length;
  const hashtags = (text.match(/#[\p{L}\p{N}_]+/gu) ?? []).length;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="char-text" className="text-sm font-medium text-gray-700 dark:text-gray-300">Your text</label>
          <span className="text-sm font-bold text-gray-900 dark:text-white">{len} chars</span>
        </div>
        <textarea id="char-text" value={text} onChange={e => setText(e.target.value)} rows={focus ? 7 : 5}
          placeholder={focus ? `Write or paste your ${focus.name.toLowerCase()} here…` : "Start typing or paste text here…"}
          className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none" />
      </div>

      {focus && (() => {
        const used = focus.count(text);
        const left = focus.limit - used;
        const pct = Math.min((used / focus.limit) * 100, 100);
        return (
          <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{focus.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{focus.key === "twitter" ? "Counted the way X counts (links = 23, emoji = 2)" : `Limit ${focus.limit.toLocaleString()} characters`}</p>
              </div>
              <p className={`text-3xl font-bold tabular-nums ${left < 0 ? "text-red-600" : left < focus.limit * 0.1 ? "text-amber-600" : "text-emerald-600"}`} aria-live="polite">
                {left}
                <span className="block text-xs font-medium text-gray-400 text-right">{left < 0 ? "over" : "left"}</span>
              </p>
            </div>
            <div className="h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all ${left < 0 ? "bg-red-500" : pct > 90 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
            </div>
            {focus.fold && text && (
              <div className="text-sm">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{focus.fold.label}</p>
                <p className="rounded-lg bg-gray-50 dark:bg-gray-900 px-3 py-2 text-gray-800 dark:text-gray-100 break-words">
                  {[...text].slice(0, focus.fold.at).join("")}
                  {[...text].length > focus.fold.at && <span className="text-gray-400">… more</span>}
                </p>
              </div>
            )}
            {focus.key === "instagram" && (
              <p className={`text-xs ${hashtags > 30 ? "text-red-600 font-semibold" : "text-gray-500 dark:text-gray-400"}`}>Hashtags: {hashtags} / 30</p>
            )}
            <ul className="space-y-1 text-xs text-gray-500 dark:text-gray-400 list-disc pl-4">
              {focus.tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        );
      })()}

      <div className="space-y-3">
        {focus && <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Other platforms</p>}
        {LIMITS.map(({ platform, limit }) => {
          const pct = Math.min((len / limit) * 100, 100);
          const over = len > limit;
          return (
            <div key={platform} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">{platform}</span>
                <span className={`font-semibold ${over ? "text-red-600" : pct > 80 ? "text-amber-600" : "text-emerald-600"}`}>
                  {len} / {limit.toLocaleString()}
                  {over && <span className="ml-1.5 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full">Over by {len - limit}</span>}
                </span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${over ? "bg-red-500" : pct > 80 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
