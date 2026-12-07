---
title: Homelab Ops
summary: Two hosts, a charter, and a repo where the lab's truth lives — run so that nothing important is down without me knowing and nothing important is unrecoverable.
status: building
year: 2026
role: Owner, architecture
stack: [debian, docker, pfsense, tailscale, restic, proxmox]
featured: false
draft: false
---

I run a small homelab: an old MacBook Pro running Debian as the primary server, a Raspberry Pi 4 as
the secondary, and a Netgate 1100 running pfSense at the edge. It hosts my photo library, an
automation instance, a Forgejo server, DNS for the whole house, and the sync layer between my
machines.

The usual failure mode for a homelab is that it becomes a pile of services nobody remembers
configuring. This project is the antidote: a repo that holds what exists, what's broken, how to fix
it, and what was decided — and a written charter that defines what "done" means.

## The problem

A homelab is easy to build and hard to *keep*. Every service is one forgotten config file away from
a silent outage, and every one-off fix is knowledge that lives only in my head until it doesn't.

The specific thing that scared me was backups. Everyone has backups. Almost nobody has tested one,
and the difference between those two states is the entire value of having backups at all.

## What I built

**A charter.** A real one — mission, owned hosts with hardware and OS, principles, operating
rhythm, and an explicit out-of-scope list. The mission is not "more services." It's: nothing
important is down without us knowing, nothing important is unrecoverable, and I stop doing the same
manual chore twice.

**A split between policy and procedure.** The charter and an autonomy document say what may be done
without approval; destructive operations, network and DNS changes, anything exposed to the internet,
and spend all wait. Runbooks are one file per recurring chore, and a routine executes them.

**Inventory as source of truth.** Hosts, services, where each config lives, and the known gaps.
The rule that makes it work is the one that's hardest to follow: *update the inventory in the same
commit as the change.* An undocumented change is treated as a bug in the repo.

**Decisions as files.** One file per decision worth remembering — why the Pi's access is shaped the
way it is, what the backup destination is and what's in scope, what the monthly budget is. When I
come back in six months and re-argue a settled question, the file ends the argument.

## The hard part

The monthly restore proof. Once a month, runbook `03-backup-verify.md` restores one backup for real,
because that's the only check that proves backups exist.

The first one came back clean on the specific items and damning on the conclusion:

- The Immich Postgres dump (53.3 MiB) restored into a throwaway container in **26.9 seconds**, exit
  zero, with 1,533 asset rows against 1,543 live — consistent with eight days of new uploads. The
  dump is intact.
- The gzip companion decompressed, and its SHA-256 matched the plain file.
- The n8n SQLite backup passed `PRAGMA integrity_check`.
- And the verdict was still **`NO BACKUP`**, because `restic` was installed, the systems units
  existed, and neither timer had ever run. Both were disabled. The service had no invocation record
  since boot.

Then the part that actually matters: the Immich photo library — 16 GB, uploads tree around 24 GB —
has **no copy anywhere**. The database dump carries the catalogue, not the pixels. Restoring it
gives you 1,533 rows pointing at files that exist on exactly one disk, in the same failure domain
as the live data. If `/dev/sda2` dies, the photos are gone.

It's still unresolved. The write path returns `403 storage_cap_exceeded` at 10.28 GiB, and raising
the cap is a standing human decision I parked deliberately. The repo records it as the
highest-severity open risk rather than letting it fade into "sorted."

## What this changed

Restoring something is now the definition of a backup, not the presence of a passing job. A green
checkmark means the job ran, not that the data comes back — and the gap between those two facts is
where homelabs quietly lose people's photos.

Every claim in the repo now carries how it was checked and when. "I think Caddy handles TLS" isn't a
finding. "Read the config, here's the line" is.

## Status

Active. Four recurring chores are automated. The open risks are written down with severities
instead of being remembered. One known live defect (TLS on the photo server failing in a renewal
loop) is tracked as a defect rather than living as a vague annoyance.
