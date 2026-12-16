import { MODELS, getModel, type Model, type Tier } from "./pricing";
import type { Line } from "./schema";

export const COMMITTED_DISCOUNT = 0.2; // Meterline flat 20% off list price (assumption, stated in the UI)
const M = 1e6;

type Task = Line["task"];
type Quality = Line["quality"];

/** Weakest tier allowed per task and quality requirement. Mirrors MODEL_TIERS.md. 1 = frontier, 3 = small. */
export const MIN_TIER: Record<Task, Record<Quality, Tier>> = {
  chat: { frontier: 1, good_enough: 2, cheapest: 3 },
  classification: { frontier: 1, good_enough: 3, cheapest: 3 },
  summarisation: { frontier: 1, good_enough: 2, cheapest: 3 },
  code: { frontier: 1, good_enough: 2, cheapest: 2 },
  rag: { frontier: 1, good_enough: 2, cheapest: 3 },
  agentic: { frontier: 1, good_enough: 2, cheapest: 2 },
};

/** Assumed share of easy requests that can go to a small model (assumption, stated in the UI). */
export const ROUTING_SHARE: Record<Task, number> = {
  chat: 0.5,
  classification: 0.5,
  summarisation: 0.4,
  rag: 0.4,
  code: 0.2,
  agentic: 0.2,
};

/** Models whose tier placement has no source yet. They are never recommended.
 *  Remove an id from this list once MODEL_TIERS.md has a source for it. */
export const TIER_NEEDS_SOURCE = new Set([
  "mistral-large-4",
  "mistral-small-4",
  "mistral-ministral-3-3b",
  "deepseek-v4-pro",
  "deepseek-flash",
  "together-muse-spark-open",
  "together-glm-5-3-flash",
  "together-qwen3-5-9b",
]);
const recommendable = (m: Model) => !TIER_NEEDS_SOURCE.has(m.id);

export interface Levers {
  model: Model;
  routeTo?: Model;
  routeShare?: number;
  cache?: boolean;
  batch?: boolean;
  committed?: boolean;
}

function perRequest(m: Model, l: Line, cache: boolean, batch: boolean): number {
  const c = cache ? l.cachedShare : 0;
  const inCost = (l.inputTokens * ((1 - c) * m.input + c * m.cacheRead)) / M;
  const outCost = (l.outputTokens * m.output) / M;
  const b = batch ? l.batchShare : 0;
  return (inCost + outCost) * (1 - b * m.batchDiscount);
}

export function monthlyCost(l: Line, o: Levers): number {
  const r = o.routeTo ? (o.routeShare ?? 0.5) : 0;
  const main = perRequest(o.model, l, !!o.cache, !!o.batch);
  const side = o.routeTo ? perRequest(o.routeTo, l, !!o.cache, !!o.batch) : 0;
  const total = l.requestsPerMonth * ((1 - r) * main + r * side);
  return o.committed ? total * (1 - COMMITTED_DISCOUNT) : total;
}

export function requiredTier(l: Line): Tier {
  return MIN_TIER[l.task][l.quality];
}

/** Sourced models that are at least as strong as required, cheapest first (before caching and batch). */
export function candidates(l: Line): Model[] {
  const need = requiredTier(l);
  return MODELS.filter((m) => recommendable(m) && m.tier <= need).sort(
    (a, b) => perRequest(a, l, false, false) - perRequest(b, l, false, false),
  );
}

export interface LineResult {
  current: number;
  recommendedModelId: string;
  optimised: number;
  levers: { downgrade: number; routing: number; caching: number; batch: number; committed: number };
}

/** Levers apply in order: downgrade -> routing -> caching -> batch -> committed.
 *  Each step is measured on top of the previous one, so nothing is double-counted.
 *  Caching is priced on the recommended model, never on the model being replaced.
 *  Known limit: the model is picked by price before caching and batch, not after. */
export function analyseLine(l: Line): LineResult {
  const cur = getModel(l.modelId);
  if (!cur) throw new Error(`Unknown model ${l.modelId}`);
  const current = monthlyCost(l, { model: cur });
  const best = candidates(l)[0];
  const target = best && monthlyCost(l, { model: best }) < current ? best : cur;

  const share = ROUTING_SHARE[l.task];
  const targetCost = perRequest(target, l, false, false);
  const small = MODELS.filter((m) => recommendable(m) && m.tier === 3 && perRequest(m, l, false, false) < targetCost).sort(
    (a, b) => perRequest(a, l, false, false) - perRequest(b, l, false, false),
  )[0];
  const routeTo = l.quality !== "frontier" && share > 0 ? small : undefined;

  const base = { model: target, routeTo, routeShare: share };
  const s1 = monthlyCost(l, { model: target });
  const s2 = monthlyCost(l, base);
  const s3 = monthlyCost(l, { ...base, cache: true });
  const s4 = monthlyCost(l, { ...base, cache: true, batch: true });
  const s5 = monthlyCost(l, { ...base, cache: true, batch: true, committed: true });
  return {
    current,
    recommendedModelId: target.id,
    optimised: s5,
    levers: { downgrade: current - s1, routing: s1 - s2, caching: s2 - s3, batch: s3 - s4, committed: s4 - s5 },
  };
}

export function analyse(lines: Line[]) {
  const results = lines.map(analyseLine);
  const current = results.reduce((a, r) => a + r.current, 0);
  const optimised = results.reduce((a, r) => a + r.optimised, 0);
  return { results, current, optimised, monthlySavings: current - optimised, annualSavings: (current - optimised) * 12 };
}

export const verdict = (monthly: number) =>
  monthly > 1000 ? "contact-meterline" : monthly < 50 ? "already-efficient" : "standard";

export interface Option {
  modelId: string;
  name: string;
  provider: string;
  tier: Tier;
  monthly: number;
  tradeoff: string;
  isCurrent: boolean;
}

const TRADEOFF: Record<Tier, string> = {
  1: "Frontier quality. Highest price tier.",
  2: "Strong for most work. May miss on your hardest cases.",
  3: "Cheapest. Test it on your hardest examples first.",
};

/** The three cheapest sourced models that meet the quality need, priced with caching and batch applied. */
export function topOptions(l: Line): Option[] {
  const need = requiredTier(l);
  return MODELS.filter((m) => recommendable(m) && m.tier <= need)
    .map((m) => ({
      modelId: m.id,
      name: m.name,
      provider: m.provider,
      tier: m.tier,
      monthly: monthlyCost(l, { model: m, cache: true, batch: true }),
      tradeoff: TRADEOFF[m.tier],
      isCurrent: m.id === l.modelId,
    }))
    .sort((a, b) => a.monthly - b.monthly)
    .slice(0, 3);
}