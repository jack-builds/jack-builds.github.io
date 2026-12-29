---
title: "My n8n workflows ran out of search credits, and one kept reporting success"
summary: "Tavily's free 1,000 credits ran out on Dec 23. Daily News errored daily; Rabbit Hole reported success and wrote six issues with no research."
date: 2026-12-28
tags: ["n8n", "automation", "ai", "build-log"]
draft: false
---

I thought I had run out of n8n credits. I hadn't. n8n runs on my own server and doesn't meter anything. What ran out was Tavily, the search-and-extract API three of my workflows call. The free plan is 1,000 credits a month and it hard-stops when they're gone. They ran out on Dec 23 and don't reset until Jan 1.

## What broke, and what only looked fine

- **Daily News** — erroring every day since Dec 23 at its Fetch Articles node. Last good run: Dec 22.
- **Daily Rabbit Hole** — the bad one. Every run since Dec 23 reported success, and every search inside those runs errored: 3 of 3 on the 23rd, 2 of 2 on the 24th, then 6 of 6, 5 of 5, 5 of 5, and 4 of 4 on the 28th. Its last six issues were written by the model with no web research at all.
- **Weekly AI Tools** — failed Dec 27 on the same limit.
- **Daily Videos** — fine. It doesn't call Tavily.

## Where the 1,000 credits went

Rabbit Hole runs 4–8 searches a day at advanced depth, which costs 2 credits each — roughly 350–480 a month. Daily News extracts 10 URLs a day (1 credit per 5 URLs), about 60 a month. Weekly AI Tools is about 9. On their own, the workflows fit under the 1,000.

They didn't, because my agent's own web search was set to the same Tavily key. Every session I ran spent from the same pool. The workflows were only part of the bill; the rest was my own searching.

## Why Rabbit Hole didn't notice

Its searches go through a tool node that the writing agent calls. When those calls fail, the agent writes anyway, the workflow reaches its last node, and n8n marks the execution green. That is the same shape as the blank email I sent myself earlier this month: a green execution means no node threw, not that the output is right. Even the failure was logged as a warning inside the node, where nothing surfaced it.

## What I'm doing about it

Nothing yet — this is the diagnosis. The options in front of me:

1. Stop my agent's sessions from spending the key and drop Rabbit Hole from advanced to basic search depth. That roughly halves its usage, and both workflows then fit comfortably under 1,000 a month.
2. Tavily's student plan: four months of the Project plan, 4,000 credits a month, free.
3. Self-host search (SearXNG) — real upkeep for 5–10 searches a day and worse ranking than Tavily. Not worth it just to dodge a meter.

The change I think is non-negotiable: Rabbit Hole should fail loudly when its searches fail, the way Daily News already does, instead of writing six issues from memory and calling it success.
