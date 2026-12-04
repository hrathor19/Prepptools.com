"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, Download, Trash2 } from "lucide-react";
import { CopyButton, ErrorNote, InfoNote, btnPrimary, btnSecondary, downloadBlob, labelCls } from "./ToolKit";

// Minimal typings for the Web Speech API recognition interface.
type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionCtor = new () => Recognition;

const LANGUAGES = [
  { code: "en-IN", label: "English (India)" },
  { code: "hi-IN", label: "हिन्दी — Hindi" },
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "bn-IN", label: "বাংলা — Bengali" },
  { code: "ta-IN", label: "தமிழ் — Tamil" },
  { code: "te-IN", label: "తెలుగు — Telugu" },
  { code: "mr-IN", label: "मराठी — Marathi" },
  { code: "gu-IN", label: "ગુજરાતી — Gujarati" },
  { code: "kn-IN", label: "ಕನ್ನಡ — Kannada" },
  { code: "ml-IN", label: "മലയാളം — Malayalam" },
  { code: "pa-IN", label: "ਪੰਜਾਬੀ — Punjabi" },
  { code: "ur-IN", label: "اردو — Urdu" },
  { code: "es-ES", label: "Español" },
  { code: "fr-FR", label: "Français" },
  { code: "de-DE", label: "Deutsch" },
  { code: "ar-SA", label: "العربية — Arabic" },
];

const ERRORS: Record<string, string> = {
  "not-allowed": "Microphone permission was denied. Allow microphone access for this site in your browser settings, then try again.",
  "service-not-allowed": "Speech recognition is blocked in this browser. Try Chrome or Edge.",
  "audio-capture": "No microphone was found. Plug one in or check your system sound settings.",
  network: "Speech recognition needs an internet connection in this browser (audio is processed by the browser's speech service).",
  "language-not-supported": "This language isn't supported by your browser's speech service. Pick another language.",
};

/** Applies spoken punctuation commands like "comma" and "full stop". */
function applyCommands(s: string) {
  return s
    .replace(/\s*\b(comma)\b/gi, ",")
    .replace(/\s*\b(full stop|period)\b/gi, ".")
    .replace(/\s*\b(question mark)\b/gi, "?")
    .replace(/\s*\b(exclamation mark|exclamation point)\b/gi, "!")
    .replace(/\s*\b(new line)\b\s*/gi, "\n")
    .replace(/\s*\b(new paragraph)\b\s*/gi, "\n\n")
    .replace(/(^|[.!?]\s+|\n)([a-z])/g, (_, p, c) => p + c.toUpperCase());
}

export default function SpeechToText() {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [lang, setLang] = useState("en-IN");
  const [listening, setListening] = useState(false);
  const [finalText, setFinalText] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const [commands, setCommands] = useState(true);
  const recRef = useRef<Recognition | null>(null);
  const wantRef = useRef(false); // user still wants to listen (auto-restart after silence timeouts)

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection must run on the client
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      wantRef.current = false;
      recRef.current?.abort();
    };
  }, []);

  function start() {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    setError("");
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interimText = "";
      let finalChunk = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalChunk += r[0].transcript;
        else interimText += r[0].transcript;
      }
      if (finalChunk) {
        setFinalText((prev) => {
          const joined = (prev && !/\s$/.test(prev) ? prev + " " : prev) + finalChunk.trim();
          return commands ? applyCommands(joined) : joined;
        });
      }
      setInterim(interimText);
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      setError(ERRORS[e.error] ?? `Speech recognition error: ${e.error}`);
      wantRef.current = false;
    };
    rec.onend = () => {
      setInterim("");
      // Browsers stop after a pause in speech; keep going while the user hasn't pressed Stop.
      if (wantRef.current) {
        try { rec.start(); return; } catch { /* fall through */ }
      }
      setListening(false);
    };
    recRef.current = rec;
    wantRef.current = true;
    try {
      rec.start();
      setListening(true);
    } catch {
      setError("Couldn't start listening. Try again.");
    }
  }

  function stop() {
    wantRef.current = false;
    recRef.current?.stop();
    setListening(false);
  }

  if (supported === false) {
    return (
      <ErrorNote>
        Your browser doesn&apos;t support speech recognition. It works in Google Chrome and Microsoft Edge on desktop and Android.
        On iPhone, Safari support is partial — you can also use the microphone key on your keyboard to dictate.
      </ErrorNote>
    );
  }

  const fullText = finalText;
  const words = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-gray-300">Language
          <select value={lang} onChange={(e) => setLang(e.target.value)} disabled={listening}
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100">
            {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </label>
        {listening ? (
          <button onClick={stop} className={`${btnPrimary} !bg-red-600 hover:!bg-red-700`}><Square className="w-4 h-4" />Stop</button>
        ) : (
          <button onClick={start} disabled={supported === null} className={btnPrimary}><Mic className="w-4 h-4" />Start dictation</button>
        )}
        {listening && (
          <span className="inline-flex items-center gap-2 text-sm text-red-600" aria-live="polite">
            <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" /></span>
            Listening…
          </span>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
        <input type="checkbox" checked={commands} onChange={(e) => setCommands(e.target.checked)} className="accent-blue-600" />
        Spoken punctuation (say “comma”, “full stop”, “question mark”, “new line”)
      </label>

      {error && <ErrorNote>{error}</ErrorNote>}

      <div>
        <label htmlFor="stt-out" className={labelCls}>Transcript <span className="font-normal text-gray-400">· {words} words — you can edit it</span></label>
        <textarea id="stt-out" value={fullText + (interim ? (fullText ? " " : "") + interim : "")} rows={10}
          onChange={(e) => { if (!listening) setFinalText(e.target.value); }} readOnly={listening}
          placeholder="Press Start dictation and begin speaking…"
          className="w-full border border-gray-300 dark:border-gray-600 rounded-xl p-4 text-sm leading-relaxed text-gray-800 dark:text-gray-100 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y" />
      </div>

      <div className="flex flex-wrap gap-2">
        <CopyButton text={fullText} />
        <button onClick={() => downloadBlob(fullText, "transcript.txt", "text/plain;charset=utf-8")} disabled={!fullText} className={btnSecondary}><Download className="w-4 h-4" />Download .txt</button>
        <button onClick={() => { setFinalText(""); setInterim(""); }} disabled={!fullText || listening} className={btnSecondary}><Trash2 className="w-4 h-4" />Clear</button>
      </div>

      <InfoNote>
        Works best in Chrome or Edge with a headset mic in a quiet room. In Chrome, audio is sent to Google&apos;s speech service to be transcribed (PreppTools never receives it),
        so it needs an internet connection. Safari support is partial. For long recordings, pause briefly between sentences.
      </InfoNote>
    </div>
  );
}
