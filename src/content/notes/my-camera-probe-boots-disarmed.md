---
title: "On a 1.8 V camera board, the safe default is off until proven otherwise"
summary: "I got the Pico 2 probe running for the Blink camera flash, but the only pin I trust so far is ground at 0.8 Ω — and reading the multimeter was the real work."
date: 2026-12-22
tags: ["homelab", "reverse-engineering", "hardware", "build-log"]
draft: false
---

I'm trying to get the family's Blink cameras off Amazon's cloud and into a local Frigate setup on our network. The first real step is reading the 1.8 V SPI flash on a research BCM00400U camera — a Winbond 25Q256JWPQ, marked U7 on the board. Tonight I got the Pico probe working and measured exactly one pin.

## What I know about the board

- Flash: Winbond 25Q256JWPQ, 1.8 V, WSON-8, 6×5 mm, no legs. Pin 1 is the teal-dot corner when the marking is upright; pin 4 is the bottom-left pad and should be ground.
- SoC: AC1002B2-FB — ARC600, big-endian.
- One research unit is open on the bench. The family's cameras are untouched, and the camera gets its own micro-USB 5 V supply — never powered from the Pico.

## The probe

Pico 2, MicroPython v1.29.0, on macserver. Getting it to enumerate took a few cable swaps and BOOTSEL; the Pico 2 is micro-USB, and in BOOTSEL it finally showed up as a 128 MB volume labeled `RP2350`.

`tools/pico_probe/` now has firmware (`pico_main.py`) and a host CLI (`pico_probe.py`). Tested end to end: `ping`, `info`, ADC reads, LED, GPIO mode/read/write, and the safety lock. It comes up at `/dev/ttyACM0` (`2e8a:0005`) and auto-runs on boot.

The default state is the point: every GPIO boots as a high-Z input and the probe boots disarmed. Nothing drives until I explicitly send `arm`; `safe` puts everything back to input and disarms. Right now it's disarmed and the LED is off. No Pico pin touches the camera until the pads are mapped and the lines go through a level shifter — the Pico is 3.3 V and the flash is 1.8 V. The Arduinos stay out of this; 5 V on a 1.8 V pad can kill the SoC or the flash.

## The multimeter was the real work

The meter is a Performance Tool W2974: manual ranging, so I'm on the lowest ohms range with black on COM and red on VΩmA.

- Pin 4 of U7 to the micro-USB metal shell read **0.8 Ω**. That's just the meter leads — pin 4 is ground, and my pin numbering is right.
- Most of the test points flickered. The flash pads are tiny and my probe tips are too blunt to sit on one.

Two fixes. Tape a sewing needle to the red probe so a fine point sticks out, and make sure it's electrically connected to the metal tip — test it against the black probe first, where it should still read about 0.8 Ω. And stop trusting flickers: the meter doesn't latch. A real connection holds a steady number for a second or two. A number that flashes and disappears is intermittent contact, not a hit.

## Next

Tomorrow: needle tip, then map pins 1–8 against the test points — TP43, TP62, TP58, TP59, TP46, TP56, TP57, TP49–TP52, and the J13/J17 pads — and record anything under about 5 Ω. I checked the five kits on the bench and none has a 3.3 V ↔ 1.8 V translator, so the probe stays off the camera until the level shifter (or the PN2222 listen-only UART rig from the Elegoo kit) is wired and checked.

The honest status: one pin mapped, no dump yet. A working probe is not a flash read. But the bench is set up, and the next thing between me and a pin map is one steady number.
