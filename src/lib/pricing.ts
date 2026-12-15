// PLACEHOLDER PRICES (USD per 1M tokens). You MUST verify each on the official
// pricing page and record URL + date in PRICING_SOURCES.md before submitting.
export type Tier = 1 | 2 | 3; // 1 = frontier, 2 = mid, 3 = small
export interface Model {
  id: string; provider: string; name: string; tier: Tier;
  input: number; output: number; cacheRead: number; batchDiscount: number; // 0.5 = 50% off
}
export const MODELS: Model[] = [
  { id: "openai-flagship", provider: "OpenAI", name: "TODO flagship", tier: 1, input: 0, output: 0, cacheRead: 0, batchDiscount: 0.5 },
  { id: "openai-mini", provider: "OpenAI", name: "TODO mini", tier: 3, input: 0, output: 0, cacheRead: 0, batchDiscount: 0.5 },
  // TODO: add flagship/mid/small for Anthropic, Google, Mistral, DeepSeek, Llama (Groq/Together)
];
export const getModel = (id: string) => MODELS.find((m) => m.id === id);
