---
title: "My new server was blocked on SSDs I don't need yet"
summary: "I wanted one agent per family member on a Raspberry Pi. The Pi was wrong and the real blocker is isolation. My ZimaBoard can run Proxmox today on the 32GB eMMC it already has."
date: 2026-12-19
tags: ["ai", "agents", "homelab", "systems"]
draft: false
---

I pitched an idea: put an agent for everyone in my household on my Raspberry Pi, make the Pi the agent machine, build custom software on top so everyone in the house gets their own assistant. The answer was that most of what I thought I'd have to build already exists, and the Pi is the wrong machine.

## What already exists, and what doesn't

One gateway already serves many profiles. Each profile gets its own config, keys, memory, sessions, skills, cron and gateway state, and per-person memory is a config line — each profile points `bank_id` at its own bank in Hindsight. "An agent for each person" is `hermes profile create`.

The part that actually needs building is isolation, and that's the awkward part. On a host install, agents run as the same OS user with the real home directory. Profiles separate Hermes data by `HERMES_HOME`, not by Unix permissions. Any agent with terminal access can read another person's memory and sessions. Handing that to my family is handing everyone a key to everyone else's stuff. That's the real project. I skipped the Pi plan.

## The box I already own

I own a ZimaBoard 2 832 firewall kit that I plan to make the main server — Proxmox underneath, less load on the Mac server. The only thing I thought was holding me back: I hadn't bought 2.5" SSDs, because they're absurdly expensive right now.

The machine: N150, 8GB soldered LPDDR5x, 32GB eMMC, two 2.5GbE ports onboard plus a 4-port I226 card in the PCIe slot, two powered SATA ports, fanless, around 6W idle. Similar CPU class to the 2013 i7 in the Mac server at a fraction of the power. Better than the Mac for this job.

And I was blocked on the wrong thing.

## The drives aren't the blocker

Proxmox installs on the 32GB eMMC today for $0. It takes 8–10GB, leaving about 20GB for a few LXC containers and ISOs. Tight. Also enough to answer the actual question: does running services on this box lighten the Mac server at all? The only things that could need buying are a USB stick for the ISO and a miniDP→HDMI adapter, since the board only has mini DisplayPort. The test is free. The drives are not.

One rule: no VM disk images on the eMMC. Reviewers flag eMMC as the write-wear weak spot for a Proxmox host. Containers and ISOs, fine. A VM that writes all day, no.

## The prices were real

SATA SSDs are up: 480GB around $87, 960GB around $135; 500GB NVMe around $95, 1TB around $190. So buy drives never, buy one drive later when a specific service needs somewhere to live. Start on eMMC, move one service over, measure.

## What I'm doing

Install Proxmox on the eMMC, move one service to the ZimaBoard, and see whether the Mac server stops working so hard. No purchases yet. The isolation work for family profiles is a separate project, and it's the one with real substance in it.

The pattern I keep hitting: the thing I think is blocking me is a purchase I haven't made, when the step that's actually blocking me is a test I can run with what's already in the closet. Wrong machine, wrong blocker. The real work is isolation, not hardware.
