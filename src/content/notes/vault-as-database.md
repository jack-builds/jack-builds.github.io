---
title: The vault is a database, not a folder tree
summary: Splitting reference from record from view — and why every list in the vault is a query instead of something I maintain by hand.
date: 2026-12-04
tags: [obsidian, systems, notes]
draft: false
---

My first notes vault was a mess, and the mess had one cause: I was mixing three different kinds of
information in the same place and expecting one structure to serve all of them.

The rebuild separates them.

## Three layers

**Reference — the places.** One note per real thing: a peak, a pass, a lake. Every note of the same
type has the same fields on top, which is what makes the vault queryable rather than just
searchable. Elevation, coordinates, region, whether I want to go, priority, whether I've been,
first visit, last visit, visit count, and a 1–10 rating of how good it actually was.

**Record — the log.** One note per trip. The dated, human half: what happened, weather, who came,
what went wrong. This is the part worth reading in thirty years, and it's deliberately unstructured
because a trip log that fits a schema isn't a trip log.

**Views — the lists.** The bucket list, the logbook and the home page contain **no data at all**.
They embed saved queries. A list you maintain by hand rots; a list that's a query can't. Add a trip
note and it appears in the logbook automatically, with the mileage and gain totals recalculated.

## The rules that earned their place

**Filenames are the ID.** `[[Mount Rainier]]` is the note. Renaming is expensive because the sync
copy on the other machine can't follow a link rename the way the editor can.

**No folder per feature type.** I don't have a `Lakes/` folder and a `Peaks/` folder, because that
forces you to decide what something is at the moment you create it, then search for it later when
you were wrong. Type is a property. The views group by it.

**Reference and objective are different things.** A route, a thru-hike, "see a wolverine" — those
aren't points in the world, so they don't live with the places. Same priority scale, different
note type, different folder.

**Numbers in frontmatter are bare.** `7020`, not `7,020` and not `"19.17"`. A comma or a quote
turns the field into text and the totals silently ignore it. This one bit me and produced a logbook
that under-counted by exactly the rows I'd formatted nicely.

**Nothing is deleted, things are archived.** Cheap, and it means an abandoned plan doesn't have to
be justified as a deletion.

## The part that makes it a system

Templates are routed by folder, not invoked from a command palette. Creating a note inside the trip
folder gives you a trip template; inside places, it asks whether it's a peak, a pass or a lake and
fills in the right shape.

And logging a trip runs a stamp: it walks every place the trip lists and updates `visited`,
`last_visit`, and `visits` on those notes — asking before it writes anything. So the passport
stamps are never something I remember to update. The trip log is the source of truth for *when*;
the place notes are the source of truth for *what*; the stamp keeps them from disagreeing.

## Why this matters more than the tool

The design principle transfers. Any time a collection of notes starts rotting, the question isn't
"what better app" — it's which of the three layers the failing note actually belongs to. Reference
that changes slowly, records that are written once, and views that must never be hand-maintained
all need different rules, and putting them in one folder is what makes a vault feel like clutter
instead of a library.
