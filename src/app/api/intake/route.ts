import { NextResponse } from "next/server";
import { INTAKE_SYSTEM_PROMPT, MAX_INPUT_CHARS, parseLlmJson } from "@/lib/intake";
import { checkRate, recordSpend, spendAllowed } from "@/lib/guard";
import { getModel } from "@/lib/pricing";

const MODEL = process.env.LLM_MODEL ?? "claude-haiku-5-5";
const TIMEOUT_MS = 12000;
const WORST_CASE_USD = 0.01;

interface AnthropicResponse {
  content?: { type: string; text?: string }[];
  usage?: { input_tokens?: number; output_tokens?: number };
}

const fallback = (message: string, status = 200) =>
  NextResponse.json({ ok: false, fallback: true, message }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRate(ip)) return fallback("Too many requests. Please use the manual form or try again in a few minutes.", 429);

  const body = (await req.json().catch(() => ({}))) as { text?: unknown };
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) return fallback("Please describe your workload, or use the manual form.", 400);
  if (text.length > MAX_INPUT_CHARS) {
    return fallback(`That description is too long (max ${MAX_INPUT_CHARS} characters). Please shorten it or use the manual form.`, 400);
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fallback("AI intake is turned off. Please fill in the manual form below.");
  if (!spendAllowed()) return fallback("AI intake has reached today's usage limit. Please use the manual form below.");

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 900,
        system: INTAKE_SYSTEM_PROMPT,
        messages: [{ role: "user", content: `<workload_description>\n${text}\n</workload_description>` }],
      }),
    });
    if (!res.ok) throw new Error(`upstream status ${res.status}`);
    const data = (await res.json()) as AnthropicResponse;

    // Costs use Haiku 5.5 prices from pricing.ts (the default model).
    const haiku = getModel("anthropic-haiku-5-5");
    const u = data.usage;
    const cost =
      haiku && u && typeof u.input_tokens === "number" && typeof u.output_tokens === "number"
        ? (u.input_tokens * haiku.input + u.output_tokens * haiku.output) / 1e6
        : WORST_CASE_USD;
    recordSpend(cost);

    const out = (data.content ?? []).map((b) => (b.type === "text" ? (b.text ?? "") : "")).join("");
    const parsed = parseLlmJson(out);
    if (!parsed.ok) return fallback("The AI returned something we could not use. Please fill in the manual form below.");
    return NextResponse.json({ ok: true, lines: parsed.lines });
  } catch {
    return fallback("AI intake is unavailable right now. Please fill in the manual form below.");
  } finally {
    clearTimeout(timer);
  }
}