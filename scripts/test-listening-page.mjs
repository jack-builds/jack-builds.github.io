/**
 * Headless smoke test for the listening page.
 *
 * Runs the real built bundle against a minimal DOM stub so a renderer that
 * throws, or silently produces an empty panel, fails here instead of in a
 * browser. Usage: node scripts/test-listening-page.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST = path.resolve('dist');
const dir = path.join(DIST, '_astro');
const bundle = path.join(dir, fs.readdirSync(dir).find((f) => f.endsWith('.js')));
const plan = JSON.parse(fs.readFileSync('public/plan.json', 'utf8'));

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
    open: false,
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

// Pin "now" to a known album day so album-dependent output is deterministic.
const FIXED = new Date(2027, 2, 15, 9, 30, 0).getTime();
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...a) { super(...(a.length ? a : [FIXED])); }
  static now() { return FIXED; }
};

const tabs = ['today', 'plan', 'log'].map((t) => {
  const n = node(t);
  n._attrs = { 'data-tab': t };
  return n;
});

const listeners = {};
globalThis.document = {
  getElementById: get,
  querySelectorAll: (sel) => (sel === '.tab' ? tabs : []),
  addEventListener: (type, cb) => { (listeners[type] ||= []).push(cb); },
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
await new Promise((r) => setTimeout(r, 450));

const today = get('panel-today').innerHTML;
tabs[1].onclick();
const planPanel = get('panel-plan').innerHTML;
tabs[2].onclick();
const log = get('panel-log').innerHTML;

// Open a chapter the way a user would, and confirm the body fills on demand.
const body = node('ch-body');
let filled = '';
const details = {
  tagName: 'DETAILS',
  open: true,
  _attrs: { 'data-ch': '1' },
  getAttribute(a) { return this._attrs[a] ?? null; },
  querySelector: () => ({ get innerHTML() { return filled; }, set innerHTML(v) { filled = v; } }),
};
for (const cb of listeners.toggle || []) cb({ target: details });

const checks = [
  ['today panel has a task title', /<h2[^>]*>[^<]{5,}<\/h2>/.test(today)],
  ['today panel shows the album', /Open album/.test(today)],
  ['today panel has the done button', today.includes('id="btn-done"')],
  ['today panel has the note box', today.includes('id="note"')],
  ['today panel links to Spotify', today.includes('open.spotify.com')],
  ['plan panel renders every chapter', (planPanel.match(/<details/g) || []).length >= 12],
  ['plan defers week markup', (planPanel.match(/data-ch-body/g) || []).length >= 12],
  ['chapter body fills on open', /W\d+/.test(filled) && filled.includes('data-go')],
  ['log panel renders', log.length > 30],
  ['stat line filled', /Day \d+ of 365/.test(get('stat-line').textContent)],
  ['progress bar set', String(get('bar').style.width).endsWith('%')],
  ['no unresolved template literals', !today.includes('${') && !planPanel.includes('${')],
  ['no undefined leaked', !/undefined/.test(today + planPanel + filled)],
];

let bad = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) bad++;
}
console.log(`\nplan ${plan.length} entries · today ${today.length}B · plan ${planPanel.length}B · chapter ${filled.length}B`);
process.exit(bad ? 1 : 0);
