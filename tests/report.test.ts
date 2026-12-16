import { describe, it, expect } from "vitest";
import { isValidReportId, newReportId } from "@/lib/report";

describe("report ids", () => {
  it("generates valid, unique ids", () => {
    const a = newReportId();
    const b = newReportId();
    expect(isValidReportId(a)).toBe(true);
    expect(a).not.toBe(b);
  });

  it("rejects ids that could be unsafe or malformed", () => {
    for (const bad of ["../etc", "a b c d e f g h", "short", "x".repeat(40), "abc;drop table"]) {
      expect(isValidReportId(bad)).toBe(false);
    }
  });
});