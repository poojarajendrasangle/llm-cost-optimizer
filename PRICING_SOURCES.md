# Pricing Sources



All prices are USD per 1M tokens, Standard tier, taken from each provider's official pricing page. Prices were checked on 2026-12-16.



## Anthropic

Source: https://platform.claude.com/docs/en/about-claude/pricing

* Claude Fable 5.2: input $8 / output $40 per 1M tokens, checked 2026-12-16
* Claude Sonnet 5.5: input $2 / output $10 per 1M tokens, checked 2026-12-16
* Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100k tokens; higher above), checked 2026-12-16
* Prompt caching read: Fable 5.2 $0.20, Sonnet 5.5 $0.10, Haiku 5.5 $0.01 per 1M tokens, checked 2026-12-16
* Batch API: 50% off input and output, checked 2026-12-16



## OpenAI

Source: https://developers.openai.com/api/docs/pricing (Standard tier, short context up to 272k input tokens)

* GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens, checked 2026-12-16
* GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens, checked 2026-12-16
* GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens, checked 2026-12-16
* Cached input: Astra $0.40, Sol $0.10, Luna $0.01 per 1M tokens, checked 2026-12-16
* Batch API: 50% off input and output (Astra $4/$20, Sol $1/$5, Luna $0.05/$0.25), checked 2026-12-16
* Note: long-context requests (over 272k tokens) cost more and are not modelled.



## Google

Source: https://ai.google.dev/gemini-api/docs/pricing (Standard paid tier)

* Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens, checked 2026-12-16
* Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens, checked 2026-12-16
* Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens, checked 2026-12-16
* Context caching (read): Carbon $0.20, Hydrogen $0.075, Flash-Lite $0.03 per 1M tokens, checked 2026-12-16
* Batch: 50% off (Carbon $2/$10, Hydrogen $0.75/$3.75, Flash-Lite $0.15/$1.25), checked 2026-12-16
* Notes: cache storage fees (Flash-Lite $1.00 per 1M tokens per hour) are not modelled. Gemini 4 cache writes cost 1.25x the input rate from 2027-01-12.



## Mistral

Source: https://docs.mistral.ai/inference/pricing (Standard tier; page copy dated 2026-12-15)

* Mistral Large 4: input $0.70 / output $2.10 per 1M tokens, checked 2026-12-16
* Mistral Small 4: input $0.15 / output $0.60 per 1M tokens, checked 2026-12-16
* Ministral 3 (3B): input $0.10 / output $0.10 per 1M tokens, checked 2026-12-16
* Cached input: Large 4 $0.07 per 1M tokens. Small 4 and Ministral 3 have no cached-input price, so no caching saving is modelled.
* Batch: 50% off per Mistral's pricing page. Confirm on the Batch tab before submission.



## DeepSeek

Source: https://api-docs.deepseek.com/quick\_start/pricing/ (page copy dated 2026-12-15)

* DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens (peak rate), checked 2026-12-16
* DeepSeek V4.1 Flash: input $0.30 / output $1.20 per 1M tokens (peak rate), checked 2026-12-16
* Cache hit: Pro $0.044, Flash $0.006 per 1M tokens (peak rate), checked 2026-12-16
* Off-peak rates (weekends and outside 01:00-04:00 and 06:00-10:00 UTC on weekdays) are half the peak rates. The engine uses peak rates to stay conservative.
* No batch discount is listed, so none is modelled. DeepSeek currently lists only two models, so there is no separate mid-tier model.



## Still to add

\## Open-weight models on Together AI

Source: https://docs.together.ai/docs/serverless/models.md (chat models table, standard rates)

\- Meta Muse Spark Open 816B A42B: input $1.25 / output $4.25 per 1M tokens, checked 2026-12-16

\- Z.ai GLM-5.3 Flash: input $0.15 / output $0.50 per 1M tokens, checked 2026-12-16

\- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens, checked 2026-12-16

\- Cached input: Muse Spark Open $0.15, GLM-5.3 Flash $0.03 per 1M tokens. Qwen3.5 9B has no cached price, so no caching saving is modelled.

\- Batch: Together bills batch jobs at real-time rates except a few discounted models, and none of these three are listed as discounted, so no batch saving is modelled.

\- US-only inference costs 1.25x and is not modelled.

\- Note: Groq's public pricing page (groq.com/pricing) redirects to its homepage and lists no prices, so Together AI is used as the open-weight host. Together's current serverless catalog has no Llama models, so Llama is not included.

