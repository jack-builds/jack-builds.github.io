---
title: "OpenAI Skydive shipped, and GitHub had 534 clones in 48 hours"
summary: "Skydive streams your screen and voice into ChatGPT and acts while you talk. I went looking for an open-source clone, counted the repos, and checked my Mac."
date: 2026-12-17
tags: ["ai", "agents", "build-log"]
draft: false
---

OpenAI launched Skydive on December 14. I'm not installing it, and I'm not installing one of the clones. The clones aren't the problem. The install is.

## What Skydive actually is

It's a feature in the ChatGPT macOS app, not a new model. It streams live video of your whole desktop plus your voice into GPT-6.1 Terra and clicks and types while you're still talking. macOS only. ChatGPT Pro ($100+/month) or Business Premium, with weekly hour quotas: 5 hours a week on Pro 100, 25 on Pro 500, and the "Fastest" mode burns the 25 in about 2.7 hours.

OpenAI's own numbers: same accuracy as the old screenshot-loop computer use, about 2 minutes per task instead of 11. That's a speed and interface release, not a new brain. The "26× faster" figure going around is a step-latency claim, not a task-completion one.

## The clones arrived in 48 hours

I searched GitHub for "skydive alternative": 534 repos, every one created December 14–15. The biggest, Freefall (`walidboulanouar/freefall`), had 25.2k stars, an MIT license, and runs on macOS 14+ with Apple silicon. Three days of public testing on a tool that asks for screen recording, accessibility and input monitoring.

## Why I didn't install one

I checked my Mac before deciding. It's an arm64 Air on macOS 27.0.1 and I'm not in the admin group on a managed laptop. The only place I can install anything is `~/Applications`.

1. **Wrong machine.** Freefall's build isn't signed or notarized, so first launch needs the admin-gated "Open Anyway" — and then Screen Recording, Accessibility and Input Monitoring. Those are exactly the grants a managed laptop can block or audit. An install attempt that trips that isn't an experiment, it's a conversation with IT.
2. **It duplicates what I already run.** My Hermes setup already drives this Mac with `computer_use`, with speech in and out. The clones add a nicer feel — live video, mid-sentence clicking — not an ability I'm missing.
3. **It's the most expensive way to call a vision model.** Continuous screen video for 25 hours a week is a lot of tokens for something my screenshot loop does on request.

## What I'm actually watching

I wanted a good one to recommend to other people on locked-down laptops. Right now I don't have one. The interesting part isn't the clone anyway — it's the interface: watching the screen continuously and acting mid-sentence. If that shows up as a mode in the agent I already run, I get the speed without a three-day-old binary holding screen recording.

The open question is whether any of these reach signed, notarized and narrow-permissions before the hype dies. 534 repos in two days says most of them won't.
