"use client";

import { useState } from "react";
import type { Line } from "@/lib/schema";
import LeadBox from "./LeadBox";

export default function ShareBox({ lines }: { lines: Line[] }) {
  const [url, setUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data = (await res.json()) as { ok?: boolean; id?: string; message?: string };
      if (data.ok && data.id) {
        setUrl(`${window.location.origin}/r/${data.id}`);
      } else {
        setMsg(data.message ?? "Could not create a link.");
      }
    } catch {
      setMsg("Could not create a link. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setMsg("Link copied.");
    } catch {
      setMsg("Copy failed. Select the link and copy it yourself.");
    }
  }

  return (
    <>
      <section aria-labelledby="share-heading" style={{ margin: "1.5rem 0", padding: "1rem", border: "1px solid #ccc" }}>
        <h3 id="share-heading" style={{ marginTop: 0 }}>Share this report</h3>
        <p>Anyone with the link sees your models, volumes and savings. No email or company name is included.</p>
        {!url ? (
          <button type="button" onClick={create} disabled={busy}>{busy ? "Creating..." : "Create shareable link"}</button>
        ) : (
          <p>
            <a href={url}>{url}</a>{" "}
            <button type="button" onClick={copy}>Copy link</button>
          </p>
        )}
        <p role="status">{msg}</p>
      </section>
      <LeadBox lines={lines} />
    </>
  );
}