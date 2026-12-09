/**
 * The Listening Year — pure logic.
 *
 * Kept free of DOM access so it can be unit-tested in Node. The page script
 * imports these; nothing here touches window, document or localStorage.
 */

export const START = '2026-12-14';
export const DAYS = 365;

/** Local-date ISO (YYYY-MM-DD). Never use toISOString() — it shifts by timezone. */
export function iso(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(isoStr, n) {
  const [y, m, d] = isoStr.split('-').map(Number);
  const t = new Date(y, m - 1, d + n);
  return iso(t);
}

export function prettyDate(isoStr, opts = { weekday: 'long', month: 'long', day: 'numeric' }) {
  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', opts);
}

export function daysBetween(a, b) {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

/** Index of the entry for this date, or -1. */
export function indexFor(plan, isoStr) {
  return plan.findIndex((e) => e.date === isoStr);
}

/**
 * What the page should show for a date.
 * status: 'today' (a real day of the plan) | 'setup' | 'before' | 'after'
 */
export function resolve(plan, isoStr) {
  const i = indexFor(plan, isoStr);
  if (i >= 0) {
    const day = plan[i];
    return { i, day, status: day.n === 0 ? 'setup' : 'today' };
  }
  if (isoStr < plan[0].date) return { i: 0, day: plan[0], status: 'before' };
  return { i: plan.length - 1, day: plan[plan.length - 1], status: 'after' };
}

export function progress(plan, done, isoStr) {
  const total = plan.filter((e) => e.n > 0).length;
  const finished = plan.filter((e) => e.n > 0 && done[e.date]).length;
  const cur = resolve(plan, isoStr).day;
  const week = plan.filter((e) => e.week === cur.week && e.week > 0);
  return {
    total,
    finished,
    pct: total ? Math.round((finished / total) * 100) : 0,
    dayNumber: cur.n,
    weekDone: week.filter((e) => done[e.date]).length,
    weekTotal: week.length,
  };
}

/** Consecutive completed days, counting back from the most recent plan day <= today. */
export function streak(plan, done, isoStr) {
  const past = plan.filter((e) => e.date <= isoStr && e.n > 0);
  let n = 0;
  for (let k = past.length - 1; k >= 0; k--) {
    if (done[past[k].date]) n++;
    else break;
  }
  return n;
}

export function spotify(q) {
  return 'https://open.spotify.com/search/' + encodeURIComponent(q);
}

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Chapter -> weeks -> days. Used by the plan tab. */
export function chapters(plan) {
  const out = [];
  let cur = null;
  for (const e of plan) {
    if (e.n === 0) continue;
    if (!cur || cur.name !== e.chapter) {
      cur = { name: e.chapter, thesis: '', weeks: [] };
      out.push(cur);
    }
    if (e.thesis) cur.thesis = e.thesis;
    let w = cur.weeks.find((x) => x.week === e.week);
    if (!w) {
      w = { week: e.week, album: e.album, days: [] };
      cur.weeks.push(w);
    }
    w.days.push(e);
  }
  return out;
}

/** Everything the export needs, with the plan version stamped in. */
export function exportPayload(state) {
  return JSON.stringify({ v: 1, exported: new Date().toISOString(), ...state }, null, 2);
}

export function importPayload(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || typeof data.done !== 'object') {
    throw new Error('That file is not a Listening Year export.');
  }
  return {
    done: data.done || {},
    notes: data.notes || {},
    kept: data.kept || {},
  };
}

/** The album shelf: one entry per record, in play order, with the chapter it belongs to. */
export function albumShelf(plan) {
  const seen = new Map();
  for (const e of plan) {
    if (!e.album) continue;
    const key = e.album.artist + '|' + e.album.album;
    const hit = seen.get(key);
    if (!hit) {
      seen.set(key, { key, chapter: e.chapter, week: e.week, date: e.date, ...e.album });
    } else if (e.date < hit.date) {
      hit.date = e.date;
    }
  }
  return [...seen.values()];
}

/** Does this album match a free-text query? Searches everything a reader would type. */
export function matches(album, q) {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  const hay = [album.artist, album.album, album.year, album.chapter, album.why, album.listen,
    ...(album.tracks || [])].join(' ').toLowerCase();
  return s.split(/\s+/).every((word) => hay.includes(word));
}
