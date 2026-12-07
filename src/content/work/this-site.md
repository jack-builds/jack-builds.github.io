---
title: This site
summary: A hand-built Astro site with strict content schemas, so publishing is dropping a file in a folder and nothing broken can ever reach production.
status: shipped
year: 2026
role: Design + build
stack: [astro, tailwind, typescript]
repo: https://github.com/jack-builds/jack-builds.github.io
featured: true
draft: false
---

This site is a portfolio, but it's also a small engineering problem: how do you make publishing
so frictionless that you actually do it, while making it impossible to publish something broken?

The failure mode I designed against is the one I'd already lived. My first version had a build
that failed silently on a missing frontmatter field. The site kept serving a four-month-old
deploy, and I didn't notice, because nothing ever told me. A portfolio that lies about being
up to date is worse than no portfolio.

## The problem

Three requirements, in priority order:

1. **Adding a project must take under a minute.** If it takes longer, I won't do it.
2. **A mistake must fail the build, not the page.** Typos in frontmatter, missing alt text,
   oversized summaries — these should break CI with a readable message.
3. **Nothing ships without being readable.** Accessibility and link previews are requirements,
   not a phase-two cleanup.

## What I built

**Astro with content collections.** Two collections — `work` for long write-ups, `notes` for
shorter logs — each with a strict Zod schema. Adding a project is creating one markdown file in
`src/content/work/`. The route, the card, the sort order, the RSS entry, and the sitemap all
follow from the file existing.

**A schema that enforces quality.** `summary` is capped at 200 characters because it doubles as
the meta description. `cover` requires `coverAlt` via a `.refine()` — you cannot ship an image
without alt text, because the build stops.

**A scaffolding command.** `npm run new` asks what kind of entry it is and a title, then writes
the file with valid frontmatter, derives the slug, and creates the matching image directory.

**Drafts as a first-class state.** `draft: true` excludes an entry from the build entirely, so
half-finished work can live in the repo without ever being public.

**One design system.** Every colour is a CSS custom property with a light and dark value, and
every text-on-background pair is verified to clear WCAG AA. No hardcoded hex values in components.

## The hard part

The interesting constraint was making the site *maintainable by a 15-year-old with five hours a
week*, which rules out almost everything clever.

That killed the CMS (another service to keep alive), killed the dynamic Open Graph image
generator (a build-time font pipeline that breaks in CI), and killed client-side routing (a
JavaScript dependency for pages that are entirely static). What's left is markdown, a schema, and
a build step that fails loudly — which is exactly right for the size of the problem.

The one place I accepted complexity is the light/dark theme, because a flash of the wrong
background on load is a real bug and fixing it requires a blocking inline script before paint.

## What I'd do differently

I'd write the schema first, before any component. The temptation is to build the visual layer and
backfill validation later; instead the schema should define what a project *is*, and the
components should render whatever the schema allows.
