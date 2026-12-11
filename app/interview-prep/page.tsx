import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, BookOpen, Briefcase, CalendarCheck, CheckCircle2, DollarSign, FileSearch, Layers, MessageSquareText,
  Sparkles, Star, TrendingUp,
} from "lucide-react";
import { Squiggle } from "@/components/decor/FloatingDecor";
import InterviewHeroDecor from "@/components/interview/InterviewHeroDecor";
import QuestionBank from "@/components/interview/QuestionBank";
import StarBuilder from "@/components/interview/StarBuilder";
import SalaryScript from "@/components/interview/SalaryScript";
import RoleLink from "@/components/interview/RoleLink";
import { POPULAR_ROLE_IDS, roleGroups, roleIcons } from "@/components/interview/roleMeta";
import { roles } from "@/lib/interview-data";

// Live numbers so the copy never goes out of date.
const QUESTION_COUNT = roles.reduce((n, r) => n + r.questions.length, 0);
const QUESTIONS_LABEL = `${Math.floor(QUESTION_COUNT / 10) * 10}+`;

export const metadata: Metadata = {
  title: "Interview Prep — Questions, Sample Answers & STAR Builder",
  description: `Free interview preparation: ${QUESTIONS_LABEL} questions with expert tips and sample answers for ${roles.length} roles, a STAR answer builder and a salary negotiation script generator. No sign-up.`,
  keywords: ["interview questions", "interview preparation", "STAR method", "salary negotiation", "software engineer interview", "AI engineer interview questions", "HR interview questions", "free interview prep"],
  alternates: { canonical: "https://www.prepptools.com/interview-prep" },
  openGraph: {
    title: "Interview Prep — Questions, Sample Answers & STAR Builder",
    description: `${QUESTIONS_LABEL} role-specific interview questions with sample answers, a STAR answer builder and salary negotiation scripts. Free, no sign-up.`,
    url: "https://www.prepptools.com/interview-prep",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Interview Prep",
  description: "Free interview preparation: role-specific questions with sample answers, a STAR method builder and a salary negotiation script generator.",
  url: "https://www.prepptools.com/interview-prep",
  provider: { "@type": "Organization", name: "PreppTools", url: "https://www.prepptools.com" },
};

/** Icon colours for the hero role cards, in order. */
const ROLE_TINTS = [
  "bg-sky-400/15 text-sky-300", "bg-violet-400/15 text-violet-300", "bg-emerald-400/15 text-emerald-300",
  "bg-amber-400/15 text-amber-300", "bg-rose-400/15 text-rose-300", "bg-pink-400/15 text-pink-300",
  "bg-cyan-400/15 text-cyan-300", "bg-blue-400/15 text-blue-300",
];

const SECTIONS = [
  { id: "questions", label: "Question bank" },
  { id: "star", label: "STAR builder" },
  { id: "salary", label: "Salary script" },
  { id: "tips", label: "Interview tips" },
];

const tips = [
  { title: "Research the company", body: "Know their product, recent news and mission — and how your role helps them." },
  { title: "Prepare 3 STAR stories", body: "Three strong stories can flex to answer most behavioural questions." },
  { title: "Quantify your impact", body: "Every project you mention should have a number: time saved, revenue, users, %." },
  { title: "Practise out loud", body: "Answering aloud feels very different from rehearsing in your head. Record yourself once." },
  { title: "Ask 2–3 thoughtful questions", body: "Ask about the team, success in the first 90 days, or the biggest challenge ahead." },
  { title: "Follow up within 24 hours", body: "Send a short, specific thank-you that mentions something you discussed." },
];

const related = [
  { href: "/resume-builder", icon: Briefcase, title: "Resume Builder", desc: "8 professional templates. Download a PDF in minutes." },
  { href: "/tools/ats-score", icon: FileSearch, title: "ATS Resume Checker", desc: "See how your resume matches a job description." },
  { href: "/tools/notice-period-calculator", icon: TrendingUp, title: "Notice Period Calculator", desc: "Your last working day and buyout cost." },
];

function SectionHeader({ eyebrow, title, desc, icon: Icon }: { eyebrow: string; title: string; desc: string; icon: React.ElementType }) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <span className="mt-1 hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 sm:flex">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">{eyebrow}</span>
        <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
        <p className="mt-1 max-w-3xl text-sm text-gray-500 dark:text-gray-400">{desc}</p>
      </div>
    </div>
  );
}

export default function InterviewPrepPage() {
  const popular = POPULAR_ROLE_IDS.map((id) => roles.find((r) => r.id === id)).filter((r) => r !== undefined);

  return (
    <div className="bg-white dark:bg-gray-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ── HERO (same palette as the homepage) ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-0 top-0 h-[460px] w-[460px] rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -left-24 bottom-0 h-[360px] w-[360px] rounded-full bg-indigo-500/20 blur-3xl" />
          {/* Grid, fading out towards the edges */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
              maskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 30%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 30%, transparent 100%)",
            }}
          />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-32">
          <InterviewHeroDecor />
          <div className="relative z-10 min-w-0">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 text-sm font-medium text-blue-200">
              <Sparkles className="h-3.5 w-3.5" /> Free · No sign-up · Includes AI roles
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.12] text-white sm:text-5xl">
              Walk into every interview{" "}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-blue-300 via-cyan-300 to-teal-300 bg-clip-text text-transparent">fully prepared</span>
                <Squiggle />
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-blue-100/80">
              {QUESTIONS_LABEL} real interview questions with expert tips and sample answers for {roles.length} roles — plus a STAR answer builder and a salary negotiation script.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#questions" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 shadow-lg hover:bg-blue-50">
                Start practising <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#star" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 font-semibold text-white hover:bg-white/20">
                Build a STAR answer
              </a>
            </div>
            <ul className="mt-9 grid max-w-lg grid-cols-3 gap-3 sm:gap-4">
              {[
                { v: QUESTIONS_LABEL, l: "Questions", icon: MessageSquareText, tint: "text-sky-300" },
                { v: String(roles.length), l: "Job roles", icon: Briefcase, tint: "text-amber-300" },
                { v: String(roleGroups.length), l: "Fields", icon: Layers, tint: "text-emerald-300" },
              ].map((s) => (
                <li key={s.l} className="flex items-center gap-3">
                  <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] ring-1 ring-white/15 sm:flex" aria-hidden="true">
                    <s.icon className={`h-5 w-5 ${s.tint}`} />
                  </span>
                  <p>
                    <span className="block text-2xl font-extrabold leading-none text-white">{s.v}</span>
                    <span className="mt-1 block text-sm text-blue-300/80">{s.l}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular roles — one click to that role's questions */}
          <div className="relative z-10 min-w-0">
            {/* Mock interview chat — sets the scene (wide screens) */}
            <div className="pointer-events-none absolute -top-[8.5rem] right-0 hidden lg:block" aria-hidden="true">
              <div className="animate-study-float w-72 space-y-2" style={{ animationDelay: "-1s" }}>
                <div className="flex items-end gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 text-[10px] font-bold text-white ring-2 ring-white/20">HR</span>
                  <p className="rounded-2xl rounded-bl-md bg-white px-3 py-2 text-xs font-medium leading-snug text-gray-800 shadow-xl shadow-black/25">
                    Tell me about a time you solved a tough problem.
                  </p>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <span className="flex items-center gap-1 rounded-2xl rounded-br-md bg-blue-500 px-3 py-2.5 shadow-xl shadow-blue-900/40">
                    {[0, 0.15, 0.3].map((d) => (
                      <span key={d} className="animate-typing-dot h-1.5 w-1.5 rounded-full bg-white" style={{ animationDelay: `${d}s` }} />
                    ))}
                  </span>
                  <span className="flex gap-1">
                    {["S", "T", "A", "R"].map((l) => (
                      <span key={l} className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-400/90 text-[10px] font-extrabold text-emerald-950">{l}</span>
                    ))}
                  </span>
                </div>
              </div>
            </div>
            {/* Calendar invite chip */}
            <div className="pointer-events-none absolute -bottom-[4.5rem] right-2 hidden lg:block" aria-hidden="true">
              <div className="animate-study-float flex items-center gap-2.5 rounded-2xl bg-white px-3 py-2 shadow-xl shadow-black/25" style={{ animationDelay: "-3.5s" }}>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><CalendarCheck className="h-4 w-4" /></span>
                <span className="leading-tight">
                  <span className="block text-sm font-bold text-gray-900">Interview scheduled</span>
                  <span className="block text-[11px] text-gray-500">Mon · 10:00 AM</span>
                </span>
              </div>
            </div>

            <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-200/70">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" /> Most searched roles
            </p>
            <div className="grid grid-cols-2 gap-3">
              {popular.map((r, i) => {
                const Icon = roleIcons[r.id];
                const tint = ROLE_TINTS[i % ROLE_TINTS.length];
                return (
                  <RoleLink key={r.id} roleId={r.id}
                    className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-3.5 py-3 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.14]">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-white/10 transition-transform duration-200 group-hover:scale-110 ${tint}`}>
                      {Icon && <Icon className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{r.label}</span>
                      <span className="block text-xs text-white/55">{r.questions.length} questions</span>
                    </span>
                  </RoleLink>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── STICKY SECTION NAV ── */}
      <nav aria-label="On this page" className="sticky top-16 z-40 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 sm:px-6 [scrollbar-width:none]">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}
              className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white">
              {s.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-14">
        <section id="questions" className="scroll-mt-32">
          <SectionHeader icon={BookOpen} eyebrow="Practise" title="Interview question bank"
            desc="Pick your role, open a question, read the tip, try answering out loud — then compare with the sample answer. Mark questions as practised to track your progress (saved in this browser)." />
          <QuestionBank />
        </section>

        <section id="star" className="scroll-mt-32">
          <SectionHeader icon={Star} eyebrow="Answer framework" title="STAR answer builder"
            desc="Situation, Task, Action, Result — the structure interviewers expect for behavioural questions. Fill in each part and get a polished, copy-ready answer." />
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
            <StarBuilder />
          </div>
        </section>

        <section id="salary" className="scroll-mt-32">
          <SectionHeader icon={DollarSign} eyebrow="Negotiation" title="Salary negotiation script"
            desc="Enter your offer and what you're aiming for, and get a professional script for the conversation — polite, confident and backed by your experience." />
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
            <SalaryScript />
          </div>
        </section>

        <section id="tips" className="scroll-mt-32">
          <SectionHeader icon={CheckCircle2} eyebrow="Checklist" title="Before every interview"
            desc="Six habits that consistently put candidates ahead." />
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tips.map((t, i) => (
              <li key={t.title} className="flex gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">{i + 1}</span>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{t.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{t.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* ── RELATED ── */}
      <section className="border-t border-gray-100 bg-gray-50 py-12 dark:border-gray-800 dark:bg-gray-800/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">More for your job search</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Free, and no account needed.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {related.map(({ href, icon: Icon, title, desc }) => (
              <Link key={href} href={href}
                className="group flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition-all hover:border-blue-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-500">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"><Icon className="h-5 w-5" /></span>
                <span>
                  <span className="flex items-center gap-1 text-sm font-semibold text-gray-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {title} <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">{desc}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
