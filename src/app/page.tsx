"use client";

import { useEffect, useState } from "react";
import { MODELS, getModel } from "@/lib/pricing";
import { analyse, verdict } from "@/lib/engine";
import { LineSchema, TASKS, QUALITY, type Line } from "@/lib/schema";
import IntakeBox from "./IntakeBox";

const STORAGE_KEY = "tokentrim:lines:v1";
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const newLine = (): Line => ({
  modelId: "openai-gpt-6-3-astra",
  requestsPerMonth: 40000,
  inputTokens: 3000,
  outputTokens: 400,
  task: "chat",
  quality: "good_enough",
  cachedShare: 0.7,
  batchShare: 0,
  inferred: [],
});

const TASK_LABEL: Record<(typeof TASKS)[number], string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};
const QUALITY_LABEL: Record<(typeof QUALITY)[number], string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const num = (v: string) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : 0);

export default function Home() {
  const [lines, setLines] = useState<Line[]>([newLine()]);
  const [ready, setReady] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // Load saved form state once, after the first render (avoids a server/client mismatch).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = LineSchema.array().min(1).max(10).safeParse(JSON.parse(raw));
        if (parsed.success) setLines(parsed.data);
      }
    } catch {
      /* storage unavailable or corrupt: keep defaults */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, ready]);

    const update = (i: number, patch: Partial<Line>) =>
    setLines((prev) =>
      prev.map((l, idx) =>
        idx === i ? { ...l, ...patch, inferred: l.inferred.filter((f) => !(f in patch)) } : l,
      ),
    );
  const result = showResults ? analyse(lines) : null;
  const providers = Array.from(new Set(MODELS.map((m) => m.provider)));

  return (
    <main style={{ maxWidth: 860, margin: "2rem auto", padding: "0 1rem", lineHeight: 1.5 }}>
      <h1>TokenTrim</h1>
<p>See how much you could save on your LLM bill. Enter your workload, then press calculate.</p>
      <IntakeBox onFilled={(filled) => { setLines(filled); setShowResults(false); }} />     
 {lines.map((l, i) => (
        <fieldset key={i} style={{ marginBottom: "1rem", padding: "1rem" }}>
         <legend>Workload line {i + 1}{l.inferred.length > 0 && <small> (AI inferred, please check: {l.inferred.join(", ")})</small>}</legend> 
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
            <label htmlFor={`model-${i}`}>
              Current model
              <select id={`model-${i}`} value={l.modelId} onChange={(e) => update(i, { modelId: e.target.value })}>
                {providers.map((p) => (
                  <optgroup key={p} label={p}>
                    {MODELS.filter((m) => m.provider === p).map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label htmlFor={`req-${i}`}>
              Requests per month
              <input id={`req-${i}`} type="number" min={0} value={l.requestsPerMonth} onChange={(e) => update(i, { requestsPerMonth: num(e.target.value) })} />
            </label>
            <label htmlFor={`in-${i}`}>
              Avg input tokens
              <input id={`in-${i}`} type="number" min={0} value={l.inputTokens} onChange={(e) => update(i, { inputTokens: num(e.target.value) })} />
            </label>
            <label htmlFor={`out-${i}`}>
              Avg output tokens
              <input id={`out-${i}`} type="number" min={0} value={l.outputTokens} onChange={(e) => update(i, { outputTokens: num(e.target.value) })} />
            </label>
            <label htmlFor={`task-${i}`}>
              Task type
              <select id={`task-${i}`} value={l.task} onChange={(e) => update(i, { task: e.target.value as Line["task"] })}>
                {TASKS.map((t) => <option key={t} value={t}>{TASK_LABEL[t]}</option>)}
              </select>
            </label>
            <label htmlFor={`q-${i}`}>
              Quality requirement
              <select id={`q-${i}`} value={l.quality} onChange={(e) => update(i, { quality: e.target.value as Line["quality"] })}>
                {QUALITY.map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
              </select>
            </label>
            <label htmlFor={`cache-${i}`}>
              Repeated prefix (% of input)
              <input id={`cache-${i}`} type="number" min={0} max={100} value={Math.round(l.cachedShare * 100)} onChange={(e) => update(i, { cachedShare: Math.min(100, num(e.target.value)) / 100 })} />
            </label>
            <label htmlFor={`batch-${i}`}>
              Can wait 24h (% of requests)
              <input id={`batch-${i}`} type="number" min={0} max={100} value={Math.round(l.batchShare * 100)} onChange={(e) => update(i, { batchShare: Math.min(100, num(e.target.value)) / 100 })} />
            </label>
          </div>
          {lines.length > 1 && (
            <button type="button" onClick={() => setLines((p) => p.filter((_, idx) => idx !== i))} style={{ marginTop: "0.75rem" }}>
              Remove this line
            </button>
          )}
        </fieldset>
      ))}

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        {lines.length < 10 && (
          <button type="button" onClick={() => setLines((p) => [...p, newLine()])}>Add another line</button>
        )}
        <button type="button" onClick={() => setShowResults(true)}>Calculate my savings</button>
      </div>

      {result && (
        <section aria-live="polite" style={{ marginTop: "2rem" }}>
          <h2>Your results</h2>
          <p style={{ fontSize: "1.1rem" }}>
            Spend today: <strong>{usd.format(result.current)}/month</strong> · Optimised: <strong>{usd.format(result.optimised)}/month</strong> ·
            Annual savings: <strong>{usd.format(result.annualSavings)}</strong>
          </p>

          {verdict(result.monthlySavings) === "contact-meterline" && (
            <p><strong>That is a lot of savings on the table.</strong> Meterline can help you capture more of it with committed capacity.</p>
          )}
          {verdict(result.monthlySavings) === "already-efficient" && (
            <p>Your setup is already efficient, with under $50/month to save. We would rather say so than invent savings.</p>
          )}

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr><th align="left">Line</th><th align="left">Today</th><th align="left">Recommended</th><th align="right">Saves / month</th></tr>
            </thead>
            <tbody>
              {result.results.map((r, i) => {
                const rec = getModel(r.recommendedModelId);
                const cur = getModel(lines[i].modelId);
                const same = rec?.id === cur?.id;
                return (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{cur?.name} ({usd.format(r.current)})</td>
                    <td>{same ? "Keep current model" : rec?.name}{" "}
                      <small>
                        {same ? "(already the cheapest sourced option that meets your quality need)" : `(downgrade ${usd.format(r.levers.downgrade)}, routing ${usd.format(r.levers.routing)}, caching ${usd.format(r.levers.caching)}, batch ${usd.format(r.levers.batch)}, committed ${usd.format(r.levers.committed)})`}
                      </small>
                    </td>
                    <td align="right">{usd.format(r.current - r.optimised)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p><small>Assumes Meterline committed capacity takes a flat 20% off list price, and a routing split per task type. Prices are list prices from each provider&rsquo;s pricing page.</small></p>
        </section>
      )}
    </main>
  );
}