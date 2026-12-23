---
title: "I tested whether my agent remembers me. It scored 10/20"
summary: "I wrote 20 questions with verified answers and gave them to a fresh session with only memory tools. It got 10/20, and the misses were the facts from the last three days."
date: 2026-12-19
tags: ["ai", "agents", "memory", "systems"]
draft: false
---

The whole point of this setup is that it knows me. The fleet rule, my bike reach, which apps I actually use — I shouldn't have to repeat that in every new chat. So I wrote down 20 questions with verified answers and checked whether a fresh session could answer them cold.

## The test

I wrote the questions and the answer key into the vault first: 20 facts about me, my gear, my setup, and decisions from that week. Correct = 1, partial = 0.5, wrong or "unknown" = 0. Pass bar: 16/20 with no more than 2 wrong.

Run 1 didn't count. I sent it to a subagent that was supposed to have only the memory tools, and all 20 came back UNKNOWN. That was a result on its own: subagents don't get the memory tools. Anything I delegate has to be handed its context.

So I ran it for real as a fresh one-shot CLI session with memory tools only — no files, no web. What a brand-new chat knows with nothing attached.

## 10/20

8 correct, 4 partial, 8 wrong.

What survived: age and side project, the tent plan, the site stack, the fleet rule, the model and plan, the memory provider, drive time to Cedar Grove, The Listening Year. The static profile facts.

What failed: almost everything from the previous 72 hours.

- It said there was no overnight build queue live — "on the shelf." That was true on Dec 16. It has been running since.
- Asked for the three risk tiers, it guessed and mixed them up with climbing zones. It didn't know the kill switch command or what a Red-tier action requires from an unattended job.
- It called a college comparison from that week "still open" after the research was done.
- The trail-bike shortlist came back as the watch spec, not the two bikes that made the cut.
- The ranking of my nine setup categories was unknown.

The partials were the same story: right neighborhood, stale or missing detail. It gave the watch range for reach (500–515 mm) instead of my ideal (505–510), knew my height but not my inseam, said "55 skills" when the audit counted 56, and couldn't say how many had been used in 30 days.

## Why it forgot

The memory service is Hindsight, self-hosted in Docker on the Mac server. The diagnosis was in its own stats:

1. The observations setting explicitly excludes "task status, build progress or what an assistant did to a file or system." The consolidated layer skips exactly the operational facts I was testing.
2. Consolidation was behind: 381 entries pending, last consolidated two days earlier, retain calls taking 17–24 seconds. The newest facts hadn't been folded in yet, and the logs were full of the memory prefetch timing out after 10 seconds.
3. Old memories won. Several Dec 16 entries said the opposite of newer decisions, and the old version is what came back.

I can't tell "my agent remembers X" from "my agent's memory returned something about X" without a test. Without a number, I'd only find out it was wrong when it confidently repeated a rule I'd already thrown out.

## What changed

- An ops block in the always-loaded memory file: paths to the plan and board, draft-only posting, the overnight queue and its 23:30 job, the risk tiers, the kill switch, and "subagents have no hindsight tools."
- Height and inseam added to the profile file.
- Four correction entries sent to Hindsight: WhatsApp is out, the queue is live, posting is draft-only, and the college finding.
- A consolidate triggered to clear the backlog.

Run 2 is the same 20 questions with the same bar, after consolidation settles. If it passes, it becomes a monthly check. If it doesn't, I'll have found out for 20 questions instead of a bad decision.
