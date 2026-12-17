---
title: "I rebuilt my server's file tree so an agent can find things"
summary: "Everything I create on my server now lives in a numbered ~/atlas/ tree with a README per area and one map. Moving the files was easy; the hidden references were the real project."
date: 2026-12-16
tags: ["agents", "homelab", "systems", "build-log"]
draft: false
---

My home directory was organized by accident. Projects, scripts, agent output and backups went wherever they were first written, and the only index was my memory of making the mess. I could find things. An agent dropped into `/home/jack` with no history could only guess.

So I rebuilt the tree around one rule: if Jack or an agent creates it, it goes in `~/atlas/`. Nothing loose in the home directory.

## The new layout

```text
~/atlas/
├── 00-inbox/       unfiled arrivals, emptied weekly
├── 10-projects/    one directory per project = one git repo
├── 20-automation/  n8n workflow sources
├── 30-life/        working files that don't belong in Obsidian
├── 40-research/    dated research reports
├── 50-tools/       small scripts not on PATH
├── 70-archive/     cold storage, read only
└── 80-backups/     Hermes rotation + snapshots
```

Numbers are bands, not a sequence. 60 and 90 are empty on purpose, so a new area takes the next free number instead of forcing a renumber of everything below it.

Each area has a `README.md` that says what belongs, what never does, and how to name things: lowercase kebab-case, date in front when order matters, no `final` or `old`. One map at `~/AGENTS.md` covers the rest of the machine — Hermes, Codex, Claude Code and OpenCode all pick up that filename.

## What I left where it was

A few directories stay at the top level because something outside the agent depends on the exact path: `~/.hermes` (gateway, cron, state), `~/vaults` (Syncthing), `~/homelab-ops` (the restic source list), `~/immich` and `~/hindsight` (Docker compose uses absolute paths), `~/Sync`, `~/bin`, `/opt/stacks`. The map names what pins each one. A tidy tree that breaks the backup script is not tidy.

## Moving files was the easy part

The references were the project.

- Nine scripts in the automation folder had `/home/jack/n8n-work` hardcoded.
- Eight skills named old paths. So did three files in the homelab repo.
- The nightly backup script wrote to the old backup folder.
- Two Hermes project registrations pointed at the old project root.
- Memory still described the old layout, which means every new session would have started with the wrong picture.

None of that fails loudly. A script writes to a folder nobody reads, or the next session files a new note in the old place and the pile starts growing again. The move wasn't done until a grep over the skills, the atlas tree and the homelab repo came back clean, the backup script ran and verified, and a fresh session could describe the layout from the map alone. The health check after: **0 fail, 0 warn** across 12 checks.

I also removed an MCP server that was adding 274 unused tool schemas to every session. Not a file move, but the same audit: dead weight you stop paying context for.

## What I'd keep

- **The map is the product.** A tree without a map is a pile with subfolders.
- **Write the migration record first** — old path, new path, rollback, date — in `70-archive/migrations/`.
- **Pinned paths are not clutter.** If something outside the agent depends on a path, say so in the map. If nothing does, move it.
- **The test is not whether it looks tidy.** It's whether a session that has never seen the box knows where to write.

The open question is whether the numbers survive contact. 60 and 90 are empty now; the first real test is needing a new area in six months and not wanting to renumber anything. And the rules only hold if every session reads the map — nothing enforces "create under atlas" except the next agent deciding to.
