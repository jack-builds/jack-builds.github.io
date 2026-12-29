---
title: "This site"
summary: "A hand-built Astro site with strict content schemas and a plain hand-written stylesheet, so publishing is dropping a file in a folder and nothing broken can reach production."
status: shipped
year: 2026
role: "Design + build"
stack: ["astro", "typescript", "hand-written-css"]
repo: "https://github.com/jack-builds/jack-builds.github.io"
featured: true
draft: false
---

This site is a portfolio, but it's also a small engineering problem: how do you make publishing so frictionless that you actually do it, while making it impossible to publish something broken?

The failure mode I designed against is the one I'd already lived. My first version had a build that failed silently on a missing frontmatter field. The site kept serving a four-month-old deploy, and I didn't notice, because nothing ever told me. A portfolio that lies about being up to date is worse than no portfolio.

## The problem

Three requirements, in priority order:

1. **Adding a project must take under a minute.** If it takes longer, I won't do it.
2. **A mistake must fail the build, not the page.** Typos in frontmatter, missing alt text, oversized summaries — these should break CI with a readable message.
3. **Nothing ships without being readable.** Accessibility and link previews are requirements, not a phase-two cleanup.

## What I built

**Astro with content collections.** Two collections — `work` for long write-ups, `notes` for shorter logs — each with a strict Zod schema. Adding a project is creating one markdown file in `src/content/work/`. The route, the row, the sort order, the RSS entry, and the sitemap all follow from the file existing.

**A schema that enforces quality.** `summary` is capped at 200 characters because it doubles as the meta description. `cover` requires `coverAlt` via a `.refine()` — you cannot ship an image without alt text, because the build stops.

**A scaffolding command.** `npm run new` asks what kind of entry it is and a title, then writes the file with valid frontmatter, derives the slug, and creates the matching image directory.

**Drafts as a first-class state.** `draft: true` excludes an entry from the build entirely, so half-finished work can live in the repo without ever being public.

**One hand-written stylesheet.** 328 lines of plain CSS in `src/styles/global.css` holding the design tokens, layout and prose styles. Square corners, serif body copy, monospace chrome, one amber accent, dark by default with an aged-paper light theme. No Tailwind, no webfonts, no shadows or gradients. Every text-on-background pair is checked against WCAG AA before it goes in.

**Site checks.** `scripts/check-site.mjs` runs after the build (`npm run test:site`) and asserts 19 things about the built output: every public route exists, no built page or sitemap entry links to a removed route, Tailwind and Inter haven't crept back into the dependencies, and no banned utility class has returned to any `.astro` or `.css` file.

## The hard part

The interesting constraint was making the site *maintainable by a 15-year-old with five hours a week*, which rules out almost everything clever.

That killed the CMS (another service to keep alive), killed the dynamic Open Graph image generator (a build-time font pipeline that breaks in CI), and killed client-side routing (a JavaScript dependency for pages that are entirely static). It also killed the CSS framework: when I changed the visual direction, the fastest route was deleting Tailwind and the webfont rather than overriding them, and the whole look now fits in one readable file. What's left is markdown, a schema, and a build step that fails loudly — which is exactly right for the size of the problem.

The one place I accepted complexity is the light/dark theme, because a flash of the wrong background on load is a real bug and fixing it requires a blocking inline script before paint.

## Status

Live at jack-builds.github.io, deployed from `main` by GitHub Actions. The content schemas run in CI on every push. The 19 design checks run locally through `npm run test:site` and are not yet wired into the workflow — that's the next fix, since a check that only runs when I remember to run it is the same silent failure the rebuild was supposed to kill.

## What I'd do differently

I'd write the schema first, before any component. The temptation is to build the visual layer and backfill validation later; instead the schema should define what a project *is*, and the components should render whatever the schema allows. I'd also add the design checks to CI in the same commit that added them, instead of leaving them as a command I have to remember.
