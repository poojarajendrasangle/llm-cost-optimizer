import { describe, it, expect } from "vitest";
import { parseLlmJson } from "@/lib/intake";

const good = {
  lines: [
    {
      modelId: "openai-gpt-6-3-astra",
      requestsPerMonth: 40000,
      inputTokens: 3000,
      outputTokens: 400,
      task: "chat",
      quality: "good_enough",
      cachedShare: 0.7,
      batchShare: 0,
      inferred: ["inputTokens", "outputTokens"],
    },
  ],
};
const fence = "\u0060\u0060\u0060";

describe("intake output validation", () => {
  it("accepts valid JSON wrapped in a code fence", () => {
    const r = parseLlmJson(fence + "json\n" + JSON.stringify(good) + "\n" + fence);
    expect(r.ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    expect(parseLlmJson("Sorry, I cannot help with that.").ok).toBe(false);
    expect(parseLlmJson("{ not valid json }").ok).toBe(false);
  });

  it("rejects a model id that is not in our price list", () => {
    const bad = { lines: [{ ...good.lines[0], modelId: "gpt-9000" }] };
    expect(parseLlmJson(JSON.stringify(bad)).ok).toBe(false);
  });

  it("rejects an unknown field name in inferred", () => {
    const bad = { lines: [{ ...good.lines[0], inferred: ["colour"] }] };
    expect(parseLlmJson(JSON.stringify(bad)).ok).toBe(false);
  });
});