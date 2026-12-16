import { describe, it, expect, beforeEach } from "vitest";
import { checkRate, recordSpend, resetGuard, spendAllowed } from "@/lib/guard";

describe("abuse guards", () => {
  beforeEach(() => resetGuard());

  it("blocks the 6th request from one IP inside the window", () => {
    for (let i = 0; i < 5; i++) expect(checkRate("1.2.3.4")).toBe(true);
    expect(checkRate("1.2.3.4")).toBe(false);
    expect(checkRate("5.6.7.8")).toBe(true);
  });

  it("stops allowing calls once the daily spend cap is reached", () => {
    expect(spendAllowed()).toBe(true);
    recordSpend(100);
    expect(spendAllowed()).toBe(false);
  });
});