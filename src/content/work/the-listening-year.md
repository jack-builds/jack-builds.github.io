---
title: The Listening Year
summary: A reference shelf of 51 albums in 12 chapters — what each record is for, the one thing to listen for, and the tracks to start with.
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

A shelf of records, each with the reason it's there. Every album carries a one-line **listen for** —
the fiddle answering the vocal, the bass being the lead, the drummer playing almost nothing — which
is the part I was missing when I was just streaming.

- 51 albums across 12 chapters, each chapter one month and one argument
- Searchable, and each card opens to the reason, the listen-for line and three tracks to start with
- A note box per album, saved in the browser, so what I actually noticed doesn't evaporate
- Nothing to keep up with: no dates to fall behind on, no streak, no inbox

**It started as a daily plan, and that was the mistake.** Version one was 371 dated entries with a
task a day, a done button and a streak. It was accurate and I stopped opening it inside a week,
because a system that asks something of you every single day has to compete with everything else you
do every single day. The second version keeps the good part — the ordering and the listen-for lines —
and drops the obligation. It's a reference you consult, not a program you follow.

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

It runs entirely in the browser. Notes live in local storage — no account, no database, nothing sent
anywhere, and an export button because that also means they can disappear if I clear the browser.

Two earlier attempts are worth recording. The first was an automation instance that emailed me a plan
each morning; it worked, and I stopped reading it. The second was the daily version of this page, with
dates, a done button and a streak. Same failure, slower: something that asks for a decision every day
has to win against everything else I do that day.

What survived both attempts is the part with no obligation attached — the ordering, the reasons, and
the listen-for lines. That's the whole thesis now: a reference you consult beats a program you
follow.

The direction, the albums I keep, and the rules are mine — the code and the copy were drafted with
Hermes, the agent I run on my homelab, and then edited down.

## Try it

The plan is public: **[jack-builds.github.io/listening](https://jack-builds.github.io/listening/)**.
Your notes stay in your browser, so it works as a blank template if you want to run the same year —
or fork the repo and replace the album list with your own.
