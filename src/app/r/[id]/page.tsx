import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getReport } from "@/lib/db";
import Results from "@/app/Results";

export const dynamic = "force-dynamic";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const r = await getReport(params.id);
  if (!r) return { title: "Report not found | TokenTrim" };
  const title = `This team could save ${usd.format(r.summary.annual)} a year on LLM costs`;
  const description = `From ${usd.format(r.summary.current)}/month to ${usd.format(r.summary.optimised)}/month. Get your own free estimate with TokenTrim.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedReport({ params }: { params: { id: string } }) {
  const r = await getReport(params.id);
  if (!r) notFound();
  return (
    <main style={{ maxWidth: 860, margin: "2rem auto", padding: "0 1rem", lineHeight: 1.5 }}>
      <h1>TokenTrim</h1>
      <p>A shared LLM cost report. Contact details are never shown on shared pages.</p>
      <Results lines={r.lines} shared />
      <p style={{ marginTop: "2rem" }}>
        <Link href="/">Calculate your own savings, free</Link>
      </p>
    </main>
  );
}
