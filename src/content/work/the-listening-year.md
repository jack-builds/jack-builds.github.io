---
title: The Listening Year
summary: A dated, one-album-a-week listening plan — 51 records across 12 chapters, one small task a day, and a page that records what I actually heard.
status: building
year: 2026
role: Design, rules, and the plan
stack: [astro, javascript, github-pages, localstorage]
demo: https://jack-builds.github.io/listening/
repo: https://github.com/jack-builds/jack-builds.github.io
featured: true
draft: false
---

I listen to a lot of music and own very little of it. Out of 4,418 tracks in a year of streaming
history, 58% were played exactly once, and 405 of them carried two-thirds of the listening. That is
not a taste problem. It is a retention problem: I was hearing records, not learning them.

So the constraint for 2027 is not "listen to more." It is: **one album a week, heard properly, and
one decision a week about what survives it.**

## What it is

A page with a date on it. Open it any day and it tells you exactly one thing to listen to, with the
reason attached — and a single line telling you what to listen *for* in that album, which is the part
I was missing. Everything else is quiet.

- 371 dated entries starting 14 December 2026, running a full year
- 51 albums across 12 chapters, each chapter one month and one argument
- Seven task types on rotation, so no two consecutive days ask the same thing of my attention
- Every album carries a "listen for" line — the fiddle answering the vocal, the bass being the lead,
  the drummer playing almost nothing
- Saturday is the whole record front to back. That is the only listen that counts as the album;
  Monday to Friday is preparation for it

The chapters exist because my taste was narrower than I thought. Red dirt took 42% of my listening in
2026 after being 0% in 2025, and three other things I claim to love fell to around 2%. So the year is
built as twelve arguments, one per month: the Texas songwriters that red dirt came from, the
acoustic-surf years I burned out on, reggae as a rhythm section rather than a mood, bluegrass,
narrative songwriters, modern country that passes the band test, and four records from outside the
English-speaking world.

## The rules behind the plan

The plan is generated, not hand-written, so the dates can never drift from the calendar. A Python
script holds the albums and the chapter arguments and emits both the JSON the page reads and a
printable master list. Editing the plan means editing two lists and re-running it.

Three rules decide what gets in:

1. **Band before voice.** Everything here has a rhythm section that could play the song without the
   singer. It is the one filter that survived contact with my own skip data — I skip solo
   singer-songwriters at twice the rate I skip bands, in every genre.
2. **The 2013 line, tested rather than assumed.** I believed modern country was dead to me. One
   chapter is built entirely of post-2013 records that prove the cutoff is about production and
   posture, not the year — and one week is a country record from 2024 that sounds like 1994.
3. **A known comparison for every album.** Wednesday is always the same task: play the new thing,
   then something I already love, and name one thing each does better. Taste is a set of comparisons
   you can defend, not a mood.

## What's honest about it

It runs entirely in the browser. Notes, check-ins, and the songs I keep live in local storage — no
account, no database, nothing sent anywhere, and an export button because that also means it can
disappear if I clear the browser.

The first attempt at this was an automation instance that emailed me a plan each morning. It worked,
and I stopped reading it. A daily email is something you receive; a page with your own notes on it is
something you use. The second version records what I said rather than telling me what to do, and that
turned out to be the difference between a system I looked at and one I actually open.

The direction, the albums I keep, and the rules are mine — the code and the copy were drafted with
Hermes, the agent I run on my homelab, and then edited down.

## Try it

The plan is public: **[jack-builds.github.io/listening](https://jack-builds.github.io/listening/)**.
Your notes stay in your browser, so it works as a blank template if you want to run the same year —
or fork the repo and replace the album list with your own.
