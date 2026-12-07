---
title: Coffee Lab
summary: A from-scratch, open-source pour-over machine — ESP32 for the hardware, a Pi 4 for the interface, and a modular backplane so nothing gets thrown away.
status: building
year: 2026
stack: [esp32, raspberry-pi, kicad, 3d-printing, c++]
featured: true
draft: false
---

Coffee Lab started as "I should build my own coffee maker" and turned into a project that spans
coffee, electronics, programming, 3D printing, CAD, PCB design, and automation. The goal is not
just good coffee — it's a machine that is as interesting to use as the coffee is to drink.

## The problem

Every consumer espresso and pour-over machine is a sealed box. When a solenoid dies in year four,
you throw the machine away. When the firmware decides not to support a feature you want, you wait
for a company that has no incentive to add it.

I wanted the opposite: a machine I can open, understand completely, and repair or upgrade
individually for the next decade. Clear enclosure, wood and aluminum construction, visible tubing.
Nothing hidden.

## What I'm building

A roughly two-foot-tall machine with four layers:

**Mechanical** — NEMA 17 stepper driving a 3D-printed peristaltic pump, a custom brew chamber, and
a water reservoir made from a SIMAX 1 L GL45 laboratory bottle (borosilicate, threaded neck,
standardized caps — a much better answer than a printed tank).

**Sensing** — a PT1000 RTD through a MAX31865 amplifier for brew temperature, and a Mavin NA151
load cell through an HX711 for the scale under the cup. Both feed the controller, which is what
actually stops the shot.

**Compute** — an ESP32-S3 controls the machine in real time. A Raspberry Pi 4 8 GB handles the
touchscreen, the local web interface, camera monitoring, and eventually local AI for shot
feedback. They talk over UART.

**Electrical** — a modular backplane instead of one giant board. Separate modules for power,
motion, sensors, AUX, and expansion, so a dead driver means replacing one card rather than the
whole machine. Designed in KiCad, fabricated through JLCPCB once the design stops changing daily.

## The hard part

The peristaltic pump is the interesting problem, and it's where the build is currently sitting.

A peristaltic pump is beautifully clean — the water never touches the mechanism, so there's
nothing to sanitize and nothing to corrode. But flow rate depends on tube wall thickness, roller
geometry, and back pressure, and it's *pulsatile*: it delivers water in discrete slugs rather than
a stream. For pour-over, the pulse is visible as uneven extraction. The fix is either a compliant
element downstream, or closing the loop on the scale and letting the controller compensate.

That pushes the problem into the temperature loop, which is where I expect the real difficulty:
a small thermal mass heats fast, and my sensor is slower than the heater. A PT1000 in a steel
sheath has a time constant of a second or more. So by the time the controller sees "too hot,"
it already overshot. That's a genuinely hard control problem and it's why I want the ESP32
handling the loop locally instead of round-tripping to the Pi over UART.

I don't have clean answers to either yet. That's the point.

## First milestone

Version 0.1 does not need to be beautiful. It needs to complete the chain:

> Reservoir → pump → temperature control → brew chamber → coffee

with the ESP32 closing the loops and the sensors providing feedback.

The milestone that matters is simple and unforgiving: **make a real cup of coffee with a machine
I built myself.** Everything else — the touchscreen, the camera, automated cleaning, the app,
local AI — comes after that.

## Long-term

I want this to end up genuinely open source: schematics, firmware, CAD, and a bill of materials
that another person can actually build from. Possibly kits, possibly nothing. But the schematic
files should be public either way, because that's the version of this project that's worth
something to anyone but me.
