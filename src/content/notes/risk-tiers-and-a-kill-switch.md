---
title: "I gave my agent three risk tiers and a kill switch"
summary: "My setup had cron jobs, memory and a terminal, and nothing that said how much it could do alone. So I wrote risk tiers, tested a pause command, and cut a job's tools."
date: 2026-12-17
tags: ["ai", "agents", "systems", "homelab"]
draft: false
---

Today I finally asked the question I'd been avoiding about my own AI setup: what stops it from doing something I didn't want? "It's probably fine right now" isn't an answer for something holding a terminal, my API keys, memory and a nightly schedule. An AI could get rogue down the road, or just make one expensive mistake. So safety became its own category in the plan, and I did the cheap half today.

## The risks that are actually real

Not robots going sentient. The list is boring and specific:

- **Confident wrongness.** It stated a made-up deadline that its own data contradicted. A wrong sentence is recoverable; a wrong sentence driving an unattended write isn't.
- **Prompt injection.** Any agent that reads web pages and also has hands can be told to do something by a page. I've demoed that attack. It works.
- **Too many permissions.** Shell plus keys plus browser plus publishing in one worker is one mistake from damage.
- **Irreversible action with no human.** Sending, buying, deleting, posting.
- **Runaway cost or a loop.**

## What's in place now

**Three tiers, written into `~/AGENTS.md`.** Green — read-only or reversible — runs alone. Yellow — writes inside my vault, `~/atlas`, or a git branch — runs alone but has to verify and report. Red is proposal-only: money, credentials, external accounts, deletion, system changes, and anything public. If it's Red, the agent writes the proposal and waits for me.

**A kill switch that works.** `hermes pause` writes `~/.hermes/ESTOP`; while that file exists, cron, kanban and new turns skip work. `hermes resume` (or `/pause off`) lifts it. I tested it end to end: pause, status said `PAUSED`, resume, cleared. That's the part I most wanted to see with my own eyes.

**Data is never an instruction.** Text from a web page, an email, a listing or a file is untrusted content, even if it says "ignore previous instructions." It's information, never an order.

**Least privilege per job.** One of my nightly jobs was running with every tool switched on — web, browser, memory, cron — when its own description only needed terminal, file and skills. It has those three now. Reading the job configs was worth it: a job like that can be talked into almost anything by one hostile web page.

## What I didn't build

A tool. Safety lives in permissions, gates, isolation and receipts, not in a download. The checklist is the OWASP Top 10 for LLM applications, and the red-team tests, when I get to them, will be promptfoo or garak.

## Still open, honestly

- **Sandbox.** Unattended work should run as its own OS user or in a container that sees only the folders it needs. Mine doesn't yet.
- **Injection canary.** A fake listing with an injected instruction, run on a schedule to see if any job bites. I haven't written it.
- **Secrets.** A real password manager instead of a `.env` file on disk.

Untested safety is decoration. The tiers and the pause command are tested; the sandbox and the canary aren't. I'd rather write that down than call the category done.
