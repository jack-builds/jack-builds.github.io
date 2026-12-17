#!/usr/bin/env node
/**
 * Agent-friendly publisher.
 *
 *   node scripts/publish.mjs --spec post.json [--json]
 *   node scripts/publish.mjs --spec post.json --update
 *   node scripts/publish.mjs --spec post.json --no-push   # write + build only
 *   node scripts/publish.mjs --spec post.json --dry-run   # validate only
 *
 * One spec in, one validated entry out: writes the markdown into the right
 * collection, runs `npm run build` (the same gate CI runs), commits only the
 * entry plus the publish ledger, pushes main, and polls the live GitHub Pages
 * URL until the new route and its listing link both resolve.
 *
 * On a failed build the entry is reverted (or removed) so the repo is left as
 * it was found. The site schema stays the source of truth; this script just
 * fails earlier with a clearer message.
 *
 * Spec (JSON):
 *   {
 *     "collection": "note" | "work",
 *     "slug": "optional-slug",
 *     "title": "...",
 *     "summary": "10–200 chars, used as meta description",
 *     "body": "markdown",
 *     "sources": ["session:...", "https://..."],   // recorded in the ledger
 *     // note only:
 *     "date": "YYYY-MM-DD", "location": "...", "tags": ["ai", "build-log"],
 *     // work only:
 *     "status": "shipped|building|paused|archived", "year": 2026,
 *     "role": "...", "stack": ["astro"], "repo": "https://...",
 *     "demo": "https://...", "featured": false,
 *     "draft": false
 *   }
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LEDGER_PATH = path.join(ROOT, 'scripts', 'autopost', 'ledger.json');
const SITE_URL = 'https://jack-builds.github.io';
const STATUSES = ['shipped', 'building', 'paused', 'archived'];
const COLLECTIONS = {
  note: { dir: path.join(ROOT, 'src', 'content', 'notes'), route: 'notes', titleMax: 90, minBody: 200 },
  work: { dir: path.join(ROOT, 'src', 'content', 'work'), route: 'work', titleMax: 80, minBody: 300 },
};
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TAG_RE = /^[a-z0-9][a-z0-9-]*$/;

function fail(message) {
  console.error(`publish: ${message}`);
  process.exit(1);
}

function usage() {
  console.log(`Usage: node scripts/publish.mjs --spec <file|-> [options]

Options:
  --update     update an existing entry (same slug / URL)
  --no-push    write the entry and run the build, but do not commit or push
  --dry-run    validate the spec only; write nothing
  --json       print a single JSON result object
  --wait <s>   seconds to poll the live URL after push (default 120)
  --message <m> commit subject override
  -h, --help   this text

The spec format is documented at the top of scripts/publish.mjs and in
README.md (Auto-posting).`);
}

// ---------------------------------------------------------------- arguments

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const opt = (name, fallback = null) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
};

if (flag('--help') || flag('-h') || argv.length === 0) {
  usage();
  process.exit(0);
}

const specArg = opt('--spec');
if (!specArg) fail('--spec <file|-> is required (see --help)');

let spec;
try {
  const raw = specArg === '-' ? readFileSync(0, 'utf8') : readFileSync(specArg, 'utf8');
  spec = JSON.parse(raw);
} catch (err) {
  fail(`could not read spec ${specArg}: ${err.message}`);
}
if (!spec || typeof spec !== 'object' || Array.isArray(spec)) fail('spec must be a JSON object');

// ---------------------------------------------------------------- helpers

const yamlStr = (value) => JSON.stringify(String(value)); // JSON string == YAML double-quoted scalar
const yamlList = (values) => `[${values.map(yamlStr).join(', ')}]`;
const norm = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();

function slugify(input) {
  return String(input)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

function todayLocal() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === value;
}

function validUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function cleanList(value, field) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new Error(`${field} must be an array of strings`);
  const out = [];
  for (const item of value) {
    const v = String(item).toLowerCase().trim().replace(/\s+/g, '-');
    if (!v) continue;
    if (v.length > 24 || !TAG_RE.test(v)) {
      throw new Error(`${field} value "${item}" must be lowercase letters, digits and hyphens (max 24 chars)`);
    }
    if (!out.includes(v)) out.push(v);
  }
  if (out.length > 8) throw new Error(`${field} has ${out.length} values; cap is 8`);
  return out;
}

function frontmatter(file) {
  try {
    const text = readFileSync(file, 'utf8');
    if (!text.startsWith('---')) return {};
    const end = text.indexOf('\n---', 3);
    if (end < 0) return {};
    const fm = text.slice(3, end);
    const out = {};
    for (const line of fm.split('\n')) {
      const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
      if (!m) continue;
      let v = m[2].replace(/\s+#.*$/, '').trim();
      if (v.startsWith('"')) {
        try { v = JSON.parse(v); } catch { v = v.replace(/^"|"$/g, ''); }
      } else if (v.startsWith('[')) {
        try { v = JSON.parse(v); } catch { v = v.replace(/^\[|\]$/g, '').split(',').map((s) => s.trim().replace(/^"|"$/g, '')).filter(Boolean); }
      } else if (v === 'true' || v === 'false') {
        v = v === 'true';
      }
      out[m[1]] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function listEntries(collection) {
  const dir = COLLECTIONS[collection].dir;
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') || f.endsWith('.mdx'))
    .map((f) => ({ slug: f.replace(/\.(md|mdx)$/, ''), file: path.join(dir, f), fm: null }));
}

function loadLedger() {
  try {
    const data = JSON.parse(readFileSync(LEDGER_PATH, 'utf8'));
    if (data && Array.isArray(data.posts)) return data;
  } catch {
    // missing or invalid: recreate below
  }
  return { version: 1, posts: [] };
}

function saveLedger(ledger) {
  mkdirSync(path.dirname(LEDGER_PATH), { recursive: true });
  writeFileSync(LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`, 'utf8');
}

function resolveNpm() {
  if (process.env.NPM_BIN && existsSync(process.env.NPM_BIN)) return process.env.NPM_BIN;
  const probe = spawnSync('sh', ['-lc', 'command -v npm'], { encoding: 'utf8' });
  if (probe.status === 0 && probe.stdout.trim()) return probe.stdout.trim();
  const sibling = path.join(path.dirname(process.execPath), 'npm');
  if (existsSync(sibling)) return sibling;
  const tools = path.join(process.env.HOME || '', '.hermes', 'tools');
  try {
    for (const d of readdirSync(tools)) {
      if (!d.startsWith('npm-')) continue;
      const p = path.join(tools, d, 'bin', 'npm');
      if (existsSync(p)) return p;
    }
  } catch {
    // ignore
  }
  return 'npm';
}

function git(args, { allowFail = false } = {}) {
  const r = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  if (r.status !== 0 && !allowFail) {
    throw new Error(`git ${args.join(' ')} failed: ${(r.stderr || r.stdout || '').trim()}`);
  }
  return r;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForLive(url, listingUrl, route, slug, timeoutMs) {
  const started = Date.now();
  let last = 'no attempt';
  while (Date.now() - started < timeoutMs) {
    try {
      const [page, listing] = await Promise.all([
        fetch(url, { redirect: 'follow', cache: 'no-store' }),
        fetch(listingUrl, { redirect: 'follow', cache: 'no-store' }),
      ]);
      const pageHtml = page.ok ? await page.text() : '';
      const listingHtml = listing.ok ? await listing.text() : '';
      const routeOk = page.status === 200 && pageHtml.includes(slug);
      const listed = listing.ok && listingHtml.includes(`/${route}/${slug}/`);
      if (routeOk && listed) {
        return { live: true, waitedSeconds: Math.round((Date.now() - started) / 1000) };
      }
      last = `route=${page.status}, routeHasSlug=${pageHtml.includes(slug)}, listed=${listed}`;
    } catch (err) {
      last = err.message;
    }
    await sleep(5000);
  }
  return { live: false, waitedSeconds: Math.round((Date.now() - started) / 1000), error: last };
}

// ---------------------------------------------------------------- build the entry

const update = flag('--update');
const noPush = flag('--no-push');
const dryRun = flag('--dry-run');
const asJson = flag('--json');
const waitSeconds = Math.max(0, Number(opt('--wait', '120')) || 120);
const messageOverride = opt('--message');

const collection = spec.collection === 'notes' ? 'note' : spec.collection;
if (collection !== 'note' && collection !== 'work') {
  fail('collection must be "note" or "work"');
}
const conf = COLLECTIONS[collection];

const title = String(spec.title ?? '').trim();
if (title.length < 2 || title.length > conf.titleMax) {
  fail(`title must be 2–${conf.titleMax} characters (got ${title.length})`);
}
if (/[\r\n]/.test(title)) fail('title must be one line');

const summary = String(spec.summary ?? '').trim();
if (summary.length < 10 || summary.length > 200) {
  fail(`summary must be 10–200 characters (got ${summary.length}); it is also the meta description`);
}
if (/[\r\n]/.test(summary)) fail('summary must be one line');

let body = String(spec.body ?? '').trim();
if (body.length < conf.minBody) {
  fail(`body is ${body.length} chars; minimum is ${conf.minBody}. Write the actual post.`);
}
if (/Write the note here|What didn't exist, or what annoyed you/.test(body)) {
  fail('body still contains template placeholder text');
}

const slug = spec.slug ? String(spec.slug).trim() : slugify(title);
if (!slug || !SLUG_RE.test(slug)) {
  fail(`slug "${spec.slug ?? ''}" is invalid (lowercase letters, digits, single hyphens)`);
}
if (slug.length > 60) fail('slug must be 60 chars or fewer');

const targetFile = path.join(conf.dir, `${slug}.md`);
const priorContent = existsSync(targetFile) ? readFileSync(targetFile, 'utf8') : null;

if (update && priorContent === null) {
  fail(`--update given but ${path.relative(ROOT, targetFile)} does not exist`);
}
if (!update && priorContent !== null) {
  fail(`${path.relative(ROOT, targetFile)} already exists — pass --update to revise it or pick a new slug`);
}

// Existing frontmatter gives update defaults, and cross-checks duplicate titles.
let priorFm = {};
if (priorContent !== null) priorFm = frontmatter(targetFile);

for (const col of ['note', 'work']) {
  for (const entry of listEntries(col)) {
    if (entry.file === targetFile) continue;
    const fm = entry.fm ?? frontmatter(entry.file);
    if (fm.title && norm(fm.title) === norm(title)) {
      fail(`title already exists at ${col === 'note' ? 'notes' : 'work'}/${entry.slug} — update that entry instead or choose a different angle`);
    }
  }
}

const ledger = loadLedger();
const ledgerKey = `${collection}:${slug}`;
const ledgerHit = ledger.posts.find((p) => p.key === ledgerKey);
if (!update && priorContent === null && ledgerHit) {
  fail(`ledger already records ${ledgerKey} but the file is missing — pass --update to republish it`);
}

// ---------------------------------------------------------------- frontmatter

let frontmatterLines = [];
let entryDate = null;
let ledgerTitle = title;

if (collection === 'note') {
  let date = spec.date ?? priorFm.date ?? todayLocal();
  if (!validDate(date)) fail(`date must be YYYY-MM-DD (got "${date}")`);
  entryDate = date;

  const location = spec.location ?? priorFm.location ?? null;
  if (location !== null && typeof location !== 'string') fail('location must be a string');
  if (typeof location === 'string' && location.length > 80) fail('location is capped at 80 chars');

  let tags;
  if (spec.tags !== undefined) tags = cleanList(spec.tags, 'tags');
  else if (Array.isArray(priorFm.tags)) tags = cleanList(priorFm.tags, 'tags');
  else tags = [];

  frontmatterLines = [
    '---',
    `title: ${yamlStr(title)}`,
    `summary: ${yamlStr(summary)}`,
    `date: ${date}`,
    ...(location ? [`location: ${yamlStr(location)}`] : []),
    `tags: ${yamlList(tags)}`,
    `draft: false`,
    '---',
  ];
} else {
  const status = spec.status ?? priorFm.status ?? 'building';
  if (!STATUSES.includes(status)) fail(`status must be one of ${STATUSES.join(', ')} (got "${status}")`);

  const yearNum = Number(spec.year ?? priorFm.year ?? new Date().getFullYear());
  if (!Number.isInteger(yearNum) || yearNum < 2015 || yearNum > 2100) {
    fail(`year must be an integer between 2015 and 2100 (got "${spec.year ?? priorFm.year}")`);
  }

  const role = spec.role ?? priorFm.role ?? null;
  if (role !== null && (typeof role !== 'string' || role.length > 80)) {
    fail('role must be a string of 80 chars or fewer');
  }

  let stack;
  if (spec.stack !== undefined) stack = cleanList(spec.stack, 'stack');
  else if (Array.isArray(priorFm.stack)) stack = cleanList(priorFm.stack, 'stack');
  else stack = [];

  const repo = spec.repo ?? priorFm.repo ?? null;
  if (repo !== null && repo !== '' && !validUrl(repo)) fail(`repo must be an http(s) URL (got "${repo}")`);
  const demo = spec.demo ?? priorFm.demo ?? null;
  if (demo !== null && demo !== '' && !validUrl(demo)) fail(`demo must be an http(s) URL (got "${demo}")`);

  const featured = spec.featured ?? priorFm.featured ?? false;
  if (typeof featured !== 'boolean') fail('featured must be true or false');

  frontmatterLines = [
    '---',
    `title: ${yamlStr(title)}`,
    `summary: ${yamlStr(summary)}`,
    `status: ${status}`,
    `year: ${yearNum}`,
    ...(role ? [`role: ${yamlStr(role)}`] : []),
    `stack: ${yamlList(stack)}`,
    ...(repo ? [`repo: ${yamlStr(repo)}`] : []),
    ...(demo ? [`demo: ${yamlStr(demo)}`] : []),
    `featured: ${featured}`,
    `draft: false`,
    '---',
  ];
  entryDate = priorFm.date ?? null;
}

const fileContent = `${frontmatterLines.join('\n')}\n\n${body}\n`;
const url = `${SITE_URL}/${conf.route}/${slug}/`;

// ---------------------------------------------------------------- preflight

const sources = Array.isArray(spec.sources)
  ? spec.sources.map(String).filter(Boolean)
  : typeof spec.sources === 'string' && spec.sources
    ? [spec.sources]
    : [];

if (dryRun) {
  const result = {
    ok: true,
    dryRun: true,
    action: priorContent !== null ? 'update' : 'create',
    collection,
    slug,
    title,
    url,
    summaryLength: summary.length,
    bodyLength: body.length,
  };
  if (asJson) console.log(JSON.stringify(result, null, 2));
  else console.log(`publish: dry-run OK — ${collection}/${slug} (${summary.length}-char summary, ${body.length}-char body)`);
  process.exit(0);
}

let gitReady = false;
if (!noPush) {
  try {
    const branch = git(['branch', '--show-current']).stdout.trim();
    if (branch !== 'main') fail(`must publish from main (currently on "${branch}")`);

    const dirty = git(['status', '--porcelain', '--untracked-files=no']).stdout.trim();
    if (dirty) {
      fail(`tracked files are modified; commit or stash them before publishing:\n${dirty}`);
    }

    const fetch = git(['fetch', 'origin', 'main'], { allowFail: true });
    if (fetch.status !== 0) {
      fail(`could not fetch origin/main: ${(fetch.stderr || fetch.stdout || '').trim()}`);
    }
    const head = git(['rev-parse', 'HEAD']).stdout.trim();
    const remote = git(['rev-parse', 'origin/main']).stdout.trim();
    if (head !== remote) {
      const anc = git(['merge-base', '--is-ancestor', 'HEAD', 'origin/main'], { allowFail: true });
      if (anc.status !== 0) {
        fail('local main has diverged from origin/main; reconcile it before publishing (never force-push)');
      }
      git(['merge', '--ff-only', 'origin/main']);
    }
    gitReady = true;
  } catch (err) {
    fail(err.message);
  }
}

// ---------------------------------------------------------------- write, build

mkdirSync(conf.dir, { recursive: true });
writeFileSync(targetFile, fileContent, 'utf8');

function restore(msg) {
  if (priorContent !== null) writeFileSync(targetFile, priorContent, 'utf8');
  else rmSync(targetFile, { force: true });
  if (msg) console.error(msg);
}

const npm = resolveNpm();
const build = spawnSync(npm, ['run', 'build'], {
  cwd: ROOT,
  encoding: 'utf8',
  env: { ...process.env },
  timeout: 240000,
  maxBuffer: 32 * 1024 * 1024,
});
if (build.status !== 0) {
  const out = `${build.stdout || ''}\n${build.stderr || ''}`.trim().split('\n').slice(-30).join('\n');
  restore();
  fail(`build failed; entry reverted.\n${out}`);
}

if (noPush) {
  const result = {
    ok: true,
    action: priorContent !== null ? 'updated' : 'created',
    collection,
    slug,
    title,
    url,
    built: true,
    committed: false,
    pushed: false,
    live: false,
    note: '--no-push: file written and build passed, left uncommitted',
  };
  if (asJson) console.log(JSON.stringify(result, null, 2));
  else console.log(`publish: wrote ${path.relative(ROOT, targetFile)} and built OK (not committed: --no-push)`);
  process.exit(0);
}

// ---------------------------------------------------------------- ledger + commit + push

const priorLedgerRaw = existsSync(LEDGER_PATH) ? readFileSync(LEDGER_PATH, 'utf8') : null;
const action = priorContent !== null ? 'updated' : 'created';
const nowIso = new Date().toISOString();

if (ledgerHit) {
  ledgerHit.title = title;
  ledgerHit.summary = summary;
  ledgerHit.updated_at = nowIso;
  ledgerHit.revision = (ledgerHit.revision ?? 1) + 1;
  if (sources.length) {
    ledgerHit.sources = [...new Set([...(ledgerHit.sources ?? []), ...sources])];
  }
} else {
  ledger.posts.push({
    key: ledgerKey,
    collection,
    slug,
    title,
    summary,
    published_at: nowIso,
    ...(sources.length ? { sources } : {}),
    revision: 1,
  });
}
saveLedger(ledger);

const subject =
  messageOverride ||
  `${priorContent !== null ? 'Update' : 'Add'} ${collection === 'note' ? 'note' : 'work'}: ${title}`;
const commitBodyLines = [
  'Published via scripts/publish.mjs',
  ...(sources.length ? [`Sources: ${sources.join(', ')}`] : []),
];

try {
  git(['add', '--', path.relative(ROOT, targetFile), path.relative(ROOT, LEDGER_PATH)]);
  const commit = git(['commit', '-m', subject, '-m', commitBodyLines.join('\n')], { allowFail: true });
  if (commit.status !== 0) {
    throw new Error(`git commit failed: ${(commit.stderr || commit.stdout || '').trim()}`);
  }
} catch (err) {
  // Roll back the entry and ledger, and unstage anything left.
  restore();
  if (priorLedgerRaw !== null) writeFileSync(LEDGER_PATH, priorLedgerRaw, 'utf8');
  else rmSync(LEDGER_PATH, { force: true });
  git(['reset', '-q'], { allowFail: true });
  fail(`${err.message}\nEntry and ledger reverted.`);
}

const push = git(['push', 'origin', 'main'], { allowFail: true });
if (push.status !== 0) {
  fail(
    `committed locally but push failed; live site NOT updated:\n${(push.stderr || push.stdout || '').trim()}`,
  );
}

const live = waitSeconds > 0
  ? await waitForLive(url, `${SITE_URL}/${conf.route}/`, conf.route, slug, waitSeconds * 1000)
  : { live: false, waitedSeconds: 0, error: '--wait 0' };

const result = {
  ok: true,
  action,
  collection,
  slug,
  title,
  url,
  built: true,
  committed: true,
  pushed: true,
  live: live.live,
  waitedSeconds: live.waitedSeconds ?? 0,
  ...(live.live ? {} : { liveError: live.error ?? 'not verified yet' }),
  subject,
};

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`publish: ${action} ${path.relative(ROOT, targetFile)}`);
  console.log(`         ${url}`);
  console.log(
    live.live
      ? `         live: verified in ${result.waitedSeconds}s`
      : `         live: NOT verified within ${waitSeconds}s (${result.liveError}); push succeeded, check again shortly`,
  );
  console.log(`         commit: ${subject}`);
}
