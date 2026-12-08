/**
 * Single source of truth for site-wide facts.
 * Change these here and they update everywhere (nav, footer, SEO, RSS).
 */

export const SITE = {
  title: 'Jack Warkentin',
  tagline: 'I build things and document how they work.',
  description:
    'Hardware, web systems, and infrastructure — designed, built, and written up in detail.',
  url: 'https://jack-builds.github.io',
  author: 'Jack Warkentin',
  locale: 'en_US',
  email: 'jackslab11@proton.me',
  github: 'https://github.com/jack-builds',
} as const;

export const NAV = [
  { label: 'Work', href: '/work/' },
  { label: 'Listening', href: '/listening/' },
  { label: 'Notes', href: '/notes/' },
  { label: 'About', href: '/about/' },
  { label: 'Now', href: '/now/' },
] as const;

/**
 * Status vocabulary for projects. Keep in sync with the `status` enum in
 * src/content.config.ts — that file is the validator, this is the display copy.
 */
export const STATUS_LABEL: Record<string, string> = {
  shipped: 'Shipped',
  building: 'In progress',
  paused: 'Paused',
  archived: 'Archived',
};
