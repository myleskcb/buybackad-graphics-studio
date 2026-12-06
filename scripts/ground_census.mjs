#!/usr/bin/env node
/* THE GROUND CENSUS: what every full ad stands on, line by line and area by area (2026-12-06).

   The owner, 2026-12-06: "backgrounds audit", "proper background fix into all designs.. my auto post
   iphones LA linked to webuy ad is posting bad background posts still today". Two rules about grounds
   (177, card ads painted; 190, a photograph relevant or not drawn) had been built on branches and never
   reached the site, so nothing showed, per line, what an ad really stands on. This draws it.

   It asks the engine itself (motion/fullad.js fullStyle, as Easy Mode's styleNow does) for the ground of:
     - every line in motion/subjects.json, SEEDS seeds each, with no area and in each AREAS place;
     - every recipe in motion/recipes.json (the library's rebuilt ads, the offer family, the layouts), on
       its own seed and with its card's photograph as the hint, with no area and in Long Beach (the area
       the library's renders and iPhones LA's copies carry).
   and holds every photograph drawn to the rules a ground photograph keeps (DESIGN-LAW 161, 177, 183, 190):
     - free licence: from assets/bg-free/, or the cards' own photographs the table measured (the house's
       own studio scenes and product shots); never a credited bg-web photograph behind a paid ad;
     - never retired (spec/ground-tags.json never);
     - a place only behind its own place's ads, and a place that is no metro never;
     - a scene only behind the lines it suits;
     - no card line on a photograph at all.
   It draws no pixels and changes nothing.

   usage:  python3 -m http.server <port> (in the repo), then
           [GFX_BASE=http://127.0.0.1:<port>/] [SEEDS=40] [PLAYWRIGHT_MODULE=…] node scripts/ground_census.mjs
             [--json out.json] [--gate]
   --gate exits 1 when any drawn photograph breaks a rule above. */
import { createRequire } from 'node:module';
import { writeFileSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8899/').replace(/\/?$/, '/');
const SEEDS = +(process.env.SEEDS || 40);
const arg = (k, d = '') => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
// no area; Long Beach (the shop's own, iPhones LA's copies); four other metros; a town in no metro
const AREAS = { none: '', 'long-beach': '90802 · Long Beach', 'new-york': '10001 · New York', 'san-francisco': '94103 · San Francisco', chicago: '60601 · Chicago', phoenix: '85004 · Phoenix', missoula: '59801 · Missoula' };

const tags = JSON.parse(readFileSync(ROOT + '/spec/ground-tags.json', 'utf8')).tags;
const table = JSON.parse(readFileSync(ROOT + '/spec/full-grounds.json', 'utf8'));
const METROS = new Set(Object.keys(table.places));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
const errors = []; page.on('pageerror', e => errors.push(String(e)));
await page.goto(BASE + 'motion/', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });
const out = await page.evaluate(async ({ AREAS, SEEDS }) => {
  const E = await import('/motion/engine.js'), C = await import('/motion/catalog.js'), F = await import('/motion/fullad.js'), M = await import('/motion/metros.js');
  const { index } = await E.loadPhones('/motion/phones/');
  const subs = (await (await fetch('/motion/subjects.json', { cache: 'no-store' })).json()).subjects;
  const R = await (await fetch('/motion/recipes.json', { cache: 'no-store' })).json();
  const recipes = R.recipes || [];
  if (R.lean) recipes.forEach(r => { if (r.hint) r.hint.lean = R.lean; });
  const byKey = Object.fromEntries(subs.map(s => [s.key, s]));
  const sets = {};
  const idsOf = async (S, n, seed) => {
    if (S.key === 'iphone') return [];
    if (!S.sets.length) return [];
    const k = S.key + '|' + (n % S.sets.length);
    if (!sets[k]) sets[k] = (await F.loadSubjectSet(S, n % S.sets.length, '/assets/cutouts/', { seed })).ids;
    return sets[k];
  };
  const ground = st => ({ kind: st.background, src: st.ground_photo && st.ground_photo.src || '', clip: st.ground_photo && st.ground_photo.clip || '' });
  const rows = [];
  for (const S of subs) for (const [ak, area] of Object.entries(AREAS)) for (let i = 0; i < SEEDS; i++) {
    const seed = 30011 + i * 7919 + S.key.length * 104729;
    const ids = await idsOf(S, i, seed);
    const st = F.fullStyle({ ...C.DEFAULT_STYLE, subject: S.key === 'iphone' ? '' : S.key, phones: ids.length ? ids : S.key === 'iphone' ? C.DEFAULT_PHONES : ['none'],
      headline: S.heads[0].toUpperCase(), number: '(562) 999-4994', aspect: '1:1', ...(area ? { area } : {}) }, seed, index);
    rows.push({ from: 'line', line: S.key, area: ak, metro: M.metroOf(area) || '', ...ground(st) });
  }
  for (const r of recipes) {
    const S = byKey[r.subject] || byKey.iphone;
    const own = r.pictures && r.pictures.length;
    const ids = own ? [] : await idsOf(S, 0, r.seed);
    for (const ak of ['none', 'long-beach']) {
      const area = AREAS[ak];
      const st = F.fullStyle({ ...C.DEFAULT_STYLE, subject: S.key === 'iphone' ? '' : S.key, phones: ids.length ? ids : S.key === 'iphone' ? C.DEFAULT_PHONES : ['none'],
        headline: String((r.words && r.words.headline) || S.heads[0]).toUpperCase(), number: '(562) 999-4994', aspect: '1:1',
        ...(r.ground_photo ? { ground_hint: { ...r.ground_photo } } : {}), ...(r.hint ? { hint: r.hint } : {}), ...(area ? { area } : {}) }, r.seed | 0 || 1, index);
      rows.push({ from: 'recipe', id: r.id, gen: r.gen, line: S.key, area: ak, metro: M.metroOf(area) || '', hint: r.ground_photo ? r.ground_photo.src : '', ...ground(st) });
    }
  }
  return { rows, lineCat: (await import('/motion/full-grounds.js')).GROUND_LINE_CAT, painted: (await import('/motion/full-grounds.js')).GROUND_PAINTED || [] };
}, { AREAS, SEEDS });
await browser.close();
if (errors.length) console.log('page errors: ' + errors.slice(0, 3).join(' | '));

/* the rules, held to every photograph drawn */
const catOf = line => line === 'iphone' ? 'phones' : out.lineCat[line] || '';
/* a photograph's licence, from its folder's ATTRIBUTION.json (bg-free, bg-web, bg-offer); the studio's own
   drawings and renders (assets/bg, assets/scenes, assets/showcase/bg) are the house's */
const LICENCE = {};
for (const dir of ['bg-free', 'bg-web', 'bg-offer']) {
  let d; try { d = JSON.parse(readFileSync(`${ROOT}/assets/${dir}/ATTRIBUTION.json`, 'utf8')); } catch (e) { continue; }
  const items = Array.isArray(d) ? d : d.items || d;
  for (const v of Array.isArray(items) ? items : Object.values(items)) {
    if (!v || !v.file) continue;
    const src = `assets/${dir}/${v.file}`;
    if (v.license) LICENCE[src] = v.license;
    else if (v.from && LICENCE[v.from] === undefined && /^assets\/(bg|scenes|showcase\/bg)\//.test(v.from)) LICENCE[src] = 'house';
  }
}
const HOUSE = /^assets\/(bg|scenes|showcase\/bg)\//;
const licenceOf = src => HOUSE.test(src) ? 'house' : LICENCE[src] || '';
const freeLicence = src => /^(house|cc0|public domain)$/i.test(licenceOf(src));
function breaks(r) {
  if (!r.src || r.clip) return [];
  const t = { ...(tags[r.src] || {}), ...(table.photos[r.src] || {}) }, why = [], cat = catOf(r.line);
  if (out.painted.includes(cat)) why.push('card line on a photograph');
  if (!freeLicence(r.src)) why.push(licenceOf(r.src) ? `credited (${licenceOf(r.src)})` : 'licence unknown');
  if (t.never) why.push('retired: ' + String(t.never).slice(0, 60));
  if (t.where && t.where !== r.metro) why.push(METROS.has(t.where) ? `${t.where} behind ${r.metro || 'no area'}` : `${t.where} (no metro)`);
  if (t.shows === 'scene' && t.suits && !t.suits.includes(cat)) why.push(`scene for ${t.suits.join('/')}`);
  return why;
}
const bad = [];
const tally = {};
for (const r of out.rows) {
  const k = `${r.from}|${r.line}`;
  const T = tally[k] || (tally[k] = { n: 0, photo: 0, kinds: {} });
  T.n++; T.kinds[r.kind] = (T.kinds[r.kind] || 0) + 1; if (r.src && !r.clip) T.photo++;
  const why = breaks(r);
  if (why.length) bad.push({ ...r, why });
}
const bySrc = {};
for (const b of bad) { const k = b.src; (bySrc[k] || (bySrc[k] = { n: 0, why: b.why, lines: new Set(), areas: new Set(), from: new Set() })).n++; bySrc[k].lines.add(b.line); bySrc[k].areas.add(b.area); bySrc[k].from.add(b.from); }
const photos = {};
for (const r of out.rows) if (r.src && !r.clip) { const k = r.src; (photos[k] || (photos[k] = { n: 0, lines: new Set(), areas: new Set() })).n++; photos[k].lines.add(r.line); photos[k].areas.add(r.area); }
console.log(`drew ${out.rows.length} grounds: ${out.rows.filter(r => r.from === 'line').length} line draws (${SEEDS} seeds x ${Object.keys(AREAS).length} areas), ${out.rows.filter(r => r.from === 'recipe').length} recipe draws`);
console.log(`photographs drawn: ${out.rows.filter(r => r.src && !r.clip).length}, distinct ${Object.keys(photos).length}; breaking a rule: ${bad.length} draws of ${Object.keys(bySrc).length} photographs`);
for (const [src, b] of Object.entries(bySrc).sort((a, b) => b[1].n - a[1].n))
  console.log(`  ${String(b.n).padStart(4)}  ${src.replace('assets/', '')}  [${b.why.join('; ')}]  lines ${[...b.lines].join(',')}  areas ${[...b.areas].join(',')}  via ${[...b.from].join(',')}`);
const json = arg('--json');
if (json) writeFileSync(json, JSON.stringify({ rows: out.rows, bad, tally, photos: Object.fromEntries(Object.entries(photos).map(([k, v]) => [k, { n: v.n, lines: [...v.lines], areas: [...v.areas] }])) }, null, 1));
if (process.argv.includes('--gate') && bad.length) process.exit(1);
