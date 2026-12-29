---
title: "I replaced Tailwind with one hand-written stylesheet"
summary: "I wanted the site to feel like a small corner of the early internet, so I dropped Tailwind and Inter, deleted the Listening Year, and wrote 19 checks to keep it that way."
date: 2026-12-24
tags: ["astro", "build-log"]
draft: false
---

I rebuilt this site two weeks ago and it worked. Strict frontmatter, a build that fails on mistakes, notes that publish without me touching code. I just didn't like how it looked.

What I wanted was a small corner of the early internet: a techy workbench log, serif body copy, mono labels, square one-pixel rules. Terminal-adjacent without pretending to be a terminal. Not a template. And the Listening Year page could go.

## I deleted more than I added

- **The Listening Year is gone.** The `/listening/` route, its work page, `plan.json`, `plan.md`, the year-plan data, the generator script, its test script, the nav item, and both package scripts. `/listening/` is a 404 now.
- **Tailwind and Inter are gone.** `package.json` is Astro, three integrations, TypeScript and `@astrojs/check`. No CSS framework, no webfonts.
- **Cards are gone.** Notes and projects are ruled rows now, so `NoteCard` and `WorkCard` became `NoteRow` and `WorkRow`.

What's left is one hand-written stylesheet: 328 lines with the design tokens at the top.

## The look, specifically

Dark is the default: `#0d100e` background, `#d8dfd2` ink, one amber accent. Light mode is `#f2eee3`, closer to aged paper than white. Square corners, serif article text, monospace chrome, no shadows, no gradients.

The nav is no longer sticky and no longer blurs. That was the part I had to talk myself into removing — the floating chrome was the one thing making the site feel like an app instead of a page.

## Then I made the look testable

Last time the fix was putting `astro check` in CI so a type error fails the build. This time I wrote `scripts/check-site.mjs`, which runs after the build via `npm run test:site`. Nineteen checks, nearly all of them against `dist/` instead of my good intentions:

- no built page or sitemap entry links to a removed route
- Tailwind, its Vite plugin, its typography plugin, and Inter can't come back into `package.json`
- banned classes fail the build: `rounded-xl`, `shadow-`, `bg-gradient`, `backdrop-blur`, `space-y-`, `prose-neutral` and a few more
- every public route actually gets built
- `og.png` exists and the social card script still uses the new background

It passes 19/19. That's the whole point of writing it: I didn't want to trust my memory three weeks from now.

## Handing it to subagents

The checks were already green before the restyle started, so two subagents could rewrite pages and the social card in parallel while I integrated. When their output came back, the test run told me whether it still matched the design instead of me squinting at diffs.

## The gap I know about

The checks only run when I run them. CI runs `npm run build`, and `build` is `astro check && astro build` — it does not run `test:site`. So a class check can fail on my machine and the deploy still goes green. That's the exact failure mode this whole site was rebuilt to avoid, and I haven't wired it into the workflow yet.

Also, no test can tell me whether it looks good. Nineteen passes mean the old design can't quietly grow back. The taste part is still on me.
