"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Plus, Trash2, Download, Loader2, ChevronLeft, ChevronRight, Eye, Edit3, FileText, LayoutGrid,
  ArrowUp, ArrowDown, Check, X, Sparkles, FilePlus2, AlertTriangle, RotateCcw, Info,
} from "lucide-react";
import { TEMPLATES, getTemplate, type TemplateMeta } from "@/components/resume/templates";
import { ResumeSheet, PrintRoot, printResume } from "@/components/resume/ResumeSheet";
import { downloadDocx } from "@/components/resume/docx";
import { roleSamples, getRoleSample } from "@/lib/resume/samples";
import { emptyResume, normalise, uid, type Edu, type Exp, type Proj, type ResumeData, type Skill } from "@/lib/resume/types";

const STORAGE_KEY = "pt_resume_v2";
const STEPS = ["Personal", "Summary", "Experience", "Education", "Skills", "Extras"] as const;

type Draft = { templateId: string; accent: string; data: ResumeData; updatedAt: number };

function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    const data = normalise(d?.data);
    if (!data) return null;
    const t = getTemplate(d.templateId);
    const accent = typeof d.accent === "string" && /^#[0-9a-f]{6}$/i.test(d.accent) ? d.accent : t.accents[0];
    return { templateId: t.id, accent, data, updatedAt: Number(d.updatedAt) || 0 };
  } catch {
    return null;
  }
}

const fileBase = (d: ResumeData) => `${(d.name.trim() || "my").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-resume`;

// ── Main ─────────────────────────────────────────────────────────────────────
export default function ResumeBuilderClient() {
  const [phase, setPhase] = useState<"gallery" | "editor">("gallery");
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [accent, setAccent] = useState(TEMPLATES[0].accents[0]);
  const [data, setData] = useState<ResumeData>(emptyResume);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [preferredSample, setPreferredSample] = useState<string | null>(null);
  const [pending, setPending] = useState<TemplateMeta | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore a saved draft and read ?template= / ?sample= deep links.
  useEffect(() => {
    const d = loadDraft();
    const params = new URLSearchParams(window.location.search);
    const sample = params.get("sample");
    const tParam = params.get("template");
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from localStorage/URL after mount */
    setDraft(d);
    if (sample && getRoleSample(sample)) setPreferredSample(sample);
    if (tParam && TEMPLATES.some((t) => t.id === tParam)) setPending(getTemplate(tParam));
    else if (d && !sample) {
      setTemplateId(d.templateId);
      setAccent(d.accent);
      setData(d.data);
      setPhase("editor");
    }
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Autosave while editing.
  useEffect(() => {
    if (!hydrated || phase !== "editor") return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ templateId, accent, data, updatedAt: Date.now() }));
      } catch { /* storage full or blocked — keep working in memory */ }
    }, 400);
    return () => clearTimeout(t);
  }, [hydrated, phase, templateId, accent, data]);

  const template = getTemplate(templateId);
  const hasContent = useMemo(() => !!(data.name || data.summary || data.experience.some((e) => e.title || e.company)), [data]);

  function chooseTemplate(t: TemplateMeta) {
    // Coming from the editor: keep everything typed so far, just restyle.
    if (hasContent) {
      setTemplateId(t.id);
      setAccent(t.accents.includes(accent) ? accent : t.accents[0]);
      setPhase("editor");
      return;
    }
    setPending(t);
  }

  function start(t: TemplateMeta, mode: "blank" | "sample" | "draft", sampleId?: string) {
    setTemplateId(t.id);
    setAccent(t.accents[0]);
    if (mode === "blank") setData(emptyResume());
    else if (mode === "sample") setData((getRoleSample(sampleId ?? t.sample) ?? getRoleSample(t.sample)!).data());
    else if (draft) setData(draft.data);
    setPending(null);
    setPhase("editor");
    window.history.replaceState(null, "", "/resume-builder");
    window.scrollTo(0, 0);
  }

  return (
    <>
      {phase === "gallery" ? (
        <Gallery
          onChoose={chooseTemplate}
          draft={hasContent ? null : draft}
          editing={hasContent}
          onContinue={() => {
            if (hasContent) { setPhase("editor"); return; }
            if (!draft) return;
            setTemplateId(draft.templateId);
            setAccent(draft.accent);
            setData(draft.data);
            setPhase("editor");
          }}
        />
      ) : (
        <Editor
          template={template}
          accent={accent}
          setAccent={setAccent}
          data={data}
          setData={setData}
          onChangeTemplate={() => { setPhase("gallery"); window.scrollTo(0, 0); }}
          onReset={() => {
            if (!confirm("Clear everything and start again? This removes your saved draft from this browser.")) return;
            try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
            setDraft(null);
            setData(emptyResume());
            setPhase("gallery");
          }}
        />
      )}
      {pending && (
        <StartDialog
          template={pending}
          draft={draft}
          preferredSample={preferredSample}
          onClose={() => setPending(null)}
          onStart={(mode, sampleId) => start(pending, mode, sampleId)}
        />
      )}
    </>
  );
}

// ── Gallery ──────────────────────────────────────────────────────────────────
const FILTERS = ["All", "ATS-safe", "Two-column", "Classic", "Modern", "Creative"] as const;

function Gallery({ onChoose, draft, editing, onContinue }: {
  onChoose: (t: TemplateMeta) => void; draft: Draft | null; editing: boolean; onContinue: () => void;
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const samples = useMemo(() => Object.fromEntries(TEMPLATES.map((t) => [t.id, getRoleSample(t.sample)!.data()])), []);
  const list = TEMPLATES.filter((t) => filter === "All" || t.layout === filter || t.style === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">Resume Builder · Free · No sign-up</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">Choose a resume template</h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Pick a design, start blank or from an example for your role, and download a polished PDF. You can switch templates any time without losing your work.
          </p>
        </div>
        {(draft || editing) && (
          <button onClick={onContinue} className="inline-flex items-center gap-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40">
            <Edit3 className="h-4 w-4" /> {editing ? "Back to editing" : "Continue your saved resume"}
          </button>
        )}
      </div>

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter templates">
        {FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${filter === f ? "border-blue-600 bg-blue-600 text-white" : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300"}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {list.map((t) => (
          <article key={t.id} className="group flex flex-col">
            <button onClick={() => onChoose(t)} aria-label={`Use the ${t.name} template`}
              className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white shadow-sm transition-all group-hover:-translate-y-0.5 group-hover:border-blue-400 group-hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              <ResumeSheet template={t} data={samples[t.id]} accent={t.accents[0]} onePage />
              <span className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-gray-900/60 via-gray-900/0 to-transparent pb-5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow">{editing ? "Switch to this template" : "Use this template"}</span>
              </span>
            </button>
            <div className="mt-3 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-white">{t.name}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{t.description}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${t.layout === "ATS-safe" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"}`}>
                {t.layout}
              </span>
            </div>
            <div className="mt-2 flex gap-1.5" aria-label="Accent colours">
              {t.accents.map((c) => <span key={c} className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: c }} />)}
            </div>
          </article>
        ))}
      </div>

      <p className="mt-10 text-center text-sm text-gray-500 dark:text-gray-400">
        Prefer a ready-made Word file? <Link href="/resume-templates" className="font-medium text-blue-600 hover:underline dark:text-blue-400">Browse role-specific templates</Link>
        {" · "}Done? <Link href="/tools/ats-score" className="font-medium text-blue-600 hover:underline dark:text-blue-400">Check your ATS score</Link>
      </p>
    </div>
  );
}

// ── Start dialog ─────────────────────────────────────────────────────────────
function StartDialog({ template, draft, preferredSample, onClose, onStart }: {
  template: TemplateMeta; draft: Draft | null; preferredSample: string | null;
  onClose: () => void; onStart: (mode: "blank" | "sample" | "draft", sampleId?: string) => void;
}) {
  const [sampleId, setSampleId] = useState(preferredSample ?? template.sample);
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    dialog.current?.querySelector<HTMLElement>("button, select")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const option = "w-full text-left rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors";
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-gray-900/50 p-0 sm:p-4" onClick={onClose}>
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="start-title" onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">{template.name} template</p>
            <h2 id="start-title" className="mt-1 text-xl font-bold text-gray-900 dark:text-white">How do you want to start?</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-5 space-y-3">
          <div className={`${option} cursor-default`}>
            <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white"><Sparkles className="h-4 w-4 text-blue-600" /> Start from an example</div>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Pre-filled with realistic content for your role — replace it with your own.</p>
            <div className="mt-3 flex gap-2">
              <select value={sampleId} onChange={(e) => setSampleId(e.target.value)} aria-label="Example role"
                className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100">
                {roleSamples.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <button onClick={() => onStart("sample", sampleId)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Use example</button>
            </div>
          </div>
          <button className={option} onClick={() => onStart("blank")}>
            <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white"><FilePlus2 className="h-4 w-4 text-gray-500" /> Start blank</div>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">An empty resume in this design.</p>
          </button>
          {draft && (
            <button className={option} onClick={() => onStart("draft")}>
              <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white"><RotateCcw className="h-4 w-4 text-gray-500" /> Use my saved resume</div>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Continue with {draft.data.name || "your saved draft"} in this new design.</p>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Editor ───────────────────────────────────────────────────────────────────
const inp = "w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-900 placeholder:text-gray-400 dark:placeholder:text-gray-500 transition-colors";
const lbl = "block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1";
function F({ l, children, hint }: { l: string; children: React.ReactNode; hint?: string }) {
  return <label className="block"><span className={lbl}>{l}</span>{children}{hint && <span className="mt-1 block text-[11px] text-gray-400">{hint}</span>}</label>;
}

function move<T extends { id: string }>(list: T[], id: string, dir: -1 | 1): T[] {
  const i = list.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function ItemCard({ label, index, count, onUp, onDown, onDelete, canDelete = true, children }: {
  label: string; index: number; count: number; onUp: () => void; onDown: () => void; onDelete: () => void; canDelete?: boolean; children: React.ReactNode;
}) {
  const btn = "p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 dark:hover:text-gray-200 disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label} {index + 1}</span>
        <div className="flex items-center gap-0.5">
          <button type="button" onClick={onUp} disabled={index === 0} className={btn} aria-label={`Move ${label.toLowerCase()} up`}><ArrowUp className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={onDown} disabled={index === count - 1} className={btn} aria-label={`Move ${label.toLowerCase()} down`}><ArrowDown className="h-3.5 w-3.5" /></button>
          {canDelete && <button type="button" onClick={onDelete} className={`${btn} hover:!text-red-500`} aria-label={`Delete ${label.toLowerCase()}`}><Trash2 className="h-3.5 w-3.5" /></button>}
        </div>
      </div>
      {children}
    </div>
  );
}

function Editor({ template, accent, setAccent, data, setData, onChangeTemplate, onReset }: {
  template: TemplateMeta; accent: string; setAccent: (c: string) => void;
  data: ResumeData; setData: React.Dispatch<React.SetStateAction<ResumeData>>;
  onChangeTemplate: () => void; onReset: () => void;
}) {
  const [step, setStep] = useState(0);
  const [mTab, setMTab] = useState<"edit" | "preview">("edit");
  const [docxBusy, setDocxBusy] = useState(false);

  const set = <K extends keyof ResumeData>(k: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setData((d) => ({ ...d, [k]: e.target.value }));
  const list = <K extends "experience" | "education" | "skills" | "projects">(k: K) => ({
    add: (item: ResumeData[K][number]) => setData((d) => ({ ...d, [k]: [...d[k], item] })),
    del: (id: string) => setData((d) => ({ ...d, [k]: (d[k] as { id: string }[]).filter((x) => x.id !== id) })),
    up: (id: string) => setData((d) => ({ ...d, [k]: move(d[k] as { id: string }[], id, -1) })),
    down: (id: string) => setData((d) => ({ ...d, [k]: move(d[k] as { id: string }[], id, 1) })),
    edit: (id: string, f: string, val: string) => setData((d) => ({ ...d, [k]: (d[k] as { id: string }[]).map((x) => (x.id === id ? { ...x, [f]: val } : x)) })),
  });
  const exp = list("experience"), edu = list("education"), skl = list("skills"), prj = list("projects");

  async function wordDownload() {
    setDocxBusy(true);
    try { await downloadDocx(data, accent, fileBase(data)); } catch (e) { console.error(e); alert("Couldn't create the Word file. Please try again."); } finally { setDocxBusy(false); }
  }

  return (
    <div className="flex flex-col" style={{ height: "calc(100dvh - 64px)" }}>
      {/* Toolbar */}
      <div className="shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button onClick={onChangeTemplate} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800">
            <LayoutGrid className="h-4 w-4" /> <span className="hidden sm:inline">Templates</span>
          </button>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{template.name} template</p>
            <p className="hidden sm:block text-[11px] text-gray-500 dark:text-gray-400">Autosaved in this browser</p>
          </div>
          <div className="flex items-center gap-1.5 pl-1" role="radiogroup" aria-label="Accent colour">
            {template.accents.map((c) => (
              <button key={c} role="radio" aria-checked={accent === c} aria-label={`Accent ${c}`} onClick={() => setAccent(c)}
                className={`flex h-6 w-6 items-center justify-center rounded-full ring-offset-2 ring-offset-white dark:ring-offset-gray-900 transition ${accent === c ? "ring-2 ring-gray-900 dark:ring-white" : "ring-1 ring-black/10 hover:scale-110"}`}
                style={{ background: c }}>
                {accent === c && <Check className="h-3.5 w-3.5 text-white" />}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onReset} title="Start over" aria-label="Start over" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200">
            <RotateCcw className="h-4 w-4" />
          </button>
          <button onClick={wordDownload} disabled={docxBusy} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 px-3.5 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50">
            {docxBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} Word
          </button>
          <button onClick={() => printResume(fileBase(data))} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <Download className="h-4 w-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="shrink-0 lg:hidden flex border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        {(["edit", "preview"] as const).map((t) => (
          <button key={t} onClick={() => setMTab(t)}
            className={`flex-1 py-2.5 text-sm font-medium flex items-center justify-center gap-1.5 ${mTab === t ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500 dark:text-gray-400"}`}>
            {t === "edit" ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}{t === "edit" ? "Edit" : "Preview"}
          </button>
        ))}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Form */}
        <div className={`${mTab === "preview" ? "hidden lg:flex" : "flex"} flex-col w-full lg:w-[42%] xl:w-[38%] border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900`}>
          <div className="shrink-0 flex overflow-x-auto gap-1 border-b border-gray-200 dark:border-gray-700 px-3 py-2">
            {STEPS.map((s, i) => (
              <button key={s} onClick={() => setStep(i)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium ${step === i ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"}`}>
                {i + 1}. {s}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {step === 0 && <>
              <p className="text-xs text-gray-400">Your name, title and contact details appear at the top.</p>
              <F l="Full name"><input className={inp} placeholder="Priya Sharma" value={data.name} onChange={set("name")} autoComplete="name" /></F>
              <F l="Job title / headline" hint="The role you are, or the role you want."><input className={inp} placeholder="Senior Software Engineer" value={data.headline} onChange={set("headline")} /></F>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <F l="Email"><input className={inp} type="email" placeholder="you@email.com" value={data.email} onChange={set("email")} autoComplete="email" /></F>
                <F l="Phone"><input className={inp} placeholder="+91 98765 43210" value={data.phone} onChange={set("phone")} autoComplete="tel" /></F>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <F l="LinkedIn"><input className={inp} placeholder="linkedin.com/in/yourname" value={data.linkedin} onChange={set("linkedin")} /></F>
                <F l="Website / GitHub / Portfolio"><input className={inp} placeholder="github.com/yourname" value={data.github} onChange={set("github")} /></F>
              </div>
              <F l="Location"><input className={inp} placeholder="Bengaluru, India" value={data.location} onChange={set("location")} /></F>
            </>}

            {step === 1 && <>
              <p className="text-xs text-gray-400">2–4 sentences: your experience level, strongest results, and what you&apos;re looking for.</p>
              <F l="Professional summary">
                <textarea className={`${inp} h-48 resize-y`} value={data.summary} onChange={set("summary")}
                  placeholder="Software engineer with 4 years of experience building scalable backend systems in Go and Node.js. Delivered APIs serving 5M+ daily requests with p99 latency under 50ms." />
              </F>
              <p className={`text-right text-xs ${data.summary.length > 600 ? "text-amber-600" : "text-gray-400"}`}>{data.summary.length} characters{data.summary.length > 600 ? " — consider trimming" : ""}</p>
            </>}

            {step === 2 && <div className="space-y-4">
              <p className="text-xs text-gray-400">Most recent first. Start bullets with a verb and include numbers where you can.</p>
              {data.experience.map((e, i) => (
                <ItemCard key={e.id} label="Position" index={i} count={data.experience.length} onUp={() => exp.up(e.id)} onDown={() => exp.down(e.id)} onDelete={() => exp.del(e.id)}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <F l="Job title"><input className={inp} placeholder="Software Engineer" value={e.title} onChange={(ev) => exp.edit(e.id, "title", ev.target.value)} /></F>
                    <F l="Company"><input className={inp} placeholder="Acme Corp" value={e.company} onChange={(ev) => exp.edit(e.id, "company", ev.target.value)} /></F>
                    <F l="Location"><input className={inp} placeholder="Bengaluru, India" value={e.location} onChange={(ev) => exp.edit(e.id, "location", ev.target.value)} /></F>
                    <F l="Dates"><input className={inp} placeholder="Jan 2022 – Present" value={e.period} onChange={(ev) => exp.edit(e.id, "period", ev.target.value)} /></F>
                  </div>
                  <F l="Achievements — one per line">
                    <textarea className={`${inp} h-32 resize-y`} value={e.bullets} onChange={(ev) => exp.edit(e.id, "bullets", ev.target.value)}
                      placeholder={"Led a team of 5 to ship a payments platform\nCut API latency from 340ms to 48ms"} />
                  </F>
                </ItemCard>
              ))}
              <button onClick={() => exp.add({ id: uid(), title: "", company: "", location: "", period: "", bullets: "" } as Exp)} className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"><Plus className="w-4 h-4" /> Add position</button>
            </div>}

            {step === 3 && <div className="space-y-4">
              {data.education.map((e, i) => (
                <ItemCard key={e.id} label="Qualification" index={i} count={data.education.length} onUp={() => edu.up(e.id)} onDown={() => edu.down(e.id)} onDelete={() => edu.del(e.id)}>
                  <F l="Degree / qualification"><input className={inp} placeholder="B.Tech in Computer Science" value={e.degree} onChange={(ev) => edu.edit(e.id, "degree", ev.target.value)} /></F>
                  <F l="University / school"><input className={inp} placeholder="IIT Bombay" value={e.university} onChange={(ev) => edu.edit(e.id, "university", ev.target.value)} /></F>
                  <div className="grid grid-cols-2 gap-3">
                    <F l="Year"><input className={inp} placeholder="2022" value={e.year} onChange={(ev) => edu.edit(e.id, "year", ev.target.value)} /></F>
                    <F l="CGPA / %"><input className={inp} placeholder="8.7/10" value={e.gpa} onChange={(ev) => edu.edit(e.id, "gpa", ev.target.value)} /></F>
                  </div>
                </ItemCard>
              ))}
              <button onClick={() => edu.add({ id: uid(), degree: "", university: "", year: "", gpa: "" } as Edu)} className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"><Plus className="w-4 h-4" /> Add qualification</button>
            </div>}

            {step === 4 && <div className="space-y-4">
              <p className="text-xs text-gray-400">Group skills by category — ATS software and recruiters scan these first.</p>
              {data.skills.map((s, i) => (
                <ItemCard key={s.id} label="Category" index={i} count={data.skills.length} onUp={() => skl.up(s.id)} onDown={() => skl.down(s.id)} onDelete={() => skl.del(s.id)}>
                  <F l="Category"><input className={inp} placeholder="Languages / Tools / Soft skills" value={s.category} onChange={(ev) => skl.edit(s.id, "category", ev.target.value)} /></F>
                  <F l="Skills (comma separated)"><input className={inp} placeholder="Python, SQL, React, AWS" value={s.items} onChange={(ev) => skl.edit(s.id, "items", ev.target.value)} /></F>
                </ItemCard>
              ))}
              <button onClick={() => skl.add({ id: uid(), category: "", items: "" } as Skill)} className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"><Plus className="w-4 h-4" /> Add category</button>
            </div>}

            {step === 5 && <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Projects <span className="font-normal text-gray-400">(optional)</span></h3>
                {data.projects.map((p, i) => (
                  <ItemCard key={p.id} label="Project" index={i} count={data.projects.length} onUp={() => prj.up(p.id)} onDown={() => prj.down(p.id)} onDelete={() => prj.del(p.id)}>
                    <F l="Project name (add a link if you have one)"><input className={inp} placeholder="Job Portal — github.com/you/jobportal" value={p.name} onChange={(ev) => prj.edit(p.id, "name", ev.target.value)} /></F>
                    <F l="Key points — one per line"><textarea className={`${inp} h-24 resize-y`} value={p.bullets} onChange={(ev) => prj.edit(p.id, "bullets", ev.target.value)} placeholder={"Built with React and Node.js, 200+ listings\nAdded JWT auth and search filters"} /></F>
                  </ItemCard>
                ))}
                <button onClick={() => prj.add({ id: uid(), name: "", bullets: "" } as Proj)} className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"><Plus className="w-4 h-4" /> Add project</button>
              </div>
              <F l="Certifications (one per line)">
                <textarea className={`${inp} h-24 resize-y`} value={data.certifications} onChange={set("certifications")} placeholder={"AWS Certified Developer – Associate, 2023\nGoogle Data Analytics Certificate, 2022"} />
              </F>
              <F l="Languages (comma separated)">
                <input className={inp} value={data.languages} onChange={set("languages")} placeholder="English (Fluent), Hindi (Native)" />
              </F>
            </div>}
          </div>

          <div className="shrink-0 border-t border-gray-200 dark:border-gray-700 px-5 py-3 flex items-center justify-between">
            <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 disabled:opacity-30"><ChevronLeft className="w-4 h-4" /> Back</button>
            <span className="text-xs text-gray-400">Step {step + 1} of {STEPS.length}</span>
            {step < STEPS.length - 1 ? (
              <button onClick={() => setStep((s) => s + 1)} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">Next <ChevronRight className="w-4 h-4" /></button>
            ) : (
              <button onClick={() => { setMTab("preview"); printResume(fileBase(data)); }} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">Download <Download className="w-4 h-4" /></button>
            )}
          </div>
        </div>

        {/* Preview */}
        <div className={`${mTab === "edit" ? "hidden lg:flex" : "flex"} flex-col flex-1 bg-gray-100 dark:bg-gray-950 overflow-hidden`}>
          <div className="shrink-0 flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
            <span className="font-medium">Live preview · A4</span>
            <span className="inline-flex items-center gap-1"><Info className="h-3.5 w-3.5" /> PDF: choose “Save as PDF” as the destination in the print window. The text stays selectable for ATS.</span>
          </div>
          {template.layout === "Two-column" && (
            <div className="shrink-0 flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-900/20 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Two-column layouts look great to people, but some applicant tracking systems read the columns out of order. For large company job portals, Modern or Classic is the safer choice.
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-4 lg:p-8">
            <div className="mx-auto max-w-[794px] bg-white shadow-xl ring-1 ring-black/5">
              <ResumeSheet template={template} data={data} accent={accent} />
            </div>
          </div>
        </div>
      </div>

      <PrintRoot template={template} data={data} accent={accent} />
    </div>
  );
}
