import { describe, it, expect } from "vitest";
import { analyseLine, monthlyCost, TIER_NEEDS_SOURCE } from "@/lib/engine";
import { getModel } from "@/lib/pricing";
import { TASKS, QUALITY, type Line } from "@/lib/schema";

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

  it("caching is priced on the recommended model, not the replaced one", () => {
    const r = analyseLine(line);
    const cur = getModel(line.modelId)!;
    expect(r.recommendedModelId).not.toBe(line.modelId);
    const naive = monthlyCost(line, { model: cur }) - monthlyCost(line, { model: cur, cache: true });
    expect(r.levers.caching).toBeLessThan(naive);
  });

  it("optimised never exceeds current", () => {
    const r = analyseLine(line);
    expect(r.optimised).toBeLessThanOrEqual(r.current + 1e-9);
  });

  it("committed discount is exactly 20%", () => {
    const m = getModel(line.modelId)!;
    expect(monthlyCost(line, { model: m, committed: true })).toBeCloseTo(monthlyCost(line, { model: m }) * 0.8, 6);
  });

  it("frontier requirement never drops below tier 1 and gets no routing", () => {
    const r = analyseLine({ ...line, quality: "frontier" });
    expect(getModel(r.recommendedModelId)!.tier).toBe(1);
    expect(r.levers.routing).toBe(0);
  });

  it("classification with good-enough quality can move to a small model", () => {
    const r = analyseLine({ ...line, task: "classification" });
    expect(getModel(r.recommendedModelId)!.tier).toBe(3);
  });

  it("code generation never drops to a small model", () => {
    const r = analyseLine({ ...line, task: "code", quality: "cheapest" });
    expect(getModel(r.recommendedModelId)!.tier).toBeLessThanOrEqual(2);
  });

  it("never recommends a model whose tier has no source", () => {
    for (const task of TASKS) {
      for (const quality of QUALITY) {
        const r = analyseLine({ ...line, task, quality });
        expect(TIER_NEEDS_SOURCE.has(r.recommendedModelId)).toBe(false);
      }
    }
  });

  it("throws on an unknown model", () => {
    expect(() => analyseLine({ ...line, modelId: "nope" })).toThrow();
  });
});