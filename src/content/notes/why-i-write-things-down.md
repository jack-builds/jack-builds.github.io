---
title: Why I write things down
summary: The code is worth less than the record of why I made each decision. A case for keeping notes you'll actually reread.
date: 2026-11-30
tags: [writing, process]
draft: false
---

I've started keeping written records of what I build, and it has been more useful than almost any
tool I've adopted.

The obvious reason is memory. Six months after finishing something, I can read my own code and
tell you what it does. I cannot tell you why I chose it. The reasoning is the part that evaporates.

## The decision you can't see

Code shows the end state. It doesn't show the three approaches I tried first, or the constraint
that eliminated them, or the bug that made me give up on the elegant option.

A few months later I'll be back in the same file, and without the record I re-argue the whole
decision from scratch — usually reaching a different conclusion, because I've forgotten the
constraint that killed the first answer. Then I undo good work by accident.

## What's worth writing

Not everything. Notes that are too detailed don't get written, and notes that don't get written
are worthless.

What survives the filter:

- **The decision and its alternative.** "Chose X over Y because Z." One sentence.
- **What broke.** The specific failure, not "some issues with timing."
- **The number.** The actual measurement that surprised me. Not "it was slow" — "the sensor lagged
  the heater by 1.4 seconds, which is why the loop overshoots."
- **What I'd do differently.** This is the one I skip most often and the one I learn the most from.

## The side effect

Writing for an audience changes what I build. If I know I have to explain a choice in a paragraph,
I make better choices — not because the audience judges me, but because a decision that can't be
explained in a paragraph is usually a decision I don't understand yet.

That's the real argument. The write-up isn't documentation of the work. It's the step where the
work gets finished.
