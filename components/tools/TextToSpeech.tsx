"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, Square } from "lucide-react";
import { ErrorNote, InfoNote, btnPrimary, btnSecondary, labelCls, textareaCls } from "./ToolKit";

const SAMPLE = "Welcome to PreppTools. Paste any text here and press Play to hear it read aloud. You can change the voice, speed and pitch.";

/** Splits text into sentences so we can highlight progress and avoid the long-utterance cut-off in Chrome. */
function splitSentences(text: string) {
  const parts = text.match(/[^.!?।\n]+[.!?।]*\s*|\n+/g) ?? [];
  const out: { text: string; start: number }[] = [];
  let pos = 0;
  for (const p of parts) {
    if (p.trim()) out.push({ text: p, start: pos });
    pos += p.length;
  }
  return out;
}

const langName = (code: string) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
};

export default function TextToSpeech() {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [text, setText] = useState(SAMPLE);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [state, setState] = useState<"idle" | "speaking" | "paused">("idle");
  const [current, setCurrent] = useState(-1);
  const cancelledRef = useRef(false);

  useEffect(() => {
    const ok = typeof window !== "undefined" && "speechSynthesis" in window;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection must run on the client
    setSupported(ok);
    if (!ok) return;
    const load = () => {
      const list = window.speechSynthesis.getVoices();
      if (!list.length) return;
      setVoices(list);
      setVoiceURI((prev) => {
        if (prev) return prev;
        const pref = list.find((v) => v.lang === "en-IN") ?? list.find((v) => v.lang.startsWith("hi")) ?? list.find((v) => v.default) ?? list[0];
        return pref.voiceURI;
      });
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, SpeechSynthesisVoice[]>();
    for (const v of voices) {
      const key = v.lang.split("-")[0];
      map.set(key, [...(map.get(key) ?? []), v]);
    }
    const priority = ["en", "hi"];
    return [...map.entries()].sort(([a], [b]) => {
      const pa = priority.indexOf(a), pb = priority.indexOf(b);
      if (pa !== -1 || pb !== -1) return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
      return langName(a).localeCompare(langName(b));
    });
  }, [voices]);

  const sentences = useMemo(() => splitSentences(text), [text]);

  function speakFrom(index: number) {
    const synth = window.speechSynthesis;
    if (index >= sentences.length) {
      setState("idle");
      setCurrent(-1);
      return;
    }
    const u = new SpeechSynthesisUtterance(sentences[index].text);
    const voice = voices.find((v) => v.voiceURI === voiceURI);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.rate = rate;
    u.pitch = pitch;
    u.onstart = () => setCurrent(index);
    u.onend = () => { if (!cancelledRef.current) speakFrom(index + 1); };
    u.onerror = (e) => {
      if (e.error === "interrupted" || e.error === "canceled") return;
      setState("idle");
      setCurrent(-1);
    };
    synth.speak(u);
  }

  function play() {
    const synth = window.speechSynthesis;
    if (state === "paused") {
      synth.resume();
      setState("speaking");
      return;
    }
    if (!text.trim()) return;
    cancelledRef.current = true;
    synth.cancel();
    cancelledRef.current = false;
    setState("speaking");
    speakFrom(0);
  }

  function pause() {
    window.speechSynthesis.pause();
    setState("paused");
  }

  function stop() {
    cancelledRef.current = true;
    window.speechSynthesis.cancel();
    setState("idle");
    setCurrent(-1);
  }

  if (supported === false) {
    return <ErrorNote>Your browser doesn&apos;t support speech synthesis. Try the latest Chrome, Edge, Safari or Firefox.</ErrorNote>;
  }

  const chars = text.length;

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="tts-text" className={labelCls}>Text</label>
        {state === "idle" ? (
          <textarea id="tts-text" value={text} onChange={(e) => setText(e.target.value)} rows={8} maxLength={20000} className={textareaCls} placeholder="Type or paste text to read aloud…" />
        ) : (
          <div className="w-full min-h-[194px] max-h-[320px] overflow-auto border border-gray-300 dark:border-gray-600 rounded-xl p-4 text-sm leading-relaxed text-gray-800 dark:text-gray-100 bg-white dark:bg-gray-900 whitespace-pre-wrap" aria-live="off">
            {sentences.map((s, i) => (
              <span key={s.start} className={i === current ? "bg-yellow-200 dark:bg-yellow-700/60 rounded" : ""}>{s.text}</span>
            ))}
          </div>
        )}
        <p className="text-xs text-gray-400 mt-1">{chars.toLocaleString("en-IN")} characters</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-gray-300 sm:col-span-3">Voice
          <select value={voiceURI} onChange={(e) => setVoiceURI(e.target.value)} disabled={state !== "idle" || !voices.length}
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100">
            {!voices.length && <option>Loading voices…</option>}
            {grouped.map(([lang, list]) => (
              <optgroup key={lang} label={langName(lang)}>
                {list.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang}){v.localService ? "" : " · online"}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-gray-300">Speed: {rate.toFixed(1)}×
          <input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} disabled={state !== "idle"} className="accent-blue-600" />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-gray-300">Pitch: {pitch.toFixed(1)}
          <input type="range" min={0.5} max={2} step={0.1} value={pitch} onChange={(e) => setPitch(Number(e.target.value))} disabled={state !== "idle"} className="accent-blue-600" />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {state === "speaking" ? (
          <button onClick={pause} className={btnPrimary}><Pause className="w-4 h-4" />Pause</button>
        ) : (
          <button onClick={play} disabled={!text.trim() || !voices.length} className={btnPrimary}><Play className="w-4 h-4" />{state === "paused" ? "Resume" : "Play"}</button>
        )}
        <button onClick={stop} disabled={state === "idle"} className={btnSecondary}><Square className="w-4 h-4" />Stop</button>
      </div>

      <InfoNote>
        Voices come from your device and browser, so the list differs between phones and computers (Chrome and Edge include extra online voices,
        including Indian English and Hindi). Browsers don&apos;t let websites save this speech as an audio file, so there&apos;s no MP3 download —
        use your device&apos;s screen or audio recorder if you need a file.
      </InfoNote>
    </div>
  );
}
