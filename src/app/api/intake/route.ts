import { NextResponse } from "next/server";
import { WorkloadSchema } from "@/lib/schema";
const MAX_CHARS = 1500;
// TODO: per-IP rate limit (e.g. Upstash) + persisted daily spend counter vs LLM_DAILY_CAP_USD.
export async function POST(req: Request) {
  const { text } = (await req.json().catch(() => ({}))) as { text?: string };
  if (!text || text.length > MAX_CHARS) return NextResponse.json({ ok: false, fallback: true, message: "Input missing or too long. Please use the manual form." }, { status: 400 });
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 10000);
    // TODO: call LLM with prompt from PROMPTS.md, request JSON only, then:
    const raw: unknown = null; clearTimeout(t);
    const parsed = WorkloadSchema.safeParse(raw);
    if (!parsed.success) throw new Error("schema");
    return NextResponse.json({ ok: true, workload: parsed.data });
  } catch {
    return NextResponse.json({ ok: false, fallback: true, message: "AI intake unavailable. Please fill in the manual form." });
  }
}
