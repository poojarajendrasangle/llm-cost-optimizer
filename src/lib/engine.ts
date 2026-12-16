import { MODELS, getModel, type Model, type Tier } from "./pricing";
import type { Line } from "./schema";

export const COMMITTED_DISCOUNT = 0.2;      // Meterline flat 20% off list price (assumption, stated in UI)
export const ROUTING_SPLIT = 0.5;           // assumed share of easy requests sent to small model
const M = 1e6;
export interface Levers { model: Model; routeTo?: Model; routeShare?: number; cache?: boolean; batch?: boolean; committed?: boolean }

function perRequest(m: Model, l: Line, cache: boolean, batch: boolean): number {
  const c = cache ? l.cachedShare : 0;
  const inCost = l.inputTokens * ((1 - c) * m.input + c * m.cacheRead) / M;
  const outCost = (l.outputTokens * m.output) / M;
  const b = batch ? l.batchShare : 0;
  return (inCost + outCost) * (1 - b * m.batchDiscount);
}
export function monthlyCost(l: Line, o: Levers): number {
  const r = o.routeTo ? (o.routeShare ?? ROUTING_SPLIT) : 0;
  const main = perRequest(o.model, l, !!o.cache, !!o.batch);
  const side = o.routeTo ? perRequest(o.routeTo, l, !!o.cache, !!o.batch) : 0;
  const total = l.requestsPerMonth * ((1 - r) * main + r * side);
  return o.committed ? total * (1 - COMMITTED_DISCOUNT) : total;
}
// Task tiers live in MODEL_TIERS.md; keep this map in sync with it.
export function requiredTier(l: Line): Tier { return l.quality === "frontier" ? 1 : l.quality === "good_enough" ? 2 : 3; }
export function candidates(l: Line): Model[] {
  const need = requiredTier(l);
  // tier 1 = frontier, 3 = small. A model qualifies if it is at least as strong as required.
  return MODELS.filter((m) => m.tier <= need)
    .sort((a, b) => perRequest(a, l, false, false) - perRequest(b, l, false, false));
}
export interface LineResult {
  current: number; recommendedModelId: string; optimised: number;
  levers: { downgrade: number; routing: number; caching: number; batch: number; committed: number };
}
/** Levers apply in order: downgrade -> routing -> caching -> batch -> committed.
 *  Each step is measured on the output of the previous one, so nothing is double-counted
 *  (e.g. caching is priced on the *recommended* model, never the one being replaced). */
export function analyseLine(l: Line): LineResult {
  const cur = getModel(l.modelId);
  if (!cur) throw new Error(`Unknown model ${l.modelId}`);
  const current = monthlyCost(l, { model: cur });
  const best = candidates(l)[0];
  const target = best && monthlyCost(l, { model: best }) < current ? best : cur;
  const small = [...MODELS].filter((m) => m.tier === 3).sort((a, b) => a.input - b.input)[0];
  const canRoute = !!small && l.quality !== "frontier" && target.tier < 3;
  const s1 = monthlyCost(l, { model: target });
  const s2 = monthlyCost(l, { model: target, routeTo: canRoute ? small : undefined });
  const s3 = monthlyCost(l, { model: target, routeTo: canRoute ? small : undefined, cache: true });
  const s4 = monthlyCost(l, { model: target, routeTo: canRoute ? small : undefined, cache: true, batch: true });
  const s5 = monthlyCost(l, { model: target, routeTo: canRoute ? small : undefined, cache: true, batch: true, committed: true });
  return { current, recommendedModelId: target.id, optimised: s5,
    levers: { downgrade: current - s1, routing: s1 - s2, caching: s2 - s3, batch: s3 - s4, committed: s4 - s5 } };
}
export function analyse(lines: Line[]) {
  const results = lines.map(analyseLine);
  const current = results.reduce((a, r) => a + r.current, 0);
  const optimised = results.reduce((a, r) => a + r.optimised, 0);
  return { results, current, optimised, monthlySavings: current - optimised, annualSavings: (current - optimised) * 12 };
}
export const verdict = (monthly: number) => monthly > 1000 ? "contact-meterline" : monthly < 50 ? "already-efficient" : "standard";
