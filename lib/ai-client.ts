"use client";

import type { AiToolId } from "./ai-tools";

export type AiResult<T> =
  | { ok: true; data: T }
  /** fallback: show the built-in template output instead. */
  | { ok: false; fallback: boolean; error: string };

/** Calls the AI route. Never throws. */
export async function generateWithAI<T>(tool: AiToolId, input: Record<string, unknown>): Promise<AiResult<T>> {
  try {
    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tool, input }),
    });
    const body = (await res.json().catch(() => ({}))) as { result?: T; error?: string; fallback?: boolean };
    if (res.ok && body.result) return { ok: true, data: body.result };
    return {
      ok: false,
      fallback: body.fallback ?? res.status >= 500,
      error: body.error ?? "Something went wrong. Please try again.",
    };
  } catch {
    return { ok: false, fallback: true, error: "You seem to be offline." };
  }
}
