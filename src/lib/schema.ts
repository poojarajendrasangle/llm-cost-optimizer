import { z } from "zod";
export const TASKS = ["chat","classification","summarisation","code","rag","agentic"] as const;
export const QUALITY = ["frontier","good_enough","cheapest"] as const;
export const LineSchema = z.object({
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(0).max(1e10),
  inputTokens: z.number().min(0).max(2e6),
  outputTokens: z.number().min(0).max(2e5),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY),
  cachedShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
  inferred: z.array(z.string()).default([]),
});
export const WorkloadSchema = z.object({ lines: z.array(LineSchema).min(1).max(10) });
export type Line = z.infer<typeof LineSchema>;
export type Workload = z.infer<typeof WorkloadSchema>;
