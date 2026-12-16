// Prices in USD per 1M tokens. Every price must trace to PRICING_SOURCES.md.
export type Tier = 1 | 2 | 3; // 1 = frontier, 2 = mid, 3 = small
export interface Model {
  id: string; provider: string; name: string; tier: Tier;
  input: number; output: number; cacheRead: number; batchDiscount: number; // 0.5 = 50% off
}
export const MODELS: Model[] = [
  // Anthropic: https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-16)
  { id: "anthropic-fable-5-2", provider: "Anthropic", name: "Claude Fable 5.2", tier: 1, input: 8, output: 40, cacheRead: 0.2, batchDiscount: 0.5 },
  { id: "anthropic-sonnet-5-5", provider: "Anthropic", name: "Claude Sonnet 5.5", tier: 2, input: 2, output: 10, cacheRead: 0.1, batchDiscount: 0.5 },
  // Haiku 5.5 prices are for prompts up to 100k tokens
  { id: "anthropic-haiku-5-5", provider: "Anthropic", name: "Claude Haiku 5.5", tier: 3, input: 0.1, output: 0.5, cacheRead: 0.01, batchDiscount: 0.5 },
  // OpenAI: https://developers.openai.com/api/docs/pricing (Standard, short context, checked 2026-12-16)
  { id: "openai-gpt-6-3-astra", provider: "OpenAI", name: "GPT-6.3 Astra", tier: 1, input: 8, output: 40, cacheRead: 0.4, batchDiscount: 0.5 },
  { id: "openai-gpt-6-2-sol", provider: "OpenAI", name: "GPT-6.2 Sol", tier: 2, input: 2, output: 10, cacheRead: 0.1, batchDiscount: 0.5 },
  { id: "openai-gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna", tier: 3, input: 0.1, output: 0.5, cacheRead: 0.01, batchDiscount: 0.5 },
  // Google: https://ai.google.dev/gemini-api/docs/pricing (Standard paid tier, checked 2026-12-16)
  { id: "google-gemini-4-carbon", provider: "Google", name: "Gemini 4 Carbon", tier: 1, input: 4, output: 20, cacheRead: 0.2, batchDiscount: 0.5 },
  { id: "google-gemini-4-hydrogen", provider: "Google", name: "Gemini 4 Hydrogen", tier: 2, input: 1.5, output: 7.5, cacheRead: 0.075, batchDiscount: 0.5 },
  { id: "google-gemini-3-5-flash-lite", provider: "Google", name: "Gemini 3.5 Flash-Lite", tier: 3, input: 0.3, output: 2.5, cacheRead: 0.03, batchDiscount: 0.5 },
  // Mistral: https://docs.mistral.ai/inference/pricing (Standard, checked 2026-12-16)
  // Small 4 and Ministral 3 have no cached-input price, so cacheRead equals input (no cache saving).
  { id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4", tier: 1, input: 0.7, output: 2.1, cacheRead: 0.07, batchDiscount: 0.5 },
  { id: "mistral-small-4", provider: "Mistral", name: "Mistral Small 4", tier: 2, input: 0.15, output: 0.6, cacheRead: 0.15, batchDiscount: 0.5 },
  { id: "mistral-ministral-3-3b", provider: "Mistral", name: "Ministral 3 (3B)", tier: 3, input: 0.1, output: 0.1, cacheRead: 0.1, batchDiscount: 0.5 },
  // DeepSeek: https://api-docs.deepseek.com/quick_start/pricing/ (PEAK rates, checked 2026-12-16)
  // Only two current models; no batch discount is listed. Pro is tier 2 until a benchmark supports tier 1.
  { id: "deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro", tier: 2, input: 1.32, output: 3.96, cacheRead: 0.044, batchDiscount: 0 },
  { id: "deepseek-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash", tier: 3, input: 0.3, output: 1.2, cacheRead: 0.006, batchDiscount: 0 },
  // Open-weight models on Together AI: https://docs.together.ai/docs/serverless/models.md (standard rates, checked 2026-12-16)
  // No batch discount is listed for these models. Qwen3.5 9B has no cached price, so cacheRead equals input.
  { id: "together-muse-spark-open", provider: "Together AI (open-weight)", name: "Meta Muse Spark Open 816B", tier: 2, input: 1.25, output: 4.25, cacheRead: 0.15, batchDiscount: 0 },
  { id: "together-glm-5-3-flash", provider: "Together AI (open-weight)", name: "Z.ai GLM-5.3 Flash", tier: 3, input: 0.15, output: 0.5, cacheRead: 0.03, batchDiscount: 0 },
  { id: "together-qwen3-5-9b", provider: "Together AI (open-weight)", name: "Qwen3.5 9B", tier: 3, input: 0.17, output: 0.25, cacheRead: 0.17, batchDiscount: 0 },
];
export const getModel = (id: string) => MODELS.find((m) => m.id === id);