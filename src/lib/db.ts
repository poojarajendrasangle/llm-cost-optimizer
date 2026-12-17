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
  if (!url || !key) {
    console.error("[db] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing. Check .env.local and restart the server.");
    return null;
  }
  return { url: url.replace(/\/$/, ""), key };
}

const headers = (key: string) => ({
  apikey: key,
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
    if (!res.ok) {
      console.error(`[db] saveReport failed: HTTP ${res.status}`, (await res.text()).slice(0, 300));
    }
    return res.ok;
  } catch (e) {
    console.error("[db] saveReport could not reach Supabase:", e instanceof Error ? e.message : e);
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
    if (!res.ok) {
      console.error(`[db] getReport failed: HTTP ${res.status}`);
      return null;
    }
    const rows = (await res.json()) as StoredReport[];
    const row = rows[0];
    if (!row) return null;
    const lines = LineSchema.array().min(1).max(10).safeParse(row.lines);
    return lines.success ? { id: row.id, lines: lines.data, summary: row.summary } : null;
  } catch (e) {
    console.error("[db] getReport could not reach Supabase:", e instanceof Error ? e.message : e);
    return null;
  }
}