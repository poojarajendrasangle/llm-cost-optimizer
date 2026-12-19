import { describe, it, expect } from "vitest";
import { LeadSchema } from "@/lib/lead";

describe("lead validation", () => {
  it("accepts a valid lead and normalises the email", () => {
    const r = LeadSchema.safeParse({ reportId: "abcdefgh1234", email: " Jane@Example.COM ", spendBand: "1k_5k" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.email).toBe("jane@example.com");
  });

  it("rejects a bad email, an unknown spend band and oversized fields", () => {
    expect(LeadSchema.safeParse({ reportId: "abcdefgh1234", email: "not-an-email" }).success).toBe(false);
    expect(LeadSchema.safeParse({ reportId: "abcdefgh1234", email: "a@b.co", spendBand: "lots" }).success).toBe(false);
    expect(LeadSchema.safeParse({ reportId: "abcdefgh1234", email: "a@b.co", company: "x".repeat(101) }).success).toBe(false);
  });

  it("accepts the call and price-alert flags but rejects non-boolean values", () => {
    const ok = LeadSchema.safeParse({ reportId: "abcdefgh1234", email: "a@b.co", callRequested: true, priceAlert: false });
    expect(ok.success).toBe(true);
    expect(LeadSchema.safeParse({ reportId: "abcdefgh1234", email: "a@b.co", callRequested: "yes" }).success).toBe(false);
  });
});
