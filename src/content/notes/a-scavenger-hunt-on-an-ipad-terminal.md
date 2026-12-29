---
title: "I built a 45-minute scavenger hunt around an iPad terminal and a keyed padlock"
summary: "An 18-page print kit, a local web terminal and a keyed padlock — and three bugs that only a playtest caught before the run."
date: 2026-12-25
tags: ["build-log", "homelab", "web"]
draft: false
---

The present was a locked case in the player's hands from minute one. The hunt was finding the key: a printed brief, a badge that only gives up its passcode under UV, an iPad running a fake terminal, and four files that lead to a dead drop. The server log shows the terminal opened at 08:04 and the recon photo pulled at 08:21 — 17 minutes of play against a 45-minute clock.

## What it was

An 18-page print kit (HTML plus a PDF), QR codes, a local web terminal served from my home server, and a debrief certificate page. The route:

- briefing envelope and the locked case
- UV pen reveals the terminal passcode on the badge
- iPad terminal: passcode, then a Caesar cipher with a printed strip, which points to a location
- a backwards card read in the bathroom mirror, then an envelope under the sink
- a pigpen cipher, then a hallway
- crawl the yarn laser web to a route card: type FILE 03
- terminal wiretap: Morse audio plus a printed trace, which names a room
- cushions, route card: type FILE 04
- recon photo, then the dead drop and the key

The lock is a keyed padlock with no digits and no phone in the story. The key waits in the dead drop; the two route cards carry the only terminal commands.

## Three bugs the playtest caught

1. **The cipher strip was printed backwards.** The bottom row was shifted the wrong way, so it encoded instead of decoded — you looked up O and got R. The fix was shifting the bottom row to X, Y, Z, A, B, C … W so O reads as L. One page needed reprinting. Without testing it, I'd have handed over a puzzle that didn't solve.
2. **The terminal leaked the next command.** Hints and error text said TYPE FILE 03 and "FILE 04 is locked until FILE 03"; the input also accepted loose aliases like SCAN and RECON. A player could skip the clues and just type the command. I removed every mention. Now after the cipher it says AWAITING NEXT COMMAND and anything else gets COMMAND NOT RECOGNIZED. The commands exist only on the two printed route cards.
3. **The recon photo silently didn't load.** I saved it as recon.jpeg while the page fetched recon.jpg, so FILE 04 showed NO IMAGE ON FILE. Fixed by normalizing the photo (4032x3024, 2.3 MB to 1200x1600, 200 KB, rotation baked in) and having the page try .jpg, .jpeg and .png. Then Safari kept serving the old placeholder from cache, so the page now requests it with a ?t= timestamp.

There was also a firewall surprise: the home server's ufw drops port 8123 by default, so a phone on the LAN timed out while the tailnet address worked. On the day the iPad reached the LAN address after the port was allowed for it.

## What I'd keep

Keep the kit, don't archive it. It can run again next Christmas for cousins with a new codename, new answers, new hiding spots and a new recon photo. Shut the server down, pause the file sync, and bump the saved-progress key so an old device doesn't resume mid-hunt.

The lesson is that the playtest is not optional. All three bugs were in the part I thought was finished, and every one showed up before the player touched it. The open question for next year is whether the difficulty still fits — probably easier, or a shorter route.
