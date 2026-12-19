"use client";

import { useState } from "react";
import type { Line } from "@/lib/schema";

const BANDS = [
  { v: "", label: "Monthly LLM spend (optional)" },
  { v: "under_1k", label: "Under $1,000" },
  { v: "1k_5k", label: "$1,000 to $5,000" },
  { v: "5k_25k", label: "$5,000 to $25,000" },
  { v: "over_25k", label: "Over $25,000" },
];

export default function LeadBox({ lines }: { lines: Line[] }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [band, setBand] = useState("");
  const [call, setCall] = useState(false);
  const [alert, setAlert] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setMsg(null);
    try {
      const rep = await fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const r = (await rep.json()) as { ok?: boolean; id?: string; message?: string };
      if (!r.ok || !r.id) {
        setMsg(r.message ?? "Could not save the report. Please try again.");
        return;
      }
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reportId: r.id,
          email,
          company: company || undefined,
          role: role || undefined,
          spendBand: band || undefined,
          callRequested: call,
          priceAlert: alert,
        }),
      });
      const d = (await res.json()) as { ok?: boolean; emailed?: boolean; message?: string };
      if (!d.ok) {
        setMsg(d.message ?? "Something went wrong. Please try again.");
        return;
      }
      setLink(`${window.location.origin}/r/${r.id}`);
      setMsg(d.emailed ? "Saved. We have emailed you the link." : "Saved. We could not send the email right now, so here is your link:");
    } catch {
      setMsg("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="save-report" aria-labelledby="lead-heading" style={{ margin: "1.5rem 0", padding: "1rem", border: "1px solid #ccc" }}>
      <h3 id="lead-heading" style={{ marginTop: 0 }}>Save this report</h3>
      <p>Enter your email and we will send you the link. Your email, company, role and spend band are stored with it and never shown on shared pages.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
        <label htmlFor="lead-email">
          Email (required)
          <input id="lead-email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label htmlFor="lead-company">
          Company (optional)
          <input id="lead-company" maxLength={100} value={company} onChange={(e) => setCompany(e.target.value)} />
        </label>
        <label htmlFor="lead-role">
          Role (optional)
          <input id="lead-role" maxLength={100} value={role} onChange={(e) => setRole(e.target.value)} />
        </label>
        <label htmlFor="lead-band">
          Spend band
          <select id="lead-band" value={band} onChange={(e) => setBand(e.target.value)}>
            {BANDS.map((b) => <option key={b.v} value={b.v}>{b.label}</option>)}
          </select>
        </label>
      </div>
      <p>
        <label htmlFor="lead-call">
          <input id="lead-call" type="checkbox" checked={call} onChange={(e) => setCall(e.target.checked)} /> I would like a call with Meterline about capturing these savings
        </label>
        <br />
        <label htmlFor="lead-alert">
          <input id="lead-alert" type="checkbox" checked={alert} onChange={(e) => setAlert(e.target.checked)} /> Tell me when prices drop for my stack
        </label>
      </p>
      <p>
        <button type="button" onClick={submit} disabled={busy || !email.trim()}>{busy ? "Saving..." : "Email me this report"}</button>
      </p>
      <p role="status">{msg}</p>
      {link && <p><a href={link}>{link}</a></p>}
    </section>
  );
}
