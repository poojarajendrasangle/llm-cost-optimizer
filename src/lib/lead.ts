import { z } from "zod";

export const SPEND_BANDS = ["under_1k", "1k_5k", "5k_25k", "over_25k"] as const;

const optional = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));

export const LeadSchema = z.object({
  reportId: z.string().min(8).max(16),
  email: z.string().trim().toLowerCase().email().max(254),
  company: optional(100),
  role: optional(100),
  spendBand: z.enum(SPEND_BANDS).optional(),
  callRequested: z.boolean().optional(),
  priceAlert: z.boolean().optional(),
});
export type Lead = z.infer<typeof LeadSchema>;
