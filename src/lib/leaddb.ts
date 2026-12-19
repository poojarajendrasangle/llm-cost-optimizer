/** Stores a lead in Supabase. Only the server can write here (see the Supabase grants). */
export async function saveLead(l: {
  reportId: string;
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
  callRequested?: boolean;
  priceAlert?: boolean;
}): Promise<boolean> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("[leaddb] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing.");
    return false;
  }
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/leads`, {
      method: "POST",
      headers: { apikey: key, "content-type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        report_id: l.reportId,
        email: l.email,
        company: l.company ?? null,
        role: l.role ?? null,
        spend_band: l.spendBand ?? null,
        call_requested: l.callRequested ?? false,
        price_alert: l.priceAlert ?? false,
      }),
      cache: "no-store",
    });
    if (!res.ok) console.error(`[leaddb] saveLead failed: HTTP ${res.status}`, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (e) {
    console.error("[leaddb] could not reach Supabase:", e instanceof Error ? e.message : e);
    return false;
  }
}
