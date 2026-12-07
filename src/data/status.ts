/**
 * The "currently" panel on the homepage and the body of /now.
 * Edit this file when your focus changes — nothing else reads it.
 */

export const NOW_UPDATED = '2026-12-07';

export const NOW_ITEMS = [
  {
    label: 'Building',
    value: 'Coffee Lab — from-scratch pour-over machine (ESP32-S3 + Raspberry Pi 4)',
    href: '/work/',
  },
  {
    label: 'Learning',
    value: 'PCB design in KiCad, and enough control theory to hold a brew temperature steady',
    href: null,
  },
  {
    label: 'Reading',
    value: 'Whatever I can find on thermal mass and PID tuning',
    href: null,
  },
  {
    label: 'Outside',
    value: 'Planning the 2027 Sierra season — Bubbs Creek into Vidette Meadow is the opener',
    href: null,
  },
] as const;

export const NOW_HEADLINE = 'Coffee Lab hardware bring-up';
