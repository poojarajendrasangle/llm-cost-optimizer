import { NextResponse } from "next/server";
import { WorkloadSchema } from "@/lib/schema";
import { analyse } from "@/lib/engine";
import { checkRateKey } from "@/lib/guard";
import { saveReport } from "@/lib/db";
import { newReportId } from "@/lib/report";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateKey(`report:${ip}`, 10, 10 * 60 * 1000)) {
    return NextResponse.json({ ok: false, message: "Too many links created. Please try again in a few minutes." }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as { lines?: unknown };
  const parsed = WorkloadSchema.safeParse({ lines: body.lines });
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "That workload could not be read." }, { status: 400 });
  }

  // The server recomputes the numbers. It never trusts totals sent by the browser.
  let summary;
  try {
    const a = analyse(parsed.data.lines);
    summary = { current: a.current, optimised: a.optimised, annual: a.annualSavings };
  } catch {
    return NextResponse.json({ ok: false, message: "That workload used a model we do not know." }, { status: 400 });
  }

  const id = newReportId();
  const saved = await saveReport({ id, lines: parsed.data.lines, summary });
  if (!saved) {
    return NextResponse.json({ ok: false, message: "Sharing is unavailable right now. Your results above are still correct." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, id });
}