import { NextResponse } from "next/server";
import { LeadSchema } from "@/lib/lead";
import { checkRateKey } from "@/lib/guard";
import { saveLead } from "@/lib/leaddb";
import { isValidReportId } from "@/lib/report";
import { sendReportEmail } from "@/lib/email";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateKey(`lead:${ip}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, message: "Too many requests. Please try again later." }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as unknown;
  const parsed = LeadSchema.safeParse(body);
  if (!parsed.success || !isValidReportId(parsed.data.reportId)) {
    return NextResponse.json({ ok: false, message: "Please enter a valid email address." }, { status: 400 });
  }

  const saved = await saveLead(parsed.data);
  if (!saved) {
    return NextResponse.json({ ok: false, message: "We could not save that right now. Please try again." }, { status: 503 });
  }
  const emailed = await sendReportEmail(parsed.data.email, parsed.data.reportId);
  return NextResponse.json({ ok: true, emailed });
}