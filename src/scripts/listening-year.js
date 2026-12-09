import * as L from '../lib/plan.js';

const KEY = 'listening-year.v2';
const el = (id) => document.getElementById(id);

/** Fetched so the page stays small and the data gets cached separately. */
let SHELF = [];
try {
  const res = await fetch('/plan.json', { cache: 'force-cache' });
  if (!res.ok) throw new Error(`plan.json ${res.status}`);
  SHELF = L.albumShelf(await res.json());
} catch (err) {
  el('guide').innerHTML =
    `<p class="text-sm text-muted">Could not load the guide (${L.esc(String(err.message || err))}). ` +
    `The plain-text version is at <a class="text-accent underline" href="/plan.md">/plan.md</a>.</p>`;
  throw err;
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { notes: p.notes || {} };
    }
  } catch (e) {}
  return { notes: {} };
}

let saveT;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }, 250);
}

/** Chapter -> albums, preserving plan order. */
function shelfByChapter() {
  const out = [];
  for (const a of SHELF) {
    let ch = out.find((c) => c.name === a.chapter);
    if (!ch) { ch = { name: a.chapter, albums: [] }; out.push(ch); }
    ch.albums.push(a);
  }
  return out;
}

function albumCard(a) {
  const note = state.notes[a.key] || '';
  const hasNote = Boolean(note.trim());
  return `
  <details class="border-t border-line" data-key="${L.esc(a.key)}">
    <summary class="flex cursor-pointer list-none items-baseline justify-between gap-4 py-4">
      <span class="min-w-0">
        <span class="block truncate text-[15.5px] font-medium">${L.esc(a.album)}</span>
        <span class="mt-0.5 block truncate text-[13px] text-muted">${L.esc(a.artist)} · ${a.year}</span>
      </span>
      <span class="label shrink-0 ${hasNote ? 'text-accent' : 'text-faint'}">${hasNote ? 'noted' : 'open'}</span>
    </summary>

    <div class="pb-6">
      <p class="text-[14px] leading-relaxed text-muted">${L.esc(a.why)}</p>

      <div class="mt-4 border-l-2 border-accent py-1 pl-4">
        <p class="label">Listen for</p>
        <p class="mt-1 text-[14px] leading-relaxed">${L.esc(a.listen)}</p>
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        ${(a.tracks || []).map((t) => `<a class="chip" href="${L.spotify(a.artist + ' ' + t)}" target="_blank" rel="noopener">${L.esc(t)}</a>`).join('')}
        <a class="chip chip-accent" href="${L.spotify(a.artist + ' ' + a.album)}" target="_blank" rel="noopener">Open album ↗</a>
      </div>

      <label class="label mt-5 block">What I noticed</label>
      <textarea data-note="${L.esc(a.key)}" rows="3" class="input mt-2 w-full resize-y"
        placeholder="One line is enough. It only has to be true.">${L.esc(note)}</textarea>
    </div>
  </details>`;
}

function renderGuide() {
  const q = (el('q')?.value || '').trim();
  let shown = 0;

  const html = shelfByChapter().map((g) => {
    const albums = g.albums.filter((a) => L.matches(a, q));
    shown += albums.length;
    if (!albums.length) return '';
    const thesis = g.albums.find((a) => a.thesis)?.thesis || '';
    return `
      <section class="mb-10">
        <div class="flex items-baseline justify-between gap-4">
          <h2 class="text-[12px] uppercase tracking-[0.14em] text-faint">${L.esc(g.name)}</h2>
          <span class="label">${albums.length}</span>
        </div>
        ${thesis ? `<p class="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted">${L.esc(thesis)}</p>` : ''}
        <div class="mt-3 border-b border-line">${albums.map(albumCard).join('')}</div>
      </section>`;
  }).join('');

  el('guide').innerHTML = html || `<p class="text-sm text-muted">Nothing matches “${L.esc(q)}”.</p>`;
  el('count').textContent = q ? `${shown} of ${SHELF.length}` : `${SHELF.length} albums`;
  bindNotes();
}

function bindNotes() {
  document.querySelectorAll('[data-note]').forEach((ta) => {
    let t = 0;
    ta.oninput = () => {
      const key = ta.getAttribute('data-note');
      state.notes[key] = ta.value;
      clearTimeout(t);
      t = setTimeout(() => {
        save();
        const badge = ta.closest('details')?.querySelector('summary .label');
        if (badge) {
          const on = Boolean(ta.value.trim());
          badge.textContent = on ? 'noted' : 'open';
          badge.classList.toggle('text-accent', on);
          badge.classList.toggle('text-faint', !on);
        }
      }, 400);
    };
  });
}

let searchT;
el('q').oninput = () => {
  clearTimeout(searchT);
  searchT = setTimeout(renderGuide, 120);
};

el('btn-export').onclick = () => {
  const blob = new Blob([JSON.stringify({ v: 2, exported: new Date().toISOString(), ...state }, null, 2)], {
    type: 'application/json',
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `listening-notes-${L.iso(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  el('io-note').textContent = 'Backup downloaded.';
};

el('btn-import').onclick = () => el('file').click();
el('file').onchange = async () => {
  const f = el('file').files?.[0];
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data || typeof data.notes !== 'object') throw new Error('That file is not a notes export.');
    state = { notes: data.notes };
    save();
    renderGuide();
    el('io-note').textContent = 'Restored.';
  } catch (err) {
    el('io-note').textContent = String(err.message || err);
  }
};

el('btn-reset').onclick = () => {
  if (!confirm('Erase every note on this device?')) return;
  state = { notes: {} };
  save();
  renderGuide();
  el('io-note').textContent = 'Erased.';
};

renderGuide();
