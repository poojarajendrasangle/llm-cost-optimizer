import { LineSchema, type Line } from "./schema";
import { isValidReportId } from "./report";

export interface ReportSummary {
  current: number;
  optimised: number;
  annual: number;
}
export interface StoredReport {
  id: string;
  lines: Line[];
  summary: ReportSummary;
}

function cfg() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url: url.replace(/\/$/, ""), key } : null;
}
const headers = (key: string) => ({
  apikey: key,
  Authorization: `Bearer ${key}`,
  "content-type": "application/json",
});

/** Stores a report. Holds workload lines and savings only. No email or company is ever stored here. */
export async function saveReport(r: StoredReport): Promise<boolean> {
  const c = cfg();
  if (!c) return false;
  try {
    const res = await fetch(`${c.url}/rest/v1/reports`, {
      method: "POST",
      headers: { ...headers(c.key), Prefer: "return=minimal" },
      body: JSON.stringify(r),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function getReport(id: string): Promise<StoredReport | null> {
  const c = cfg();
  if (!c || !isValidReportId(id)) return null;
  try {
    const res = await fetch(
      `${c.url}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=id,lines,summary&limit=1`,
      { headers: headers(c.key), cache: "no-store" },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as StoredReport[];
    const row = rows[0];
    if (!row) return null;
    const lines = LineSchema.array().min(1).max(10).safeParse(row.lines);
    return lines.success ? { id: row.id, lines: lines.data, summary: row.summary } : null;
  } catch {
    return null;
  }
}