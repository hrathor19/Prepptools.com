"use client";

import { useRef, useState } from "react";
import { Info, Sparkles } from "lucide-react";
import { generateWithAI } from "@/lib/ai-client";
import type { AiToolId } from "@/lib/ai-tools";

export type AISource = "ai" | "template" | null;

/**
 * Runs an AI generation with an honest fallback: if AI is unavailable,
 * busy or rate-limited, the tool's built-in templates are used instead and
 * the UI says so.
 */
export function useAIGenerate<T>(tool: AiToolId) {
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<AISource>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const seq = useRef(0);

  async function run(input: Record<string, unknown>, fallback: () => T, apply: (value: T) => void) {
    const id = ++seq.current;
    setLoading(true);
    setError("");
    setNote("");
    const res = await generateWithAI<T>(tool, input);
    if (id !== seq.current) return; // a newer request superseded this one
    setLoading(false);
    if (res.ok) {
      setSource("ai");
      apply(res.data);
    } else if (res.fallback) {
      setSource("template");
      setNote(res.error);
      apply(fallback());
    } else {
      setSource(null);
      setError(res.error);
    }
  }

  function reset() {
    seq.current++;
    setLoading(false);
    setSource(null);
    setNote("");
    setError("");
  }

  return { loading, source, note, error, run, reset };
}

export function AISourceNote({ source, note }: { source: AISource; note?: string }) {
  if (source === "ai") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
        <Sparkles className="w-3.5 h-3.5 text-fuchsia-500" aria-hidden="true" />
        Written by AI — review before publishing.
      </p>
    );
  }
  if (source === "template") {
    return (
      <p className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400">
        <Info className="w-3.5 h-3.5 mt-px shrink-0" aria-hidden="true" />
        <span>{note ? `${note} ` : ""}AI isn&apos;t available right now, so these are quick templates instead.</span>
      </p>
    );
  }
  return null;
}
