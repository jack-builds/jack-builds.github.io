---
title: "I moved everything off OpenRouter to OpenCode Go"
summary: "OpenRouter was running about $33 a month uncapped. I replaced it with a flat $10 OpenCode Go plan across Hermes, my memory service, and n8n."
date: 2026-12-16
tags: ["ai", "opencode", "openrouter", "build-log"]
draft: false
---

OpenRouter was costing me about $1.10 a day — $8.82 over the first eight days of December, which projects to roughly $33 a month uncapped. It worked fine. I just didn't like that every agent turn, every background job, and every newsletter generation had a meter running, and I was spending time checking credit instead of building.

OpenCode Go is a flat $10 a month. On December 16 I bought it and moved everything over. By the end of the day the migration was done and the bill is fixed — with one detour.

## What moved

- **Hermes itself:** the main model (DeepSeek V4.1 Flash), the Claude Haiku fallback, all 15 auxiliary roles (title generation, compression, curator, memory rewrite), subagent delegation, and the Mixture-of-Agents preset.
- **Hindsight memory:** its LLM calls now go through OpenCode Go; embeddings stay on local ONNX, which was always the right call for privacy and cost.
- **n8n:** Daily News, Daily Rabbit Hole, and an inactive Daily Business Case Study workflow. The two live ones now run `deepseek-v4.1-flash` and `deepseek-v4.1-flash-fast`.
- **Cleanup:** removed the OpenRouter balance checks from my health script, deleted the "top up OpenRouter" rule from the daily upkeep job, and deleted the OpenRouter credential from n8n.

I also deleted the `image_gen` tool. OpenCode Go has no image model and I wasn't using it anyway.

## The n8n part was the hard part

OpenCode Go exposes an OpenAI-compatible endpoint at `https://opencode.ai/zen/go/v1`, so n8n only needed an OpenAI credential pointed at that base URL plus one custom header:

```
x-opencode-session: {{ $execution.id }}
```

Without that header the API returns 400 `MissingSessionID`. That part is easy.

The real failure was quieter. Every request from inside the n8n container died with `getaddrinfo EAI_AGAIN` for `opencode.ai`. The credential was fine the whole time — the container's embedded DNS still pointed at a stale nameserver from before my server's `/etc/resolv.conf` changed that morning. `docker restart n8n` fixed it.

I spent way too long suspecting the key. The lesson: from now on, test name resolution from inside the container before touching the workflow.

## The caveat I'm watching

OpenCode Go is metered in 5-hour windows with a monthly allowance. Interactive use is nowhere near the limit. Daily automated n8n traffic is exactly the kind of workload that can quietly eat an allowance, so I'll watch usage for a week before I stop thinking about it.

And unlike OpenRouter, there's no model shopping — one provider, a fixed model list. That's the trade: I gave up some choice for a bill I can predict. So far, good deal.
