import { getCollection, type CollectionEntry } from 'astro:content';

export type Work = CollectionEntry<'work'>;
export type Note = CollectionEntry<'notes'>;

/** Published work, newest first, pinned items first. */
export async function getWork(): Promise<Work[]> {
  const entries = await getCollection('work', ({ data }) => !data.draft);
  return entries.sort((a, b) => {
    if (a.data.featured !== b.data.featured) return a.data.featured ? -1 : 1;
    return b.data.year - a.data.year || a.data.title.localeCompare(b.data.title);
  });
}

/** Published notes, newest first. */
export async function getNotes(): Promise<Note[]> {
  const entries = await getCollection('notes', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getFeaturedWork(limit = 3): Promise<Work[]> {
  const all = await getWork();
  const featured = all.filter((w) => w.data.featured);
  return (featured.length ? featured : all).slice(0, limit);
}

/** Unique stack/tag vocabulary across a set of entries, alphabetised. */
export function collectTags(entries: { data: { stack?: string[]; tags?: string[] } }[]) {
  const set = new Set<string>();
  for (const e of entries) {
    for (const t of e.data.stack ?? e.data.tags ?? []) set.add(t);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Rough reading time from rendered markdown. ~200 wpm. */
export function readingTime(body: string | undefined): string {
  const words = body?.trim().split(/\s+/).length ?? 0;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}
