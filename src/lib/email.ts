/** Sends the report link through Resend. Returns false (never throws) if sending is not possible. */
export async function sendReportEmail(to: string, reportId: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const link = `${base}/r/${encodeURIComponent(reportId)}`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: "TokenTrim <onboarding@resend.dev>",
        to: [to],
        subject: "Your LLM cost report",
        html: `<p>Here is your TokenTrim report:</p><p><a href="${link}">${link}</a></p><p>It shows your models, volumes and estimated savings.</p>`,
      }),
    });
    if (!res.ok) console.error(`[email] Resend failed: HTTP ${res.status}`, (await res.text()).slice(0, 200));
    return res.ok;
  } catch (e) {
    console.error("[email] could not reach Resend:", e instanceof Error ? e.message : e);
    return false;
  }
}