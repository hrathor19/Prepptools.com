import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { AI_TOOLS, isAiToolId } from "@/lib/ai-tools";
import { rateLimitByIp } from "@/lib/rate-limit";

// Fast, low-cost model for short marketing copy.
const MODEL = "claude-haiku-5-5";

// Process-wide daily cap (resets at midnight IST). Best-effort: each server
// instance keeps its own count, like lib/rate-limit.ts.
let day = "";
let used = 0;
function takeDailySlot(): boolean {
  const limit = Number(process.env.AI_DAILY_LIMIT) || 1000;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  if (today !== day) { day = today; used = 0; }
  if (used >= limit) return false;
  used++;
  return true;
}

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic({ timeout: 20_000, maxRetries: 1 }));

const busy = (status = 503) =>
  NextResponse.json({ error: "AI is busy right now.", fallback: true }, { status });

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { tool?: unknown; input?: unknown } | null;
  if (!body || !isAiToolId(body.tool) || typeof body.input !== "object" || body.input === null) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const spec = AI_TOOLS[body.tool];
  const parsed = spec.parse(body.input as Record<string, unknown>);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  if (!rateLimitByIp(request, "ai-generate", 15, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "You've generated a lot in a short time. Please wait a few minutes and try again.", fallback: true },
      { status: 429 },
    );
  }
  if (!process.env.ANTHROPIC_API_KEY) return busy();
  if (!takeDailySlot()) {
    return NextResponse.json({ error: "Today's free AI limit has been reached. Please try again tomorrow.", fallback: true }, { status: 429 });
  }

  try {
    const response = await getClient().messages.create({
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: "low", format: { type: "json_schema", schema: spec.schema } },
      system: spec.system,
      messages: [{ role: "user", content: spec.user(parsed.value) }],
    });

    if (response.stop_reason === "refusal") {
      return NextResponse.json({ error: "We couldn't write that one. Try rephrasing your details." }, { status: 422 });
    }
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      return busy(502);
    }
    const result = spec.check(json as Record<string, unknown>, parsed.value);
    if (!result) return busy(502);
    return NextResponse.json({ result });
  } catch (err) {
    // Never expose provider error details to the browser.
    if (err instanceof Anthropic.RateLimitError) console.warn("AI generate: provider rate limited");
    else if (err instanceof Anthropic.APIError) console.error(`AI generate: provider error ${err.status}`);
    else console.error("AI generate failed:", err instanceof Error ? err.message : err);
    return busy();
  }
}
