"use client";

import { useState, useEffect, useCallback } from "react";
import { CheckCircle, Trash2, Send, Clock, Mail, Loader2 } from "lucide-react";
import { Badge, Empty, PageHeader } from "@/components/admin/ui";
import { fmtDate } from "@/lib/admin-format";

type Question = {
  id: number;
  name: string;
  email: string | null;
  question: string;
  answer: string | null;
  is_answered: boolean;
  created_at: string;
  answered_at: string | null;
};

export default function AdminQAPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "unanswered" | "answered">("all");

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/qa/list");
      const data = await res.json();
      setQuestions(data.questions ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchQuestions(); }, [fetchQuestions]);

  async function handleAnswer(id: number) {
    const answer = answers[id]?.trim();
    if (!answer) return;
    setSaving(id);
    try {
      await fetch(`/api/admin/qa/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer }),
      });
      await fetchQuestions();
      setAnswers((prev) => { const next = { ...prev }; delete next[id]; return next; });
    } finally {
      setSaving(null);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this question?")) return;
    await fetch(`/api/admin/qa/${id}`, { method: "DELETE" });
    await fetchQuestions();
  }

  const filtered = questions.filter((q) => {
    if (filter === "unanswered") return !q.is_answered;
    if (filter === "answered") return q.is_answered;
    return true;
  });

  const unansweredCount = questions.filter((q) => !q.is_answered).length;

  const tabs = [
    { key: "all" as const, label: "All", count: questions.length },
    { key: "unanswered" as const, label: "Pending", count: unansweredCount },
    { key: "answered" as const, label: "Answered", count: questions.length - unansweredCount },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Q&A" description={`${questions.length} total · ${unansweredCount} waiting for a reply`}>
        <div role="tablist" aria-label="Filter questions" className="inline-flex rounded-lg bg-gray-100 p-0.5">
          {tabs.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(t.key)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${active ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"}`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${t.key === "unanswered" && t.count > 0 ? "bg-amber-100 text-amber-700" : "bg-gray-200/70 text-gray-600"}`}>{t.count}</span>
              </button>
            );
          })}
        </div>
      </PageHeader>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white">
          <Empty text={filter === "unanswered" ? "No pending questions" : "No questions here yet"} hint={filter === "unanswered" ? "Inbox zero. Nice work." : undefined} />
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((q) => (
            <article key={q.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900">{q.name || "Anonymous"}</span>
                    {q.email && (
                      <a href={`mailto:${q.email}`} className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-blue-700">
                        <Mail className="h-3 w-3" /> {q.email}
                      </a>
                    )}
                    {q.is_answered ? (
                      <Badge tone="success"><CheckCircle className="h-3 w-3" /> Answered</Badge>
                    ) : (
                      <Badge tone="warning"><Clock className="h-3 w-3" /> Pending</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Asked {fmtDate(q.created_at, true)}{q.answered_at ? ` · answered ${fmtDate(q.answered_at, true)}` : ""}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(q.id)}
                  aria-label="Delete question"
                  title="Delete question"
                  className="shrink-0 rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <p className="mb-3 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-800">{q.question}</p>

              {q.is_answered && q.answer && (
                <div className="mb-3 rounded-lg border border-emerald-100 bg-emerald-50/60 px-4 py-3">
                  <p className="mb-1 text-xs font-semibold text-emerald-700">Your answer</p>
                  <p className="whitespace-pre-line text-sm text-gray-700">{q.answer}</p>
                </div>
              )}

              <div className="mt-2 flex gap-2">
                <textarea
                  rows={2}
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder={q.is_answered ? "Update your answer…" : "Write your answer…"}
                  aria-label={q.is_answered ? "Update answer" : "Answer"}
                  className="flex-1 resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  onClick={() => handleAnswer(q.id)}
                  disabled={saving === q.id || !answers[q.id]?.trim()}
                  className="flex items-center gap-1.5 self-end rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving === q.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                  {saving === q.id ? "Saving…" : q.is_answered ? "Update" : "Answer"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
