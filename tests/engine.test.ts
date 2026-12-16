import { describe, it, expect } from "vitest";
import { analyseLine, monthlyCost } from "@/lib/engine";
import { getModel } from "@/lib/pricing";
import type { Line } from "@/lib/schema";

const line: Line = {
  modelId: "anthropic-fable-5-2",
  requestsPerMonth: 100000,
  inputTokens: 2000,
  outputTokens: 300,
  task: "chat",
  quality: "good_enough",
  cachedShare: 0.6,
  batchShare: 0.3,
  inferred: [],
};

describe("cost engine", () => {
  it("current cost is positive for a real model", () => {
    expect(analyseLine(line).current).toBeGreaterThan(0);
  });

  it("lever savings sum to total savings (no double counting)", () => {
    const r = analyseLine(line);
    const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(r.current - r.optimised, 6);
  });

  it("optimised never exceeds current", () => {
    const r = analyseLine(line);
    expect(r.optimised).toBeLessThanOrEqual(r.current + 1e-9);
  });

  it("committed discount is exactly 20%", () => {
    const m = getModel(line.modelId)!;
    expect(monthlyCost(line, { model: m, committed: true })).toBeCloseTo(
      monthlyCost(line, { model: m }) * 0.8,
      6,
    );
  });

  it("frontier requirement never drops below tier 1", () => {
    const r = analyseLine({ ...line, quality: "frontier" });
    expect(getModel(r.recommendedModelId)!.tier).toBe(1);
  });
});