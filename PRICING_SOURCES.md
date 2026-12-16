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
  // TODO: Google, Mistral, DeepSeek, Llama (Groq/Together)
];
export const getModel = (id: string) => MODELS.find((m) => m.id === id);