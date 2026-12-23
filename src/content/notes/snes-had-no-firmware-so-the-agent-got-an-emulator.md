---
title: "My SNES has no firmware to hack, so I built the agent an emulator harness"
summary: "No cartridge reader, no Game Genie, no 62-pin slot. So I built the software half first: an emulator harness where the agent drops a homebrew game's heart rate from 255 to 24."
date: 2026-12-22
tags: ["ai", "agents", "reverse-engineering", "snes", "build-log"]
draft: false
---

I borrowed a SNES from my grandparents for the break to do a reverse-engineering project with my agent. Then I got home and hit the wall: I don't have a cartridge reader, I don't have a Game Genie, and I'm not buying either right now.

The SNES can't save me either. It has no firmware, no OS, no USB, no filesystem. The cartridge is the software. There's no "gain access to the console and make it scrape the carts" path — the console has no way to read a cart and send it out, and no way to load a ROM from the internet.

## The wall is a connector

The cartridge edge is the bus: 24 address lines, 8 data lines, four control lines, power and ground. That's about 40 wires onto 62 pads at 2.5 mm pitch, on both sides of a 1.2 mm board. Alligator clips bridge neighbors, 0.1-inch headers don't line up. A Game Genie or a dead SNES would donate the female slot. I have neither. So the hardware half waits on a part I don't have.

## So I built the software half

`snes-re-agent` lives at `~/atlas/10-projects/snes-re-agent`. It's a Python CLI in front of MesenCE 2.2.1's headless Lua test runner, with the emulator, Xvfb, SDL and audio libraries all under `tools/mesen/` — no system install.

Four commands:

- `doctor` — checks the emulator, the ROM, and its CRC32.
- `run-lua` — runs any Lua task in `tasks/` against a ROM.
- `demo` — runs the Super Boss Gaiden patch and captures evidence.
- `report` — turns an artifact directory into `report.md`.

`lua/lib.lua` handles WRAM reads and writes, scripted controller input, and screenshots. Every run writes before/after JSON and PNGs.

## The demo

The ROM is **Super Boss Gaiden v1.2b** — a free homebrew game, not a commercial one. 524,288 bytes, CRC32 `2b2857f0`, verified by `doctor`.

The demo boots through the disclaimer, title and intro on scripted input, reaches the heart-rate HUD, then:

- **Frame 3000:** `heart_1` at `$7E07C1` reads 255, `heart_2` at `$7E07C3` reads 0.
- **Frame 3030:** writes 24 to `heart_1` — the heart-rate bar visibly drops.
- **Frame 3060:** both bytes read 255, the read-back confirms it, and the run exits 0.

The report puts the three screenshots next to the values. Unit tests pass; the two Mesen integration tests only run when `MESEN_BIN` is set.

## What this is not

It doesn't touch a console. The SNES stays stock. It's not a cartridge dumper, and there are no commercial ROMs in the repo. It's the agent harness: boot, find a value in memory, change it, prove it happened, write it down.

An emulator gave me more access than a USB port would have — full RAM, frame control, state injection, screenshots. On the real SNES none of that is exposed. But the goal I actually want is still gated on a 62-pin connector: running a patched game from my own cartridge dump on the real hardware. Until that part shows up, at least the agent side is real.
