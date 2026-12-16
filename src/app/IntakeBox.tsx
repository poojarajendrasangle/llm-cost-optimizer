"use client";

import { useState } from "react";
import type { Line } from "@/lib/schema";

const MAX = 1500;

export default function IntakeBox({ onFilled }: { onFilled: (lines: Line[]) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as { ok?: boolean; lines?: Line[]; message?: string };
      if (data.ok && data.lines) {
        onFilled(data.lines);
        setMsg("Filled in below. Please review every value. Fields marked as inferred are estimates.");
      } else {
        setMsg(data.message ?? "We could not read that. Please use the manual form below.");
      }
    } catch {
      setMsg("AI intake is unavailable right now. Please fill in the manual form below.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="intake-heading" style={{ margin: "1.5rem 0", padding: "1rem", border: "1px solid #ccc" }}>
      <h2 id="intake-heading" style={{ marginTop: 0 }}>Describe your workload in plain English</h2>
      <label htmlFor="intake-text">
        Tell us what you run. We will fill in the form for you to review.
        <textarea
          id="intake-text"
          rows={4}
          maxLength={MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
          style={{ display: "block", width: "100%", marginTop: "0.5rem" }}
        />
      </label>
      <p><small>{text.length}/{MAX} characters</small></p>
      <button type="button" onClick={run} disabled={busy || !text.trim()}>
        {busy ? "Reading..." : "Fill the form for me"}
      </button>
      <p role="status">{msg}</p>
    </section>
  );
}