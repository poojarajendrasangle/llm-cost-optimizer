import { ImageResponse } from "next/og";
import { getReport } from "@/lib/db";

export const alt = "LLM cost savings report from TokenTrim";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default async function Image({ params }: { params: { id: string } }) {
  const r = await getReport(params.id);
  const annual = r ? usd.format(r.summary.annual) : "";
  const detail = r
    ? `${usd.format(r.summary.current)}/month today to ${usd.format(r.summary.optimised)}/month optimised`
    : "Find out how much you could save on your LLM bill";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f172a",
          color: "#ffffff",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>TokenTrim</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 34, color: "#94a3b8" }}>Potential savings on LLM costs</div>
          <div style={{ display: "flex", fontSize: 150, fontWeight: 700 }}>{annual || "Free estimate"}</div>
          <div style={{ display: "flex", fontSize: 34, color: "#94a3b8" }}>{annual ? "per year" : "in under a minute"}</div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#94a3b8" }}>{detail}</div>
      </div>
    ),
    { ...size },
  );
}