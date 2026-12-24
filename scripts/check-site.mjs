#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const GROUPS = ['listening', 'shell', 'lists', 'article', 'static', 'assets', 'final'];
const only = process.argv[2];

if (only && !GROUPS.includes(only)) {
  console.error(`unknown group "${only}". Use: ${GROUPS.join(', ')}`);
  process.exit(2);
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const read = (p) => readFileSync(p, 'utf8');
const has = (p) => existsSync(join(ROOT, p));
const distHas = (p) => existsSync(join(DIST, p));
const distHtml = (p) => read(join(DIST, p));
const assert = (ok, message) => {
  if (!ok) throw new Error(message);
};
const count = (text, needle) => text.split(needle).length - 1;

const pkg = JSON.parse(read(join(ROOT, 'package.json')));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const srcFiles = walk(join(ROOT, 'src'));
const builtPages = walk(DIST).filter((f) => f.endsWith('.html'));
const tests = [];
const test = (group, name, fn) => tests.push({ group, name, fn });

// --- listening -------------------------------------------------------------
test('listening', 'routes and generated public files are gone', () => {
  for (const p of [
    'listening/index.html',
    'work/the-listening-year/index.html',
    'plan.json',
    'plan.md',
  ]) {
    assert(!distHas(p), `dist/${p} still exists`);
  }
});

test('listening', 'source files are gone', () => {
  for (const p of [
    'src/pages/listening/index.astro',
    'src/scripts/listening-year.js',
    'src/lib/plan.js',
    'src/data/year-plan.json',
    'src/data/year-plan.md',
    'src/content/work/the-listening-year.md',
    'scripts/build_year_plan.py',
    'scripts/test-listening-page.mjs',
    'public/plan.json',
    'public/plan.md',
  ]) {
    assert(!has(p), `${p} still exists`);
  }
});

test('listening', 'package scripts no longer reference the plan', () => {
  assert(!pkg.scripts['test:listening'], 'test:listening script still exists');
  assert(!pkg.scripts.plan, 'plan script still exists');
});

test('listening', 'no page or sitemap links to removed routes', () => {
  for (const f of builtPages) {
    const text = read(f);
    assert(!text.includes('/listening/'), `${f} links to /listening/`);
    assert(!text.includes('/the-listening-year/'), `${f} links to the-listening-year`);
  }
  if (distHas('sitemap-0.xml')) {
    const sitemap = distHtml('sitemap-0.xml');
    assert(!sitemap.includes('/listening/'), 'sitemap contains /listening/');
    assert(!sitemap.includes('the-listening-year'), 'sitemap contains the-listening-year');
  }
});

// --- shell -----------------------------------------------------------------
test('shell', 'design tokens are present', () => {
  const css = read(join(ROOT, 'src/styles/global.css'));
  for (const token of [
    '--bg: #0d100e',
    '--ink: #d8dfd2',
    '--accent: #e0a458',
    '--accent: #8a4516',
    "[data-theme='light']",
    '--bg: #f2eee3',
  ]) {
    assert(css.includes(token), `global.css is missing ${token}`);
  }
});

test('shell', 'Tailwind and Inter are removed', () => {
  assert(!('tailwindcss' in deps), 'tailwindcss is still installed');
  assert(!('@tailwindcss/vite' in deps), '@tailwindcss/vite is still installed');
  assert(!('@tailwindcss/typography' in deps), '@tailwindcss/typography is still installed');
  assert(!('@fontsource-variable/inter' in deps), 'Inter is still installed');
  assert(!read(join(ROOT, 'astro.config.mjs')).includes('tailwind'), 'astro.config.mjs still loads tailwind');
});

test('shell', 'chrome is plain, not sticky or blurred', () => {
  const nav = read(join(ROOT, 'src/components/Nav.astro'));
  assert(!nav.includes('sticky'), 'Nav is still sticky');
  assert(!nav.includes('backdrop'), 'Nav still uses backdrop blur');
  assert(read(join(ROOT, 'src/components/ThemeInit.astro')).includes('localStorage'), 'ThemeInit no longer persists theme');
});

test('shell', 'default document is dark and uses the new classes', () => {
  const home = distHtml('index.html');
  assert(home.includes('data-theme="dark"'), 'html does not default to data-theme="dark"');
  assert(home.includes('class="site-head"'), 'home is missing site-head');
  assert(home.includes('class="site-foot"'), 'home is missing site-foot');
});

// --- lists -----------------------------------------------------------------
test('lists', 'home shows five recent notes as rows', () => {
  const home = distHtml('index.html');
  assert(count(home, 'class="note-row"') >= 5, 'home needs at least 5 note rows');
  assert(home.includes('Recent notes'), 'home is missing the Recent notes heading');
});

test('lists', 'home shows the project log as rows', () => {
  const home = distHtml('index.html');
  assert(count(home, 'class="work-row"') >= 3, 'home needs project rows');
  assert(home.includes('Project log'), 'home is missing the Project log heading');
});

test('lists', 'notes and work indexes use row lists and keep their ids', () => {
  const notes = distHtml('notes/index.html');
  const work = distHtml('work/index.html');
  assert(notes.includes('id="notes-list"'), 'notes index lost id="notes-list"');
  assert(notes.includes('class="note-row"'), 'notes index has no note rows');
  assert(work.includes('id="work-list"'), 'work index lost id="work-list"');
  assert(work.includes('class="work-row"'), 'work index has no work rows');
});

test('lists', 'cards are replaced by row components', () => {
  for (const p of ['src/components/NoteRow.astro', 'src/components/WorkRow.astro']) {
    assert(has(p), `${p} does not exist`);
  }
  for (const p of ['src/components/NoteCard.astro', 'src/components/WorkCard.astro']) {
    assert(!has(p), `${p} still exists`);
  }
});

// --- article ---------------------------------------------------------------
test('article', 'note pages use the new article layout', () => {
  const page = distHtml('notes/rebuilding-this-site/index.html');
  for (const cls of ['article-head', 'post-body', 'meta-line']) {
    assert(page.includes(cls), `note article is missing ${cls}`);
  }
});

test('article', 'work pages use the new article layout', () => {
  const page = distHtml('work/coffeelab/index.html');
  assert(page.includes('article-head'), 'work article is missing article-head');
  assert(page.includes('post-body'), 'work article is missing post-body');
});

// --- static ----------------------------------------------------------------
test('static', 'about, now and 404 use the new building blocks', () => {
  assert(distHtml('about/index.html').includes('fact-list'), 'about is missing fact-list');
  assert(distHtml('now/index.html').includes('now-row'), 'now is missing now-row');
  assert(distHtml('404.html').includes('class="page-head"'), '404 is missing page-head');
});

// --- assets ----------------------------------------------------------------
test('assets', 'social card exists and matches the new palette', () => {
  const og = join(ROOT, 'public/og.png');
  assert(existsSync(og) && statSync(og).size > 10000, 'public/og.png is missing or tiny');
  const script = read(join(ROOT, 'scripts/make_og.py'));
  assert(script.includes('(13, 16, 14)'), 'make_og.py still uses the old background');
});

// --- final -----------------------------------------------------------------
test('final', 'no old visual classes remain in source', () => {
  const banned = [
    'rounded-xl',
    'rounded-lg',
    'rounded-full',
    'backdrop-blur',
    'bg-gradient',
    'shadow-',
    'animate-rise',
    'grid-fade',
    'Inter Variable',
    'prose-neutral',
    'space-y-',
    'tracking-tight',
  ];
  const files = srcFiles.filter((f) => /\.(astro|css)$/.test(f));
  for (const f of files) {
    const text = read(f);
    for (const bad of banned) {
      assert(!text.includes(bad), `${f} still contains ${bad}`);
    }
  }
});

test('final', 'all public routes were built', () => {
  for (const p of [
    'index.html',
    'notes/index.html',
    'work/index.html',
    'about/index.html',
    'now/index.html',
    '404.html',
    'rss.xml',
    'sitemap-index.xml',
  ]) {
    assert(distHas(p), `dist/${p} was not built`);
  }
});

test('final', 'removed routes are absent from every built page', () => {
  for (const f of builtPages) {
    const text = read(f);
    assert(!text.includes('/listening/'), `${f} still links to /listening/`);
    assert(!text.includes('the-listening-year'), `${f} still mentions the-listening-year`);
  }
});

const selected = tests.filter((t) => !only || t.group === only);
let passed = 0;
let failed = 0;

for (const { group, name, fn } of selected) {
  try {
    fn();
    console.log(`ok   ${group}: ${name}`);
    passed++;
  } catch (error) {
    console.error(`FAIL ${group}: ${name}`);
    console.error(`     ${error.message}`);
    failed++;
  }
}

console.log(`\n${passed} passed, ${failed} failed${only ? ` [${only}]` : ''}`);
process.exit(failed ? 1 : 0);
