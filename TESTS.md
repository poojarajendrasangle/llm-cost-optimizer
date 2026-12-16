# Tests

Run everything with `npm test`. Tests use Vitest. CI runs lint, type-check and tests on every push to main (`.github/workflows/ci.yml`).

## tests/engine.test.ts (cost engine, 10 tests)
- current cost is positive for a real model
- lever savings sum to total savings, proving levers are not double-counted
- caching is priced on the recommended model, not the replaced one
- optimised cost never exceeds current cost
- committed discount is exactly 20%
- a frontier requirement never drops below tier 1 and gets no routing
- classification with good-enough quality can move to a small model
- code generation never drops to a small model
- the engine never recommends a model whose tier has no source
- an unknown model id throws

## tests/options.test.ts (top three options, 2 tests)
- returns at most three options, cheapest first
- only offers sourced models that meet the quality requirement

## tests/intake.test.ts (validating LLM output, 4 tests)
- accepts valid JSON wrapped in a code fence
- rejects text that is not JSON
- rejects a model id that is not in the price list
- rejects an unknown field name in `inferred`

## tests/schema.test.ts (workload schema, 3 tests)
- accepts valid output
- rejects an invalid task value
- rejects an out-of-range share and an empty line list

## tests/guard.test.ts (abuse protection, 2 tests)
- blocks the 6th request from one IP inside the window
- stops allowing calls once the daily spend cap is reached

Total: 21 automated tests.