---
title: "n8n reported success and sent me a blank email"
summary: "The Gmail node took its input from the archive step instead of the formatter, so it sent a row with no subject or body. The execution status said success."
date: 2026-12-16
tags: ["n8n", "automation", "build-log"]
draft: false
---

The Daily Rabbit Hole workflow emails me one topic a day. On December 16 it sent me an email with no subject and an empty body — just the default n8n footer. The run history said **success**. Both things were true.

## What was wrong

n8n passes each node the output of the node before it. My chain ended like this:

```text
Format output → Archive Issue (data table) → Send a message (Gmail)
```

The formatter produces `subject` and `output`. The archive node takes that, writes a row, and returns the row it saved — date, title, topic. So Gmail received an object with no subject and no body, built a message out of nothing, and sent it. n8n does not check that the fields a node needs are present. It sends what you gave it.

Execution 302, the manual run that produced the blank email, reported success. A green execution means the node didn't throw. It says nothing about whether the message made sense.

## The fix

Rewire so the formatter feeds Gmail and the archive in parallel. Both get the shape they expect, and neither depends on the other's output. The rule I wrote into my n8n skill: a data-table insert is a terminal node, not a pass-through. Never put a send after an archive.

I kept the pre-fix workflow JSON as a rollback, read the live workflow back to confirm the new connections and matching version IDs, and logged the change in the project's CHANGES.md.

## Live is not the same as tested

I didn't run it at first. A test run sends a real email and writes a real archive row, and I wasn't going to send that unasked — so for a while the fix sat live but unproven. When I said to run it for real, the next scheduled run fired (execution 304): subject "The Water-Powered Computer · Daily Rabbit Hole · Dec 16", a real ~25 KB HTML body. I read the sent message back from Gmail rather than trusting the node, and checked the archive row had the right title and word count. Then the trigger went back to its 06:00 schedule.

## Two more things that were broken

The runs from December 8 through 15 had all failed — first on the old provider, then on a DNS problem inside the container — so the last issue that actually reached me was December 7. And the error-alert workflow had failed twice that day on its own Gmail step, so the emails that should have warned me weren't going out either.

Two silent failures stacked, and the only reason I found either was opening the blank email. The newsletter send and the alarm that watches it share the same Gmail credential and the same container. When that path breaks, both go quiet at once.

## The rule

Verify the artifact, not the status. An execution log says a node ran; reading the sent email says the output is right. And check that your alerting doesn't share a failure domain with the thing it watches — otherwise the alarm is only as reliable as the outage.

I still haven't fixed the alert workflow's own Gmail step. Until I do, a failed issue and its alarm can fail together.
