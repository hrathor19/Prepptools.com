"use client";

import { useMemo, useState } from "react";
import { CopyButton, InfoNote, textareaCls } from "./ToolKit";

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";

/** Builds a mapper from Unicode Mathematical Alphanumeric block offsets. */
function mathAlpha(upperStart: number, lowerStart: number, digitStart?: number, exceptions: Record<string, string> = {}) {
  return (ch: string) => {
    if (exceptions[ch]) return exceptions[ch];
    const u = UPPER.indexOf(ch);
    if (u >= 0) return String.fromCodePoint(upperStart + u);
    const l = LOWER.indexOf(ch);
    if (l >= 0) return String.fromCodePoint(lowerStart + l);
    const d = DIGITS.indexOf(ch);
    if (d >= 0 && digitStart !== undefined) return String.fromCodePoint(digitStart + d);
    return ch;
  };
}

/** Maps characters through two equal-length alphabets. */
function table(from: string, to: string) {
  const src = Array.from(from);
  const dst = Array.from(to);
  const map = new Map(src.map((c, i) => [c, dst[i]]));
  return (ch: string) => map.get(ch) ?? ch;
}

const combining = (mark: string) => (ch: string) => (ch.trim() ? ch + mark : ch);

type Style = { id: string; name: string; map?: (ch: string) => string; whole?: (s: string) => string };

const UPSIDE = table(
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?'\"()[]{}<>&_",
  "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ꓭƆꓷƎℲ⅁HIſꓘ˥WNOԀῸꓤS⊥∩ΛMX⅄Z0ƖᄅƐㄣϛ9ㄥ86˙'¡¿,„)(][}{><⅋‾",
);

const STYLES: Style[] = [
  { id: "bold", name: "Bold", map: mathAlpha(0x1d400, 0x1d41a, 0x1d7ce) },
  { id: "italic", name: "Italic", map: mathAlpha(0x1d434, 0x1d44e, undefined, { h: "ℎ" }) },
  { id: "bold-italic", name: "Bold Italic", map: mathAlpha(0x1d468, 0x1d482) },
  { id: "script", name: "Script", map: mathAlpha(0x1d49c, 0x1d4b6, undefined, { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" }) },
  { id: "bold-script", name: "Bold Script", map: mathAlpha(0x1d4d0, 0x1d4ea) },
  { id: "fraktur", name: "Fraktur (Gothic)", map: mathAlpha(0x1d504, 0x1d51e, undefined, { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" }) },
  { id: "bold-fraktur", name: "Bold Fraktur", map: mathAlpha(0x1d56c, 0x1d586) },
  { id: "double", name: "Double-struck", map: mathAlpha(0x1d538, 0x1d552, 0x1d7d8, { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" }) },
  { id: "sans", name: "Sans-serif", map: mathAlpha(0x1d5a0, 0x1d5ba, 0x1d7e2) },
  { id: "sans-bold", name: "Sans Bold", map: mathAlpha(0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { id: "sans-italic", name: "Sans Italic", map: mathAlpha(0x1d608, 0x1d622) },
  { id: "sans-bold-italic", name: "Sans Bold Italic", map: mathAlpha(0x1d63c, 0x1d656) },
  { id: "mono", name: "Monospace", map: mathAlpha(0x1d670, 0x1d68a, 0x1d7f6) },
  {
    id: "fullwidth", name: "Fullwidth (Vaporwave)",
    map: (ch) => (ch === " " ? "　" : ch >= "!" && ch <= "~" ? String.fromCodePoint(ch.codePointAt(0)! + 0xfee0) : ch),
  },
  { id: "small-caps", name: "Small Caps", map: table(LOWER + UPPER, "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ" + "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ") },
  { id: "circled", name: "Circled (Bubble)", map: table(LOWER + UPPER + DIGITS, "ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ" + "ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ" + "⓪①②③④⑤⑥⑦⑧⑨") },
  { id: "circled-dark", name: "Dark Bubble", map: table(LOWER + UPPER + DIGITS, "🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩" + "🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩" + "⓿❶❷❸❹❺❻❼❽❾") },
  { id: "squared", name: "Squared", map: table(LOWER + UPPER, "🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉" + "🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉") },
  { id: "squared-dark", name: "Dark Squared", map: table(LOWER + UPPER, "🅰🅱🅲🅳🅴🅵🅶🅷🅸🅹🅺🅻🅼🅽🅾🅿🆀🆁🆂🆃🆄🆅🆆🆇🆈🆉" + "🅰🅱🅲🅳🅴🅵🅶🅷🅸🅹🅺🅻🅼🅽🅾🅿🆀🆁🆂🆃🆄🆅🆆🆇🆈🆉") },
  { id: "parenthesized", name: "Parenthesized", map: table(LOWER + DIGITS.slice(1), "⒜⒝⒞⒟⒠⒡⒢⒣⒤⒥⒦⒧⒨⒩⒪⒫⒬⒭⒮⒯⒰⒱⒲⒳⒴⒵" + "⑴⑵⑶⑷⑸⑹⑺⑻⑼") },
  { id: "superscript", name: "Superscript (Tiny)", map: table(LOWER + DIGITS + "+-=()", "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ" + "⁰¹²³⁴⁵⁶⁷⁸⁹" + "⁺⁻⁼⁽⁾") },
  { id: "upside-down", name: "Upside Down", whole: (s) => Array.from(s).map(UPSIDE).reverse().join("") },
  { id: "mirror", name: "Reversed", whole: (s) => Array.from(s).reverse().join("") },
  { id: "strike", name: "Strikethrough", map: combining("̶") },
  { id: "underline", name: "Underline", map: combining("̲") },
  { id: "double-underline", name: "Double Underline", map: combining("̳") },
  { id: "slash", name: "Slashed", map: combining("̸") },
  { id: "overline", name: "Overline", map: combining("̅") },
  { id: "spaced", name: "Spaced Out", whole: (s) => Array.from(s).join(" ") },
  { id: "sparkles", name: "Sparkles ✨", whole: (s) => (s.trim() ? `✨ ${s} ✨` : s) },
  { id: "hearts", name: "Hearts", whole: (s) => (s.trim() ? `♡ ${Array.from(s).join("♡")} ♡` : s) },
  { id: "wavy", name: "Wavy Frame", whole: (s) => (s.trim() ? `˜”*°•.˜”*°• ${s} •°*”˜.•°*”˜` : s) },
];

function render(style: Style, text: string) {
  if (style.whole) return style.whole(text);
  return Array.from(text).map(style.map!).join("");
}

export default function FancyTextGenerator() {
  const [text, setText] = useState("PreppTools makes it easy");
  const sample = text || "Type something";

  const rows = useMemo(() => STYLES.map((s) => ({ ...s, out: render(s, sample) })), [sample]);

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="fancy-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Your text</label>
        <textarea
          id="fancy-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your name, bio or caption…"
          rows={3}
          maxLength={500}
          className={textareaCls}
        />
        <p className="text-xs text-gray-400 mt-1">{STYLES.length} styles · copy any one and paste it into Instagram, WhatsApp, X, YouTube or your bio.</p>
      </div>

      <ul className="divide-y divide-gray-100 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/60">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">{r.name}</p>
              <p className="text-lg text-gray-900 dark:text-gray-100 break-words" lang="und">{r.out}</p>
            </div>
            <CopyButton text={text ? r.out : ""} className="shrink-0 !px-3 !py-1.5" />
          </li>
        ))}
      </ul>

      <InfoNote>
        These “fonts” are special Unicode characters, not real fonts. A few styles may show as boxes on older phones,
        and screen readers often can&apos;t read them — keep important information (like contact details) in plain text.
      </InfoNote>
    </div>
  );
}
