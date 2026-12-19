## Day 2 — 2026-12-16
**Hours worked:** 8
**Shipped today:** Verified prices for six providers from official pages with sources; fixed an inverted tier filter that a test caught; task-based minimum tiers and per-task routing; workload form with reload persistence; plain-English intake with schema validation, rate limit and daily spend cap; results page with headline numbers, lever chart and top three options; 21 tests.
**Learned:** Third-party price blogs disagree with each other and with official pages, so only provider pages count. Groq no longer publishes prices and Together has no Llama models, so I used open-weight models on Together (assumption). DeepSeek lists only two models.
**Stuck on:** Benchmark sources for Mistral, DeepSeek and Together tier placements; those models are blocked from recommendations until sourced.
**Tomorrow:** Lead capture with a real database and email, the shareable result URL with an Open Graph image.

## Day 3 — 2026-12-17
**Hours worked:** 6
**Shipped today:** Shareable report URL with a public page and generated Open Graph image; report API route that recomputes savings on the server; Supabase tables with server-only access.
**Learned:** Tables made in the Supabase SQL editor need explicit grants for the server role. A key shown in a screenshot must be rotated. A key copied to the clipboard can be overwritten by copying a command.
**Stuck on:** Hours lost to environment setup, an inner/outer folder mix-up, and a placeholder key left in .env.local.
**Tomorrow:** Lead capture and report email, then design pass, deploy and Lighthouse.


## Day 5 — 2026-12-19
**Hours worked:** 4
**Shipped today:** Ran Lighthouse on the live site (mobile Performance 99); confirmed lead capture end to end with a delivered Resend email; removed a duplicate Vercel project.
**Learned:** A plain server-rendered page scores very high on Lighthouse out of the box.
**Stuck on:** Customer conversations still need scheduling.
**Tomorrow:** README, business documents, design pass.