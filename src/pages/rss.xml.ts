import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNotes } from '../lib/content';
import { SITE } from '../consts';

export async function GET(context: APIContext) {
  const notes = await getNotes();

  return rss({
    title: `${SITE.title} — Notes`,
    description: 'Trip logs, build logs, and dead ends.',
    site: context.site ?? SITE.url,
    items: notes.map((note) => ({
      title: note.data.title,
      description: note.data.summary,
      pubDate: note.data.date,
      link: `/notes/${note.id}/`,
    })),
    customData: '<language>en-us</language>',
  });
}
