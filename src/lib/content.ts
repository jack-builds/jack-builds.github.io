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

/**
 * Unique tag vocabulary across a set of entries, ordered by how often each one
 * appears (then alphabetically). Frequency ordering matters: the filter bar
 * shows only the top few, so the most useful tags have to come first.
 */
export function collectTags(entries: { data: { stack?: string[]; tags?: string[] } }[]) {
  const counts = new Map<string, number>();
  for (const e of entries) {
    for (const t of e.data.stack ?? e.data.tags ?? []) {
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag]) => tag);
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
