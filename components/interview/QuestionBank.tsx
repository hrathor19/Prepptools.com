"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ChevronDown, Lightbulb, MessageSquare, Search, Star, Check, CircleCheck, ArrowRight, X, ChevronsUpDown, RotateCcw,
} from "lucide-react";
import { roles } from "@/lib/interview-data";
import { POPULAR_ROLE_IDS, SELECT_ROLE_EVENT, roleGroups, roleIcons } from "./roleMeta";

// ── Practised-question progress, kept in this browser ────────────────────────
const STORE_KEY = "pt_ip_practised_v1";
const listeners = new Set<() => void>();
const readStore = () => {
  try { return localStorage.getItem(STORE_KEY) ?? "{}"; } catch { return "{}"; }
};
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}
function writeStore(map: Record<string, number[]>) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(map)); } catch { /* storage blocked — progress just won't persist */ }
  listeners.forEach((l) => l());
}
function usePractised() {
  const raw = useSyncExternalStore(subscribe, readStore, () => "{}");
  const map = useMemo<Record<string, number[]>>(() => {
    try { return JSON.parse(raw) ?? {}; } catch { return {}; }
  }, [raw]);
  const toggle = (roleId: string, i: number) => {
    const set = new Set(map[roleId] ?? []);
    if (set.has(i)) set.delete(i); else set.add(i);
    writeStore({ ...map, [roleId]: [...set] });
  };
  const reset = (roleId: string) => {
    const next = { ...map };
    delete next[roleId];
    writeStore(next);
  };
  return { map, toggle, reset };
}

const roleById = (id: string) => roles.find((r) => r.id === id);
const DEFAULT_ROLE = "software-engineer";

function RoleIcon({ id, className = "w-4 h-4" }: { id: string; className?: string }) {
  const Icon = roleIcons[id];
  return Icon ? <Icon className={className} aria-hidden="true" /> : null;
}

/**
 * Star badge for roles among the most searched interview topics. The tooltip
 * uses fixed positioning so the scrollable sidebar never clips it.
 */
function HighlySearchedStar() {
  const ref = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  return (
    <span
      ref={ref}
      onMouseEnter={() => { const r = ref.current?.getBoundingClientRect(); if (r) setPos({ x: r.left + r.width / 2, y: r.bottom + 6 }); }}
      onMouseLeave={() => setPos(null)}
      className="relative inline-flex shrink-0"
    >
      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="sr-only">Highly searched</span>
      {pos && (
        <span role="tooltip" style={{ left: pos.x, top: pos.y }}
          className="pointer-events-none fixed z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 dark:bg-gray-100 px-2 py-1 text-[11px] font-medium text-white dark:text-gray-900 shadow-lg">
          Highly searched
        </span>
      )}
    </span>
  );
}

/** Searchable, grouped role list — the desktop sidebar and the mobile picker sheet. */
function RoleList({ active, onSelect, progress, autoFocus = false }: {
  active: string; onSelect: (id: string) => void; progress: Record<string, number[]>; autoFocus?: boolean;
}) {
  const [search, setSearch] = useState("");
  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return roleGroups;
    return roleGroups
      .map((g) => ({ ...g, ids: g.ids.filter((id) => roleById(id)?.label.toLowerCase().includes(q)) }))
      .filter((g) => g.ids.length > 0);
  }, [search]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative mb-3 shrink-0">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          placeholder={`Search ${roles.length} roles…`}
          value={search}
          autoFocus={autoFocus}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search roles"
          className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 py-2 pl-9 pr-3 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <p className="mb-2 flex shrink-0 items-center gap-1.5 px-1 text-[11px] text-gray-400 dark:text-gray-500">
        <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" /> Highly searched roles
      </p>
      {groups.length === 0 && <p className="px-1 py-2 text-sm text-gray-400">No roles match &quot;{search}&quot;</p>}
      <nav aria-label="Interview roles" className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">{g.label}</p>
            {g.ids.map((id) => {
              const r = roleById(id)!;
              const on = id === active;
              const done = progress[id]?.length ?? 0;
              return (
                <button key={id} onClick={() => onSelect(id)} aria-current={on ? "true" : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${on ? "bg-blue-50 font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"}`}>
                  <span className={on ? "text-blue-600 dark:text-blue-400" : "text-gray-400"}><RoleIcon id={id} /></span>
                  <span className="truncate">{r.label}</span>
                  {r.highlySearched && <HighlySearchedStar />}
                  {done > 0 && (
                    <span className="ml-auto shrink-0 text-[11px] font-medium tabular-nums text-emerald-600 dark:text-emerald-400" title={`${done} practised`}>
                      {done}/{r.questions.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );
}

export default function QuestionBank() {
  // Server-renders the default role (so the questions are in the HTML for
  // search engines); ?role= and hero clicks switch it in the browser.
  const [activeRole, setActiveRole] = useState(DEFAULT_ROLE);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [showSample, setShowSample] = useState<number | null>(null);
  const [category, setCategory] = useState("All");
  const [sheetOpen, setSheetOpen] = useState(false);
  const { map: practised, toggle, reset } = usePractised();
  const top = useRef<HTMLDivElement>(null);

  // ?role= on load, and the hero's popular-role cards.
  useEffect(() => {
    const show = (id: string | null) => {
      if (!id || !roleById(id)) return;
      setActiveRole(id);
      setOpenIdx(null);
      setShowSample(null);
      setCategory("All");
    };
    show(new URLSearchParams(window.location.search).get("role"));
    const onSelect = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      show(id);
      const url = new URL(window.location.href);
      url.searchParams.set("role", id);
      window.history.replaceState(null, "", url);
    };
    window.addEventListener(SELECT_ROLE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_ROLE_EVENT, onSelect);
  }, []);

  // Close the mobile sheet on Escape and lock page scroll while it's open.
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSheetOpen(false); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [sheetOpen]);

  const role = roleById(activeRole)!;
  const categories = useMemo(() => ["All", ...new Set(role.questions.map((q) => q.category))], [role]);
  const done = new Set(practised[role.id] ?? []);
  const visible = role.questions.map((q, i) => ({ q, i })).filter(({ q }) => category === "All" || q.category === category);
  const pct = Math.round((done.size / role.questions.length) * 100);

  function selectRole(id: string) {
    setActiveRole(id);
    setOpenIdx(null);
    setShowSample(null);
    setCategory("All");
    setSheetOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.set("role", id);
    window.history.replaceState(null, "", url);
    if (window.innerWidth < 1024) top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openNext(from: number) {
    const pos = visible.findIndex((v) => v.i === from);
    const next = visible[pos + 1];
    if (!next) return;
    setOpenIdx(next.i);
    setShowSample(null);
    requestAnimationFrame(() => document.getElementById(`q-${next.i}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }

  const popular = POPULAR_ROLE_IDS.map((id) => roleById(id)).filter((r) => r !== undefined);

  return (
    <div ref={top} className="flex scroll-mt-32 flex-col gap-6 lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-32 flex max-h-[calc(100vh-9rem)] flex-col rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-3">
          <RoleList active={activeRole} onSelect={selectRole} progress={practised} />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Mobile role picker */}
        <div className="mb-4 lg:hidden">
          <button onClick={() => setSheetOpen(true)} aria-haspopup="dialog"
            className="flex w-full items-center gap-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-left">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"><RoleIcon id={role.id} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-gray-400">Role</span>
              <span className="block truncate font-semibold text-gray-900 dark:text-white">{role.label}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400">Change <ChevronsUpDown className="h-4 w-4" /></span>
          </button>
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
            {popular.map((r) => (
              <button key={r.id} onClick={() => selectRole(r.id)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${r.id === activeRole ? "border-blue-600 bg-blue-600 text-white" : "border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-300"}`}>
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Role header with progress */}
        <div className="mb-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="hidden h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 sm:flex"><RoleIcon id={role.id} className="h-5 w-5" /></span>
              <div>
                <h3 className="flex items-center gap-1.5 text-lg font-bold text-gray-900 dark:text-white">{role.label}{role.highlySearched && <HighlySearchedStar />}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{role.questions.length} questions with expert tips and sample answers</p>
              </div>
            </div>
            <div className="w-full sm:w-56">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-gray-600 dark:text-gray-300">{done.size} of {role.questions.length} practised</span>
                {done.size > 0 && (
                  <button onClick={() => reset(role.id)} className="inline-flex items-center gap-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" title="Reset progress for this role">
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                )}
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Practice progress">
                <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
          {categories.length > 2 && (
            <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Question type">
              {categories.map((c) => (
                <button key={c} role="tab" aria-selected={category === c} onClick={() => { setCategory(c); setOpenIdx(null); }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${category === c ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900" : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"}`}>
                  {c}{c !== "All" && <span className="ml-1 opacity-60">{role.questions.filter((q) => q.category === c).length}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Questions */}
        <ol className="space-y-2">
          {visible.map(({ q, i }, n) => {
            const open = openIdx === i;
            const isDone = done.has(i);
            return (
              <li key={`${role.id}-${i}`} id={`q-${i}`} className={`overflow-hidden rounded-xl border bg-white dark:bg-gray-900 transition-colors ${open ? "border-blue-300 shadow-sm dark:border-blue-700" : "border-gray-200 dark:border-gray-700"}`}>
                <button onClick={() => { setOpenIdx(open ? null : i); setShowSample(null); }} aria-expanded={open}
                  className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/60 sm:px-5">
                  <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${isDone ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"}`}>
                    {isDone ? <Check className="h-3.5 w-3.5" /> : n + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-gray-900 dark:text-gray-100">{q.q}</span>
                    <span className="mt-1 inline-block text-[11px] font-medium text-gray-400">{q.category}</span>
                  </span>
                  <ChevronDown className={`mt-0.5 h-4 w-4 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
                </button>

                {open && (
                  <div className="space-y-3 border-t border-gray-100 dark:border-gray-800 px-4 pb-4 pt-4 sm:px-5">
                    <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-900/20">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      <p className="text-sm text-amber-900 dark:text-amber-200"><span className="font-semibold">Tip: </span>{q.tip}</p>
                    </div>

                    {showSample === i ? (
                      <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800/60">
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Sample answer</p>
                        <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-200">{q.sample}</p>
                      </div>
                    ) : (
                      <button onClick={() => setShowSample(i)} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">
                        <MessageSquare className="h-4 w-4 text-blue-600" /> Try answering out loud first, then see a sample answer
                      </button>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button onClick={() => toggle(role.id, i)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isDone ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-gray-900 text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900"}`}>
                        <CircleCheck className="h-4 w-4" /> {isDone ? "Practised" : "Mark as practised"}
                      </button>
                      {visible[n + 1] && (
                        <button onClick={() => openNext(i)} className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400">
                          Next question <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {done.size === role.questions.length && (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200">
            🎉 You&apos;ve practised every {role.label} question. Turn your best stories into STAR answers below.
          </p>
        )}
      </div>

      {/* Mobile role sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Choose a role">
          <div className="absolute inset-0 bg-gray-900/50" onClick={() => setSheetOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-2xl bg-white p-4 shadow-2xl dark:bg-gray-900">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">Choose a role</h3>
              <button onClick={() => setSheetOpen(false)} aria-label="Close" className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"><X className="h-5 w-5" /></button>
            </div>
            <RoleList active={activeRole} onSelect={selectRole} progress={practised} />
          </div>
        </div>
      )}
    </div>
  );
}
