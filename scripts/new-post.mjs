#!/usr/bin/env node
/**
 * Scaffolds a new content entry with valid frontmatter.
 *
 *   npm run new                     interactive
 *   npm run new work "Coffee Lab"
 *   npm run new note "Trip 2027"
 *
 * Entries are created as drafts, so nothing lands on the live site until you
 * flip `draft: true` to `draft: false`.
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const COLLECTIONS = {
  work: { dir: 'src/content/work', label: 'project write-up (/work)' },
  note: { dir: 'src/content/notes', label: 'short note (/notes)' },
};

function slugify(input) {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
}

function yaml(value) {
  // Quote only when needed, escape internal quotes.
  if (/^[\w\s.,:;!?()'-]*$/.test(value) && !/^[-?:]/.test(value) && !value.includes(': ')) {
    return value;
  }
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function workTemplate({ title, summary }) {
  return `---
title: ${yaml(title)}
summary: ${yaml(summary)}
status: building        # shipped | building | paused | archived
year: ${new Date().getFullYear()}
stack: []
featured: false
draft: true
---

## The problem

What didn't exist, or what annoyed you. Two or three sentences.

## What I built

The concrete system. Add a photo or diagram once you have one.

## The hard part

The one technical decision that was actually difficult. This is the section that makes the
write-up worth reading.

## Status

Where it is right now, honestly.
`;
}

function noteTemplate({ title, summary }) {
  return `---
title: ${yaml(title)}
summary: ${yaml(summary)}
date: ${today()}
tags: []
draft: true
---

Write the note here.
`;
}

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  let [, , kindArg, ...titleParts] = process.argv;

  const rl = createInterface({ input: stdin, output: stdout });
  const ask = async (q, fallback = '') => {
    const a = (await rl.question(q)).trim();
    return a || fallback;
  };

  try {
    if (!kindArg) {
      stdout.write('\nWhat are you adding?\n  1) project write-up  (work)\n  2) short note        (note)\n');
      const pick = await ask('Choice [1/2]: ', '1');
      kindArg = pick === '2' || pick.toLowerCase() === 'note' ? 'note' : 'work';
    }

    const kind = kindArg === 'note' || kindArg === 'notes' ? 'note' : 'work';
    const conf = COLLECTIONS[kind];

    if (!conf) {
      console.error(`\nUnknown type "${kindArg}". Use "work" or "note".`);
      process.exit(1);
    }

    const title = (titleParts.join(' ') || (await ask('Title: '))).trim();
    if (!title) {
      console.error('\nA title is required.');
      process.exit(1);
    }

    const summary = (
      await ask(
        kind === 'work'
          ? 'One-sentence summary (shows on the card, max 200 chars):\n> '
          : 'One-sentence summary (max 200 chars):\n> ',
      )
    ).trim();

    if (summary.length > 200) {
      console.error(`\nSummary is ${summary.length} chars; the schema caps it at 200.`);
      process.exit(1);
    }
    if (summary.length < 10) {
      console.error('\nSummary must be at least 10 characters.');
      process.exit(1);
    }

    const slug = slugify(title);
    if (!slug) {
      console.error('\nCould not derive a filename from that title.');
      process.exit(1);
    }

    const file = path.join(ROOT, conf.dir, `${slug}.md`);
    if (await exists(file)) {
      console.error(`\n${path.relative(ROOT, file)} already exists. Pick a different title.`);
      process.exit(1);
    }

    const body =
      kind === 'work' ? workTemplate({ title, summary }) : noteTemplate({ title, summary });

    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body, 'utf8');

    // Matching image folder, so covers have an obvious home.
    const imgDir = path.join(ROOT, 'src/assets', kind === 'work' ? 'work' : 'notes', slug);
    await mkdir(imgDir, { recursive: true });
    await writeFile(path.join(imgDir, '.gitkeep'), '');

    console.log(`
  Created  ${path.relative(ROOT, file)}
  Images   ${path.relative(ROOT, imgDir)}/

  It's a draft, so it won't appear on the site yet.

  Next:
    1. Write the body.
    2. Drop a cover image into that folder (optional):
         cover: ../../assets/${kind === 'work' ? 'work' : 'notes'}/${slug}/cover.jpg
         coverAlt: Describe the image
    3. Set draft: false
    4. npm run dev      # preview at http://localhost:4321
    5. npm run build    # catches frontmatter and type errors
`);
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
