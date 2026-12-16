\# Model Tiers



Tier 1 = frontier, Tier 2 = mid, Tier 3 = small. A model "meets" a requirement if its tier number is less than or equal to the required tier number.



\## Placements and sources



| Model | Tier | Source | Status |

|---|---|---|---|

| Claude Fable 5.2 | 1 | https://platform.claude.com/docs/en/about-claude/pricing (provider describes it as for demanding reasoning and long-horizon agentic work) | Sourced |

| Claude Sonnet 5.5 | 2 | https://platform.claude.com/docs/en/about-claude/pricing (provider describes it as the best combination of speed and intelligence) | Sourced |

| Claude Haiku 5.5 | 3 | https://platform.claude.com/docs/en/about-claude/pricing (provider describes it as for high-volume tasks like classification, extraction and routing) | Sourced |

| GPT-6.3 Astra | 1 | https://developers.openai.com/api/docs/guides/model-selection (Astra is recommended for demanding engineering or analysis) | Sourced. Guide covers Astra generally. |

| GPT-6.2 Sol | 2 | https://developers.openai.com/api/docs/guides/model-selection (start here for most API workflows) | Sourced |

| GPT-6 Luna | 3 | https://developers.openai.com/api/docs/guides/model-selection (for small, repeatable tasks) | Sourced |

| Gemini 4 Carbon | 1 | https://ai.google.dev/gemini-api/docs/pricing (provider describes it as its most capable reasoning model) | Sourced |

| Gemini 4 Hydrogen | 2 | https://ai.google.dev/gemini-api/docs/pricing (provider describes it as for everyday coding and agentic workflows) | Sourced |

| Gemini 3.5 Flash-Lite | 3 | https://ai.google.dev/gemini-api/docs/pricing (provider describes it as cost-efficient for high-volume simple tasks) | Sourced |

| Mistral Large 4 | 1 | NEEDS SOURCE: add a benchmark or Mistral model-page link | Unverified. Move to tier 2 if no source. |

| Mistral Small 4 | 2 | NEEDS SOURCE | Unverified |

| Ministral 3 (3B) | 3 | NEEDS SOURCE | Unverified |

| DeepSeek V4 Pro | 2 | NEEDS SOURCE: add a benchmark link | Unverified. Placed in tier 2 on purpose until a benchmark supports tier 1. |

| DeepSeek V4.1 Flash | 3 | NEEDS SOURCE | Unverified |

| Meta Muse Spark Open 816B | 2 | NEEDS SOURCE | Unverified |

| Z.ai GLM-5.3 Flash | 3 | NEEDS SOURCE | Unverified |

| Qwen3.5 9B | 3 | NEEDS SOURCE | Unverified |



\## Minimum tier by task type and quality requirement



The user's quality setting and task type decide the weakest tier the engine may recommend.



| Task type | Must stay frontier | Good enough is fine | Cheapest that works |

|---|---|---|---|

| Chat | 1 | 2 | 3 |

| Classification / extraction | 1 | 3 | 3 |

| Summarisation | 1 | 2 | 3 |

| Code generation | 1 | 2 | 2 |

| RAG / Q\&A | 1 | 2 | 3 |

| Agentic / multi-step | 1 | 2 | 2 |



\## Where I used judgment



\- The task-by-task minimum tiers above are my own judgment. Providers publish no per-task cut-off. The provider guidance cited above supports the direction (small models suit extraction and simple tasks, stronger models suit code and multi-step work) but not the exact numbers.

\- DeepSeek lists only two models, so it has no mid-tier model. Pro is placed in tier 2 because I have not yet found a benchmark to justify tier 1.

\- Open-weight models on Together are placed by size and price, which is weak evidence. They need benchmark links.

\- Provider descriptions are marketing text. They show how each provider positions the model, not independent test results.

