import { describe, it, expect } from "vitest";
import { topOptions, requiredTier, TIER_NEEDS_SOURCE } from "@/lib/engine";
import type { Line } from "@/lib/schema";

const line: Line = {
  modelId: "openai-gpt-6-3-astra",
  requestsPerMonth: 40000,
  inputTokens: 3000,
  outputTokens: 400,
  task: "chat",
  quality: "good_enough",
  cachedShare: 0.7,
  batchShare: 0,
  inferred: [],
};

describe("top model options", () => {
  it("returns at most three options, cheapest first", () => {
    const o = topOptions(line);
    expect(o.length).toBeGreaterThan(0);
    expect(o.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < o.length; i++) expect(o[i].monthly).toBeGreaterThanOrEqual(o[i - 1].monthly);
  });

  it("only offers sourced models that meet the quality requirement", () => {
    for (const o of topOptions(line)) {
      expect(o.tier).toBeLessThanOrEqual(requiredTier(line));
      expect(TIER_NEEDS_SOURCE.has(o.modelId)).toBe(false);
    }
  });
});