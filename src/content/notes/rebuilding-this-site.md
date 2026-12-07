---
title: Rebuilding this site from scratch
summary: The old site had been serving a four-month-old build. Here's what was actually broken, and why the rebuild is a schema problem before it's a design problem.
date: 2026-12-07
tags: [astro, build-log]
draft: false
---

I deleted everything and started over. Not because the design was bad — because the site had been
quietly dead for four months and I never noticed.

## How it broke

The last commit added frontmatter to a project file, but left out `date`, which my content schema
required. The build failed. GitHub Actions stopped deploying. And the live site kept serving the
last successful build, which contained exactly one project.

Nothing warned me. No email, no badge on the repo, no failing status I was looking at. A green
checkmark once is not a monitoring strategy. Four months of invisible drift is the result.

## What else was wrong

Once I started looking, the rest was worse than the build failure:

- **The typography plugin was never registered.** Every project page used `prose` classes that
  compiled to nothing. The long-form body was completely unstyled — a wall of unstyled defaults
  below a nicely designed header.
- **No meta description, no Open Graph tags.** Every link I'd ever shared rendered as a bare URL.
- **The same `<title>` on every page.**
- **A search box that did nothing.** It was an `<input>` with a placeholder and no handler. Same
  for the tag pills — pure decoration.
- **Two content config files**, one of which was silently ignored. Editing the wrong one would
  have produced exactly zero errors and exactly zero effect.
- **Contrast that failed WCAG AA** on the exact text colour I'd used for all secondary copy.

Every one of those is a *silent* failure. Nothing crashed. The site looked fine.

## The conclusion

The problem wasn't the design or the framework. It was that nothing in the pipeline was checking
anything.

So the rebuild is mostly a validation project wearing a design project's clothes:

- Strict content schemas — a missing field fails the build with a readable error
- `astro check` in CI, so type errors are build failures
- Alt text enforced by the schema, not by my memory
- Controls removed unless they exist. No placeholder UI.
- Colour pairs verified against WCAG AA before they're added, not audited after

The design got better as a side effect. But if the build can't fail, the design doesn't matter.
