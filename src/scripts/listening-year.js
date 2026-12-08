import * as L from '../lib/plan.js';

const KEY = 'listening-year.v1';
const el = (id) => document.getElementById(id);

/** Plan is fetched so the page itself stays small and the data gets cached. */
let PLAN = [];
try {
  const res = await fetch('/plan.json', { cache: 'force-cache' });
  if (!res.ok) throw new Error(`plan.json ${res.status}`);
  PLAN = await res.json();
} catch (err) {
  el('panel-today').innerHTML =
    `<p class="text-sm text-muted">Could not load the plan (${L.esc(String(err.message || err))}). ` +
    `The plain-text master list is at <a class="text-accent underline" href="/plan.md">/plan.md</a>.</p>`;
  throw err;
}

let state = load();
let viewing = L.iso(new Date());
let currentPanel = 'today';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { done: p.done || {}, notes: p.notes || {}, kept: p.kept || {} };
    }
  } catch (e) {}
  return { done: {}, notes: {}, kept: {} };
}

let saveT;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }, 250);
}

function stats() {
  const p = L.progress(PLAN, state.done, viewing);
  const kept = Object.values(state.kept).reduce((a, b) => a + b.length, 0);
  const parts = [];

  if (p.dayNumber === 0) {
    const days = L.daysBetween(viewing, PLAN.find((d) => d.n === 1).date);
    parts.push('Setup week');
    parts.push(days > 0 ? `Day 1 in ${days} day${days === 1 ? '' : 's'}` : 'Day 1 is today');
  } else {
    parts.push(`Day ${p.dayNumber} of 365`);
    if (p.weekTotal) parts.push(`Week ${p.weekDone}/${p.weekTotal}`);
  }
  parts.push(`${L.streak(PLAN, state.done, L.iso(new Date()))} day streak`);
  parts.push(`${kept} kept`);
  el('stat-line').textContent = parts.join('  ·  ');
  el('bar').style.width = `${p.pct}%`;
}

function dayCard() {
  const { day, status } = L.resolve(PLAN, viewing);
  const isToday = viewing === L.iso(new Date());
  const done = Boolean(state.done[day.date]);
  const note = state.notes[day.date] || '';
  const kept = state.kept[day.date] || [];
  const alb = day.album;

  const notice =
    status === 'before' ? `<p class="mb-6 rounded-md border border-line bg-elev p-3 text-[13px] text-muted">The plan starts ${L.prettyDate(PLAN[0].date, { month: 'long', day: 'numeric' })}. This is day one.</p>`
    : status === 'after' ? `<p class="mb-6 rounded-md border border-line bg-elev p-3 text-[13px] text-muted">The year is over. Nothing left to schedule — read the log.</p>`
    : '';

  const albumRow = alb ? `
    <div class="mt-6 border-t border-line pt-5">
      <div class="flex flex-wrap items-baseline gap-x-2">
        <span class="text-[15px] font-medium">${L.esc(alb.album)}</span>
        <span class="text-[13px] text-muted">${L.esc(alb.artist)} · ${alb.year}</span>
      </div>
      <p class="mt-2 text-[13.5px] leading-relaxed text-muted">${L.esc(alb.why)}</p>
      <div class="mt-4 flex flex-wrap gap-2">
        ${alb.tracks.map((t) => `<a class="chip" href="${L.spotify(alb.artist + ' ' + t)}" target="_blank" rel="noopener">${L.esc(t)}</a>`).join('')}
        <a class="chip chip-accent" href="${L.spotify(alb.artist + ' ' + alb.album)}" target="_blank" rel="noopener">Open album ↗</a>
      </div>
    </div>` : '';

  return `
    ${notice}
    <div class="flex items-center justify-between gap-3">
      <p class="label">${L.prettyDate(day.date)}${isToday ? ' · today' : ''}</p>
      <span class="rounded-full border border-line px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] text-faint">${L.esc(day.kind)}${day.mins ? ` · ${day.mins} min` : ''}</span>
    </div>
    <h2 class="mt-3 text-2xl font-medium tracking-[-0.02em] sm:text-[28px]">${L.esc(day.title)}</h2>
    <p class="mt-3 text-[15px] leading-relaxed text-muted">${L.esc(day.body)}</p>
    ${day.listen ? `<div class="mt-5 border-l-2 border-accent py-1 pl-4">
      <p class="label">Listen for</p>
      <p class="mt-1.5 text-[14.5px] leading-relaxed">${L.esc(day.listen)}</p>
    </div>` : ''}
    ${albumRow}

    <div class="mt-8 flex flex-wrap items-center gap-3">
      <button id="btn-done" class="btn ${done ? 'btn-on' : ''}" aria-pressed="${done}">
        ${done ? '✓ Done' : 'Mark done'}
      </button>
      <button class="btn btn-quiet" data-nav="-1">← Yesterday</button>
      <button class="btn btn-quiet" data-nav="1">Tomorrow →</button>
      ${isToday ? '' : '<button class="btn btn-quiet" data-nav="today">Jump to today</button>'}
    </div>

    ${day.kind === 'Decide' ? `
    <div class="mt-8 border-t border-line pt-5">
      <p class="label">What you kept from this album</p>
      <div class="mt-3 flex gap-2">
        <input id="keep-input" class="input flex-1" placeholder="Song names, comma separated — or blank for none" />
        <button id="keep-add" class="btn">Save</button>
      </div>
      ${kept.length ? `<div class="mt-3 flex flex-wrap gap-2">${kept.map((k, i) => `<button class="chip chip-rm" data-rm="${i}">${L.esc(k)} ×</button>`).join('')}</div>` : ''}
    </div>` : ''}

    <div class="mt-8 border-t border-line pt-5">
      <label for="note" class="label">What I noticed</label>
      <textarea id="note" rows="4" class="input mt-3 w-full resize-y" placeholder="One line is enough. It only has to be true.">${L.esc(note)}</textarea>
      <p id="note-state" class="mt-2 h-4 text-xs text-faint">${note ? 'Saved' : ''}</p>
    </div>`;
}

function weeksView(ch) {
  return ch.weeks.map((w) => `
    <div class="mt-4">
      <div class="flex items-baseline justify-between gap-3">
        <p class="text-[13px] text-muted">${w.album ? `${L.esc(w.album.artist)} — <span class="text-fg">${L.esc(w.album.album)}</span>` : 'Audit'}</p>
        <span class="label shrink-0">W${w.week}</span>
      </div>
      <ul class="mt-2 divide-y divide-line border-t border-line">
        ${w.days.map((d) => `
          <li>
            <button data-go="${d.date}" class="flex w-full items-center gap-3 py-2 text-left text-[13.5px]">
              <span class="w-4 shrink-0 text-center text-[11px] ${state.done[d.date] ? 'text-accent' : 'text-faint'}">${state.done[d.date] ? '✓' : '·'}</span>
              <span class="w-9 shrink-0 text-[11px] uppercase tracking-wide text-faint">${d.weekday}</span>
              <span class="truncate">${L.esc(d.title)}</span>
            </button>
          </li>`).join('')}
      </ul>
    </div>`).join('');
}

function planView() {
  const chs = L.chapters(PLAN);
  const here = L.resolve(PLAN, viewing).day.chapter;
  return chs.map((c, i) => {
    const days = c.weeks.flatMap((w) => w.days);
    const done = days.filter((d) => state.done[d.date]).length;
    return `
      <details class="border-b border-line py-4" data-ch="${i}" ${c.name === here ? 'open' : ''}>
        <summary class="flex cursor-pointer list-none items-baseline justify-between gap-4">
          <span class="text-[17px] font-medium">${L.esc(c.name)}</span>
          <span class="label shrink-0">${done}/${days.length}</span>
        </summary>
        ${c.thesis ? `<p class="mt-2 text-[13.5px] leading-relaxed text-muted">${L.esc(c.thesis)}</p>` : ''}
        <div class="ch-body" data-ch-body="${i}">${c.name === here ? weeksView(c) : ''}</div>
      </details>`;
  }).join('');
}

function logView() {
  const rows = PLAN.filter((d) => d.n > 0 && (state.done[d.date] || state.notes[d.date] || (state.kept[d.date] || []).length))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  if (!rows.length) {
    return '<p class="text-[15px] leading-relaxed text-muted">Nothing logged yet. Mark a day done or write one line, and it shows up here newest first. It is the only part of this that ends up being worth reading.</p>';
  }
  return `<ul class="divide-y divide-line">${rows.map((d) => {
    const kept = state.kept[d.date] || [];
    return `<li class="py-4">
      <button class="w-full text-left" data-go="${d.date}">
        <div class="flex items-baseline justify-between gap-3">
          <p class="text-[14px] font-medium">${L.esc(d.title)}</p>
          <span class="label shrink-0">${d.date}</span>
        </div>
      </button>
      ${state.notes[d.date] ? `<p class="mt-1.5 text-[13.5px] leading-relaxed text-muted">${L.esc(state.notes[d.date])}</p>` : ''}
      ${kept.length ? `<p class="mt-1.5 text-[12.5px] text-accent">kept: ${kept.map(L.esc).join(', ')}</p>` : ''}
    </li>`;
  }).join('')}</ul>`;
}

function render() {
  el('panel-today').innerHTML = dayCard();
  if (currentPanel === 'plan') el('panel-plan').innerHTML = planView();
  if (currentPanel === 'log') el('panel-log').innerHTML = logView();
  stats();
  bind();
}

function bind() {
  const done = el('btn-done');
  if (done) done.onclick = () => {
    const { day } = L.resolve(PLAN, viewing);
    if (state.done[day.date]) delete state.done[day.date];
    else state.done[day.date] = true;
    save(); render();
  };

  document.querySelectorAll('[data-nav]').forEach((b) => {
    b.onclick = () => {
      const v = b.getAttribute('data-nav');
      viewing = v === 'today' ? L.iso(new Date()) : L.addDays(viewing, Number(v));
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  });

  const note = el('note');
  if (note) {
    let t = 0;
    note.oninput = () => {
      const { day } = L.resolve(PLAN, viewing);
      state.notes[day.date] = note.value;
      const s = el('note-state');
      if (s) s.textContent = 'Saving…';
      clearTimeout(t);
      t = setTimeout(() => {
        save();
        const s2 = el('note-state');
        if (s2) s2.textContent = 'Saved';
      }, 500);
    };
  }

  const ka = el('keep-add');
  if (ka) {
    const commit = () => {
      const { day } = L.resolve(PLAN, viewing);
      const v = el('keep-input').value.trim();
      state.kept[day.date] = v ? v.split(',').map((s) => s.trim()).filter(Boolean) : [];
      save(); render();
    };
    ka.onclick = commit;
    el('keep-input').onkeydown = (e) => { if (e.key === 'Enter') commit(); };
  }

  document.querySelectorAll('[data-rm]').forEach((b) => {
    b.onclick = () => {
      const { day } = L.resolve(PLAN, viewing);
      state.kept[day.date].splice(Number(b.getAttribute('data-rm')), 1);
      save(); render();
    };
  });
}

function setPanel(name) {
  currentPanel = name;
  ['today', 'plan', 'log'].forEach((p) => {
    el('panel-' + p).classList.toggle('hidden', p !== name);
  });
  document.querySelectorAll('.tab').forEach((b) => {
    b.classList.toggle('is-on', b.getAttribute('data-tab') === name);
  });
  if (name === 'plan') el('panel-plan').innerHTML = planView();
  if (name === 'log') el('panel-log').innerHTML = logView();
}

// Chapter bodies are built on first open — the plan is ~370 days of markup.
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (!d || d.tagName !== 'DETAILS' || !d.open) return;
  const body = d.querySelector('[data-ch-body]');
  if (!body || body.innerHTML.trim()) return;
  const ch = L.chapters(PLAN)[Number(d.getAttribute('data-ch'))];
  if (ch) body.innerHTML = weeksView(ch);
}, true);

document.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (go) {
    viewing = go.getAttribute('data-go');
    setPanel('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

document.querySelectorAll('.tab').forEach((b) => {
  b.onclick = () => setPanel(b.getAttribute('data-tab'));
});

el('btn-export').onclick = () => {
  const blob = new Blob([L.exportPayload(state)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `listening-year-${L.iso(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  el('io-note').textContent = 'Backup downloaded.';
};

el('btn-import').onclick = () => el('file').click();
el('file').onchange = async () => {
  const f = el('file').files?.[0];
  if (!f) return;
  try {
    state = L.importPayload(await f.text());
    save(); render();
    el('io-note').textContent = 'Restored.';
  } catch (err) {
    el('io-note').textContent = String(err.message || err);
  }
};

el('btn-reset').onclick = () => {
  if (!confirm('Erase every note and check-in on this device?')) return;
  state = { done: {}, notes: {}, kept: {} };
  save(); render();
  el('io-note').textContent = 'Erased.';
};

render();
