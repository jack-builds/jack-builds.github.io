# jack-builds.github.io

Personal site. Astro + hand-written CSS, fully static, deployed to GitHub Pages from `main`.

The design goal is boring in the best way: **adding a project should take under a minute, and
nothing broken should ever reach production.**

---

## Add a project

```bash
npm run new work
```

It asks for a title and a one-sentence summary, then creates
`src/content/work/<slug>.md` with valid frontmatter and a matching image folder.

Then:

1. Write the body (four sections — see the template below).
2. Set `draft: false` when it's ready.
3. `npm run dev` to preview at http://localhost:4321
4. `npm run build` to check it — this is what CI runs.
5. `git add -A && git commit -m "Add <project>" && git push`

Entries are created as **drafts**, so nothing goes public until you say so.

### Add a short note

```bash
npm run new note
```

Same flow, lands in `src/content/notes/`.

---

## The frontmatter contract

The schema in `src/content.config.ts` is strict on purpose. A typo fails the build with a
readable error instead of shipping a broken page.

```yaml
---
title: Coffee Lab                        # required, max 80 chars
summary: One sentence, max 200 chars.    # required — also used as the meta description
status: building                         # shipped | building | paused | archived
year: 2026                               # required, drives sorting
role: Design + build                     # optional
stack: [esp32, kicad]                    # optional, shown as tags
repo: https://github.com/...             # optional
demo: https://...                        # optional
cover: ../../assets/work/coffeelab/cover.jpg   # optional
coverAlt: A machine on a bench           # REQUIRED if cover is set
featured: true                           # optional, pins to the homepage
draft: false                             # true = excluded from the build entirely
---
```

Notes use `date`, `location`, and `tags` instead of `status`/`year`.

### Body structure for projects

1. **The problem** — what didn't exist, or what annoyed you.
2. **What I built** — the concrete system.
3. **The hard part** — the one decision that was actually difficult. This is the section that
   makes the write-up worth reading.
4. **Status** — where it is now, honestly.

---

## Images

Drop files in `src/assets/work/<slug>/` and reference them relatively from the markdown file:

```yaml
cover: ../../assets/work/coffeelab/cover.jpg
```

Astro optimises and serves them at the right size automatically. Inline images in the body work
the same way, with normal markdown:

```md
![A caption](../../assets/work/coffeelab/bench.jpg)
```

---

## Commands

| Command | What it does |
| --- | --- |
| `npm run new` | scaffold a project or note |
| `npm run dev` | local dev server, hot reload |
| `npm run build` | type-check + build to `dist/` |
| `npm run preview` | serve the built output |
| `npm run check` | type-check only |
| `npm run test:site` | build, then run the site checks in `scripts/check-site.mjs` |

---

## Where things live

```
src/
├── consts.ts              site title, email, nav, GitHub URL — edit these first
├── data/status.ts         the "Now" panel on the homepage + /now page
├── content.config.ts      the schema. The single source of truth for what a post is.
├── content/
│   ├── work/              project write-ups      -> /work/<slug>/
│   └── notes/             short notes            -> /notes/<slug>/
├── lib/content.ts         sorting, filtering, date formatting
├── styles/global.css      design tokens, layout, prose styles
├── components/            nav, footer, rows, filter, head
├── layouts/               BaseLayout (chrome) + PostLayout (article)
└── pages/                 routes
```

**Design tokens** are CSS custom properties at the top of `src/styles/global.css`. Change
`--accent` in one place and the whole site follows. Every text/background pair currently clears
WCAG AA — check the ratio before changing a colour used for body copy.

---

## Design

The site is a hand-written workbench log: **square corners**, **serif body copy**, **monospace
chrome**, one-pixel rules, and amber as the only accent. Dark is the default; `data-theme="light"`
switches to the aged-paper palette. No Tailwind, no webfonts, no shadows or gradients.

`node scripts/check-site.mjs final` protects the look — it fails if old utility classes or
removed components creep back in.

---

## Auto-posting (the agent)

Hermes can publish to this site without Jack writing the post. Two layers:

1. **In-session** — the Hermes skill `site-publisher` runs at the end of any session that did
   project work or produced a blog-worthy conversation: it writes the post, runs the publisher,
   and checks the live URL.
2. **Nightly sweep** — the cron job "Site autopost" (20:30 daily, workdir this repo) runs
   `scripts/autopost-digest.py` over recent Hermes sessions, project git activity, and what the
   site already covers, then publishes up to two missed topics. It stays silent when there is
   nothing worth posting.

```bash
# manual publish (agent or human)
node scripts/publish.mjs --spec post.json --json       # write → build → commit → push → verify live
node scripts/publish.mjs --spec post.json --dry-run    # validate the spec only
node scripts/publish.mjs --spec post.json --update     # revise an existing entry (same slug/URL)
node scripts/publish.mjs --spec post.json --no-push    # write + build only
python3 scripts/autopost-digest.py --since-hours 30    # the digest the nightly job reads
```

- Every agent-published post is recorded in `scripts/autopost/ledger.json` (sources + date) and
  lands as its own commit, so reverting one post is `git revert <commit>`.
- The schema still guards the deploy: the publisher runs `npm run build` locally and CI runs it
  again; a bad entry blocks publishing instead of shipping.
- Pause the nightly job: `hermes cron pause "Site autopost"`. Remove it:
  `hermes cron remove "Site autopost"`.

## Publishing

Push to `main`. GitHub Actions runs `npm ci` then `npm run build`, and only deploys if that
passes. A failed build leaves the previous deploy live — check the Actions tab if a change doesn't
appear.

First-time setup on a new machine:

```bash
git clone https://github.com/jack-builds/jack-builds.github.io
cd jack-builds.github.io
npm install
npm run dev
```

---

## Regenerating the social card

`public/og.png` is the image that appears when the site is shared. It's generated, not drawn by
hand:

```bash
python3 scripts/make_og.py    # needs Pillow
```

Requires `/usr/share/fonts/truetype/dejavu/` (present on Debian/Ubuntu). Edit the copy in the script
if the tagline changes.
