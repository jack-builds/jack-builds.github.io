---
title: "State of AI 2026, in numbers"
summary: "OpenRouter's annual report: agents went from 19% to 79% of tokens, open-weight models took most of the volume, and price per token fell 84%."
date: 2026-12-16
tags: ["ai", "openrouter", "data"]
draft: false
---

OpenRouter published its second annual State of AI report this month — how AI was actually used in 2026, measured in tokens routed through their API. The data runs December 2025 through November 30: 3.13 quadrillion tokens and 209 billion requests.

Two caveats first. 2026 is a partial year (through November 30), and this is OpenRouter's traffic, not the whole market — it skews toward developers and API-heavy workloads. But it's the best large-scale record of what people are actually paying for, and the report ships as JSON and Markdown if you'd rather skip the charts.

## The headline numbers

- 25× more tokens and 9× more spend year over year: 127 trillion to 3.13 quadrillion tokens.
- In the last full week of November, 250 trillion tokens ran through OpenRouter — 39× the same week a year earlier, and more than all of 2025 combined.
- Paid tokens grew 52× while spend grew 8.4×. Price per token fell 84%, from $0.88 to $0.14 per million.
- About 1.8 new models went live every day. Inference providers went from 78 to 131.

## Agents became the customer

Agentic API keys went from 19% of tokens in December 2025 to 79% in November. They crossed human keys in the week of February 2; the first single day was February 6.

The usage shapes aren't close. Agentic requests average 86,200 tokens against about 3,500 for human keys, over 112 turns per conversation instead of 6. Tools appear in 80% of agentic requests and 1% of human ones. And the thing that makes agents economically possible: the share of input tokens read from cache went from 55% to 91% for agentic keys, against 20% to 27% for humans.

Cost followed. In January, agentic keys were more expensive per token than human keys ($1.00 vs $0.82 per million). By November they were far cheaper ($0.12 vs $0.41). By the end of the year most labs were majority-agentic at the lab level; Google was the last holdout.

## Open-weight models won volume, not revenue

Open-weight models went from 31% of tokens to 73–78% in November, after Kimi K2.5 and MiniMax M2.5 first pushed them over 50% in February. DeepSeek leads the category, handling 65% of open-weight tokens by November, and seven of the top ten open-weight labs are Chinese.

But spend didn't follow volume. Closed models still take roughly three-quarters of every dollar. And "open-weight equals cheap" is already breaking down: Moonshot's Kimi K3 averaged $0.66 per million tokens, more than OpenAI's GPT-6.1 Sol. Meta's Llama went from a third of open-weight tokens in January 2025 to under 0.1%.

## Your model is disposable

82% of October tokens went to models less than three months old, up from 52% a year earlier. 43% went to models under a month old. Models older than six months fell from 19% of tokens to 6%. Fourteen different models led weekly coding tokens at some point in the year; Claude led coding spend in 44 of 52 weeks, but its top model's share fell from 74% to 17%.

Benchmark rank doesn't predict usage either. DeepSeek V4.1 Flash 1017 ranks 19th on the Artificial Analysis index and still handles over a third of all tokens, largely because it's about 30× cheaper than Opus 5.5.

## Why prices fell

List-price cuts explain only 3 points of the 84% drop. Caching accounts for 33 points, traffic shifting to open-weight models 28, and input-heavy agentic traffic 16 — agents send about 94 input tokens for every output token.

There's a wrinkle: spend growth stalled for about six weeks starting in early October even as tokens kept climbing. OpenRouter thinks the Jevons paradox still holds, but the lag is real.

## What I'm taking from it

**Cost per unit of work is falling faster than sticker prices.** The savings are in caching, routing, and mixing models, and that's what normal accounts do now: the average paid account uses 3.2 to 4.6 models, and the top 10% of startups route across 19 models from 8 labs in a month.

**Don't architect around a vendor.** When 82% of traffic is on models under three months old, the model is a swappable part. A router or an OpenAI-compatible abstraction isn't over-engineering — it's just matching how the market behaves.

Worth reading in full at [openrouter.ai/state-of-ai/2026](https://openrouter.ai/state-of-ai/2026), especially the bits about what providers do once weights are open: DeepSeek V4.1 Flash 1017 was served by 50 providers at a 17× price range, and no provider held the top spot for long.
