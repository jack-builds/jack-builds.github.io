import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

/**
 * Two content collections.
 *
 *   work  -> long-form project write-ups        (/work/[slug])
 *   notes -> shorter field notes / build logs   (/notes/[slug])
 *
 * Adding a file to the right folder is the entire publishing process.
 * `npm run new` scaffolds one with valid frontmatter.
 *
 * The schema is deliberately strict: a typo in frontmatter fails the build
 * with a readable error instead of shipping something broken.
 */

const status = z.enum(['shipped', 'building', 'paused', 'archived']);

const work = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(2).max(80),
        /** One sentence. Shown on cards and in link previews. */
        summary: z.string().min(10).max(200),
        status,
        /** Year the work started. Drives sorting and the timeline. */
        year: z.number().int().min(2015).max(2100),
        /** What you actually did on it, if not "everything". */
        role: z.string().max(80).optional(),
        stack: z.array(z.string()).default([]),
        repo: z.url().optional(),
        demo: z.url().optional(),
        cover: image().optional(),
        /** Required whenever a cover exists — enforced below. */
        coverAlt: z.string().max(160).optional(),
        featured: z.boolean().default(false),
        /** Drafts are excluded from the build entirely. */
        draft: z.boolean().default(false),
      })
      .refine((d) => !d.cover || Boolean(d.coverAlt), {
        message: 'coverAlt is required when cover is set (accessibility)',
        path: ['coverAlt'],
      }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(2).max(90),
        summary: z.string().min(10).max(200),
        date: z.coerce.date(),
        /** Free-text place, e.g. "Bubbs Creek, Kings Canyon". */
        location: z.string().max(80).optional(),
        tags: z.array(z.string()).default([]),
        cover: image().optional(),
        coverAlt: z.string().max(160).optional(),
        draft: z.boolean().default(false),
      })
      .refine((d) => !d.cover || Boolean(d.coverAlt), {
        message: 'coverAlt is required when cover is set (accessibility)',
        path: ['coverAlt'],
      }),
});

export const collections = { work, notes };
