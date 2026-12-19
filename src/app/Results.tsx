"use client";

import { analyse, topOptions, verdict } from "@/lib/engine";
import { getModel } from "@/lib/pricing";
import type { Line } from "@/lib/schema";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const QUALITY_LABEL = { frontier: "must stay frontier", good_enough: "good enough", cheapest: "cheapest that works" } as const;
const TIER_LABEL = { 1: "Frontier", 2: "Mid", 3: "Small" } as const;

export default function Results({ lines, shared = false }: { lines: Line[]; shared?: boolean }) {
  const r = analyse(lines);
  const sum = (k: "downgrade" | "routing" | "caching" | "batch" | "committed") =>
    r.results.reduce((a, x) => a + x.levers[k], 0);
  const bars: [string, number][] = [
    ["Model downgrade", sum("downgrade")],
    ["Routing to a small model", sum("routing")],
    ["Prompt caching", sum("caching")],
    ["Batch pricing", sum("batch")],
    ["Committed capacity (20%)", sum("committed")],
  ];
  const max = Math.max(...bars.map((b) => b[1]), 1);
  const v = verdict(r.monthlySavings);
  const big = { fontSize: "2rem", fontWeight: 700, margin: 0 } as const;
  const btn = { display: "inline-block", padding: "0.6rem 1rem", background: "#1d4ed8", color: "#ffffff", textDecoration: "none", fontWeight: 600 } as const;

  return (
    <section aria-live="polite" style={{ marginTop: "2rem" }}>
      <h2>{shared ? "Shared results" : "Your results"}</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
        <div><p style={big}>{usd.format(r.current)}</p><p>spent per month today</p></div>
        <div><p style={big}>{usd.format(r.optimised)}</p><p>per month, optimised</p></div>
        <div><p style={big}>{usd.format(r.annualSavings)}</p><p>saved per year</p></div>
      </div>

      {v === "contact-meterline" && (
        <div style={{ padding: "1rem", border: "2px solid currentColor" }}>
          <p style={{ marginTop: 0 }}>
            <strong>That is a lot of savings on the table.</strong> Meterline sells committed capacity at a discount and routes each request to the cheapest model that can handle it.
          </p>
          {shared ? (
            <a href="/" style={btn}>Calculate your own savings</a>
          ) : (
            <a href="#save-report" style={btn}>Talk to Meterline about these savings</a>
          )}
          {!shared && <p><small>The button takes you to the save form. Tick the call box there.</small></p>}
        </div>
      )}
      {v === "already-efficient" && (
        <p style={{ padding: "1rem", border: "1px solid currentColor" }}>
          Your setup is already efficient, with under $50 a month to save. We would rather say so than invent savings.
          {!shared && <> Save your report below and tick &ldquo;Tell me when prices drop for my stack&rdquo;.</>}
        </p>
      )}

      <h3>Where the savings come from</h3>
      <svg
        viewBox="0 0 640 220"
        role="img"
        aria-label={"Savings per month by lever: " + bars.map((b) => `${b[0]} ${usd.format(b[1])}`).join(", ")}
        style={{ width: "100%", maxWidth: 640 }}
      >
        {bars.map(([label, value], i) => (
          <g key={label} transform={`translate(0 ${i * 42 + 10})`}>
            <text x="0" y="20" fill="currentColor" fontSize="14">{label}</text>
            <rect x="230" y="4" width={Math.max(2, (value / max) * 280)} height="22" fill="#1d4ed8" />
            <text x={230 + Math.max(2, (value / max) * 280) + 6} y="20" fill="currentColor" fontSize="14">{usd.format(value)}</text>
          </g>
        ))}
      </svg>
      <p><small>Levers are applied in this order: downgrade, routing, caching, batch, then committed capacity. Each is measured after the one before it, so nothing is counted twice.</small></p>

      <h3>Line by line</h3>
      {r.results.map((res, i) => {
        const cur = getModel(lines[i].modelId);
        const rec = getModel(res.recommendedModelId);
        const same = rec?.id === cur?.id;
        const opts = topOptions(lines[i]);
        return (
          <article key={i} style={{ marginBottom: "1.5rem", padding: "1rem", border: "1px solid #ccc" }}>
            <h4 style={{ marginTop: 0 }}>Line {i + 1}: {cur?.name} costs {usd.format(res.current)} a month</h4>
            <p>
              <strong>{same ? "Keep your current model" : `Move to ${rec?.name}`}.</strong>{" "}
              {same
                ? "It is already the cheapest sourced option that meets your quality need, so the savings here come from caching, batch and committed capacity."
                : `It meets your "${QUALITY_LABEL[lines[i].quality]}" need for this task and costs less.`}{" "}
              Saves {usd.format(res.current - res.optimised)} a month.
            </p>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <caption style={{ textAlign: "left" }}>Top options, priced with caching and batch applied</caption>
                <thead>
                  <tr><th align="left">Model</th><th align="left">Tier</th><th align="right">Per month</th><th align="left">Trade-off</th></tr>
                </thead>
                <tbody>
                  {opts.map((o) => (
                    <tr key={o.modelId}>
                      <td>{o.name} <small>({o.provider}){o.isCurrent ? " current" : ""}</small></td>
                      <td>{TIER_LABEL[o.tier]}</td>
                      <td align="right">{usd.format(o.monthly)}</td>
                      <td>{o.tradeoff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        );
      })}
      <p><small>Assumes Meterline committed capacity takes a flat 20% off list price, and a routing split that depends on the task type. Prices are list prices from each provider&rsquo;s pricing page.</small></p>
    </section>
  );
}
