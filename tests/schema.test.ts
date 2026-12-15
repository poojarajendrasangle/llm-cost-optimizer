import { describe, it, expect } from "vitest";
import { WorkloadSchema } from "@/lib/schema";
const ok = { lines: [{ modelId: "x", requestsPerMonth: 10, inputTokens: 100, outputTokens: 50, task: "chat", quality: "cheapest", cachedShare: 0.1, batchShare: 0 }] };
describe("LLM output validation", () => {
  it("accepts valid output", () => expect(WorkloadSchema.safeParse(ok).success).toBe(true));
  it("rejects bad enum", () => expect(WorkloadSchema.safeParse({ lines: [{ ...ok.lines[0], task: "poetry" }] }).success).toBe(false));
  it("rejects out-of-range share and empty lines", () => {
    expect(WorkloadSchema.safeParse({ lines: [{ ...ok.lines[0], cachedShare: 2 }] }).success).toBe(false);
    expect(WorkloadSchema.safeParse({ lines: [] }).success).toBe(false);
  });
});
