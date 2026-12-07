---
title: Client-App Monitoring
summary: A reporting product for small web agencies. The report is the product — the monitoring is just the engine that fills it in.
status: building
year: 2026
role: Product, spec, build
stack: [nextjs, typescript, postgres, playwright, stripe]
featured: true
draft: false
---

Agencies sell "website care plans" and then have to justify the retainer every month. Most of them
answer with a green dashboard and a shrug. This is a tool that turns the evidence into a document
their client actually opens.

## The problem

I started with the obvious product: uptime monitoring for agencies. Add a URL, get a status page,
sell it cheaper than the incumbents.

That's a business I can't win. The category is already priced at the floor — WP Umbrella at
$2.19/site, Tracefox at $3.80, Oh Dear at $5.50 with ten times the features. Per-site pricing is a
comparison my product loses by default, no matter how good it looks.

The reframe came from asking what the agency is actually short of. Not monitoring — they can get
that free. What they're short of is a monthly artefact that proves the retainer earned its keep.
Monitoring is the engine. **The branded report is the product.**

## What I'm building

A single-page report, per client, per month, that an agency sends under their own logo. It carries
the technical state of the site — uptime, certificate, DNS, broken links, page speed, a visual diff
of the homepage — laid out so a non-technical client understands it.

The six checks are the easy half. The half that matters is the agency's own work log: what we did
this month, why, what we caught before it broke. Nothing in the product infers that. It's typed in
by the agency, pre-filled from a template, and it's the only section no competitor can generate.

That's the whole moat, stated plainly: **a competitor's report is the monitor's view of the site.**
Mine is the agency's view of their own month, with the monitor's data as evidence.

Pricing reflects it — $79/month flat, up to 30 client sites, unlimited reports. Eleven customers
clears $900/month. Infrastructure at zero customers is under $10/month, which is why the project can
sit idle for a month without bleeding.

## The hard part

Two decisions carried most of the weight.

**The PDF is rendered from HTML by the same browser that takes the screenshots.** No PDF library,
no `wkhtmltopdf`, no layout DSL. The report is a web page that happens to print. That one choice
means the design lives in CSS, which means iterating on the report is an evening in a browser
rather than a fight with a rendering engine I don't control. For a product whose entire
differentiation is that the output looks good, this is the decision that makes the thesis buildable
by one person.

**The do-not-build list.** v1 is five screens: add a site, clients list, client detail, report
preview, public share link. Everything else is banned in writing — no log ingestion, no APM, no
chat, no Slack integration, no client logins, no team seats, no multi-region probes, no uptime
history beyond 90 days. Each of those is a real feature, and each one turns four weeks into four
months. Writing them down as *explicitly not v1* is what keeps the scope from drifting politely
into oblivion.

## Status

Specified, not built. The v1 spec is committed — data model, check cadence, the eight conditions
that count as done — and there's a design partner lined up: a small agency that already does this
manually, offering 60 days free in exchange for weekly feedback on the report itself.

The honest risk: a technically strong agency can script Uptime Kuma in a weekend. The defence isn't
features, it's that the report is something they'd be embarrassed to have made themselves.

The kill criterion is written down before launch, which is the part most people skip: 300 outreach
messages with fewer than 8 replies or zero trials means the channel is wrong, not the product. Stop
and reassess instead of building more features.
