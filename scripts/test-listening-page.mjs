/**
 * Headless smoke test for the listening guide.
 *
 * Runs the real built bundle against a minimal DOM stub so a renderer that
 * throws, or silently produces an empty page, fails here instead of in a
 * browser. Usage: node scripts/test-listening-page.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST = path.resolve('dist');
const dir = path.join(DIST, '_astro');
const bundle = path.join(dir, fs.readdirSync(dir).find((f) => f.endsWith('.js')));
const plan = JSON.parse(fs.readFileSync('public/plan.json', 'utf8'));
const expected = new Set(plan.filter((d) => d.album).map((d) => d.album.artist + '|' + d.album.album));

// ---- DOM stub -------------------------------------------------------------
const nodes = new Map();
function node(id) {
  return {
    id,
    _html: '',
    _text: '',
    tagName: 'DIV',
    classList: { toggle() {}, add() {}, remove() {} },
    style: {},
    files: [],
    value: '',
    get innerHTML() { return this._html; },
    set innerHTML(v) { this._html = v; },
    get textContent() { return this._text; },
    set textContent(v) { this._text = v; },
    getAttribute(a) { return this._attrs?.[a] ?? null; },
    setAttribute(a, v) { (this._attrs ||= {})[a] = v; },
    querySelector() { return null; },
    closest() { return null; },
    click() {},
    addEventListener() {},
  };
}
function get(id) {
  if (!nodes.has(id)) nodes.set(id, node(id));
  return nodes.get(id);
}

globalThis.document = {
  getElementById: get,
  querySelectorAll: () => [],
  addEventListener: () => {},
  createElement: () => node('a'),
};
globalThis.window = { scrollTo() {} };
globalThis.localStorage = {
  _s: {},
  getItem(k) { return this._s[k] ?? null; },
  setItem(k, v) { this._s[k] = v; },
  removeItem(k) { delete this._s[k]; },
};
globalThis.confirm = () => true;
globalThis.Blob = class { constructor(p) { this.p = p; } };
globalThis.URL.createObjectURL = () => 'blob:x';
globalThis.URL.revokeObjectURL = () => {};
globalThis.fetch = async () => ({ ok: true, json: async () => plan });

// ---- run ------------------------------------------------------------------
await import(pathToFileURL(bundle).href);
await new Promise((r) => setTimeout(r, 300));

const full = get('guide').innerHTML;
const countFull = get('count').textContent;

// Search path: type in the box, wait out the debounce, read the new render.
get('q').value = 'reggae';
get('q').oninput();
await new Promise((r) => setTimeout(r, 250));
const filtered = get('guide').innerHTML;
const countFiltered = get('count').textContent;

// Restore the full list so the note-binding count is meaningful.
get('q').value = '';
get('q').oninput();
await new Promise((r) => setTimeout(r, 250));

const cards = (full.match(/<details/g) || []).length;
const noteBoxes = (full.match(/data-note=/g) || []).length;
const chapters = (full.match(/<section/g) || []).length;
const keys = [...full.matchAll(/data-key="([^"]+)"/g)].map((m) => m[1]);

const checks = [
  ['renders one card per album', cards === expected.size],
  ['every card is unique', new Set(keys).size === expected.size],
  ['renders every chapter', chapters >= 12],
  ['each card has a note box', noteBoxes === expected.size],
  ['listen-for line present', (full.match(/Listen for/g) || []).length === expected.size],
  ['Spotify links present', full.includes('open.spotify.com')],
  ['count reads the shelf size', countFull === `${expected.size} albums`],
  ['search filters', filtered.length < full.length && /of \d+$/.test(countFiltered)],
  ['search keeps matching chapter', filtered.includes('Island Time')],
  ['no unresolved template literals', !full.includes('${') && !filtered.includes('${')],
  ['no undefined leaked', !/undefined/.test(full + filtered)],
  ['no null leaked', !/>null</.test(full)],
];

let bad = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) bad++;
}
console.log(`\nalbums ${expected.size} · cards ${cards} · chapters ${chapters} · html ${full.length}B · filtered ${filtered.length}B`);
process.exit(bad ? 1 : 0);
