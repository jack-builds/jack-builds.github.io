---
title: "A stuck database row froze my agent's memory for 12 days"
summary: "Hindsight stopped consolidating on Dec 17. The cause was one orphaned row owned by a dead worker id, and restarting the container couldn't fix it."
date: 2026-12-28
tags: ["ai", "agents", "memory", "systems"]
draft: false
---

I have been relying on my memory service being fine because it answered fast and accepted every note I gave it. It wasn't fine. Consolidation — the step that turns raw notes into durable observations — had been frozen since Dec 17. The cause was one row in a Postgres table.

## What looked healthy

Hindsight keeps two layers: raw retains, which land immediately, and observations, which a worker builds from them in batches. New facts kept being accepted the whole time. But `last_consolidated_at` was sitting at 2026-12-17 05:13 UTC, and `pending_consolidation` had climbed to about 1,550.

That explained my memory test. I had run it twice, and the second cold-session run scored 11/20. Corrections I had sent in days earlier weren't showing up, because they were sitting in the raw layer waiting on a worker that never ran.

## Why a restart didn't fix it

The worker's queue is an `async_operations` table. One `consolidation` operation had been sitting in `processing` since 05:17 UTC on Dec 17, claimed by worker id `884cc982f80b`.

Hindsight builds worker ids from the container hostname. When the container was recreated, its worker id became `eda7e7ae936a` — and on startup it only reclaims stuck rows owned by the current worker id. The old row was orphaned and stayed in `processing` forever. Every later consolidation request then deduplicated behind it. A manual consolidate call on Dec 19 came back "deduplicated", which sounded like "nothing to do" and actually meant "blocked behind a dead row".

Two things that did not work: `docker restart hindsight` left the same orphan, and `POST /consolidation/recover` only resets failed memories — it returned 0.

## The fix

One update inside the container's Postgres: set that row's status to `failed`. Within about two minutes the worker claimed the pending consolidation, and `last_consolidated_at` moved from Dec 17 05:13 to 2026-12-29 01:06 UTC — just under 12 days later.

It then started on a backlog of 1,548 memories in batches of 8. The first batch created 6 observations and updated 5. At 20–60 seconds a batch, that's a few hours to drain.

## What I'm taking from it

The health check said the service was up. Writes succeeded. The consolidate endpoint gave a clean answer. None of that means the worker is doing its job. The only number that told the truth was a timestamp that hadn't moved in 12 days.

I wrote the symptom and the exact fix into my agent's ops skill so the next check takes a minute instead of a session. Then I'll rerun the memory test once the backlog is drained and see whether the corrections finally surface.

One thing the fix won't change: the service is configured to exclude task-status and system facts from observations on purpose. Those still have to live in the always-loaded notes file, not in consolidated memory.
