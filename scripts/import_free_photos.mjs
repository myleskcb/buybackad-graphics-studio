#!/usr/bin/env node
/* THE FREE-LICENCE PHOTOGRAPHS INTO THE LIBRARY (2026-11-21): assets/bg-free/, from the candidates
   scripts/fetch_free_photos.mjs or scripts/fetch_landmarks.mjs (2026-12-05) downloaded and the contact sheets passed (the ones turned down are listed in
   <staging>/rejected.json). Every photograph here is public domain or CC0: an ad needs no credit for it,
   though its ATTRIBUTION.json keeps where each came from. It writes:
     assets/bg-free/<file> and assets/bg-free/ATTRIBUTION.json;
     spec/ground-tags.json: a scene (a world any product stands in: a city, a road, a room), or for coins and
       gold the goods themselves, which stand only behind an ad for those goods;
     spec/full-grounds.json: a metro's photographs under places, the others into their lines' pools
       (roads: cars; gaming: gaming; coins: coins and silver; collect: the cards; gold: gold).
   Then: GFX_BASE=http://127.0.0.1:8899/ node scripts/build_full_grounds.mjs --measure, and
         node scripts/import_free_photos.mjs --prune   (a photograph measured dim leaves the pools)

   usage:  node scripts/import_free_photos.mjs <staging dir>
           node scripts/import_free_photos.mjs --prune */
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url).pathname, DIR = 'assets/bg-free/';
const SPEC = ROOT + 'spec/full-grounds.json', TAGS = ROOT + 'spec/ground-tags.json';
const spec = JSON.parse(readFileSync(SPEC, 'utf8')), tags = JSON.parse(readFileSync(TAGS, 'utf8'));
const POOLS_OF = { roads: ['cars'], gaming: ['gaming'], coins: ['coins', 'silver'], collect: ['pokemon', 'sports'], gold: ['gold'],
  // 2026-12-07: empty fields and courts behind the sports cards; clean tables and walls behind the lines with the fewest photographs
  sports: ['sports'], surfaces: ['computers', 'strips', 'pokemon', 'sports', 'gaming'] };
// a photograph of goods stands only behind an ad for those goods (fullad.js groundFits: never a coin behind gold jewellery)
const GOODS = { coins: { shows: 'product', subject: 'coins' }, gold: { shows: 'product', subject: 'gold' } };
/* A car group (spec/free-photo-queries.json, g.car: make, model, and for a classic the cut-outs it may stand behind):
   its photographs are that car, so they stand only behind an ad for the same make and model (fullad.js groundFits),
   in the cars pool (2026-12-07). */
const CARS = Object.fromEntries(JSON.parse(readFileSync(ROOT + 'spec/free-photo-queries.json', 'utf8')).groups.filter(g => g.car).map(g => [g.cat, g.car]));
for (const [k, c] of Object.entries(CARS)) {
  POOLS_OF[k] = ['cars'];
  GOODS[k] = { shows: 'product', subject: 'car', make: c.make, model: c.model, ...(c.cuts ? { cuts: c.cuts } : {}), ...(c.vehicle ? { vehicle: c.vehicle } : {}), ...(c.note ? { note: c.note } : {}) };
}
const FREE = /^(public domain|pd|cc0|cc-zero|cc zero)/i, CREDITED = /^cc[ -]by(-sa)?[ -]\d/i;
const save = () => { writeFileSync(SPEC, JSON.stringify(spec, null, 2) + '\n'); writeFileSync(TAGS, JSON.stringify(tags, null, 1) + '\n'); };

if (process.argv.includes('--prune')) {
  const dim = f => { const m = spec.photos[f]; return !m || m.L == null || m.L < spec.limits.minL || m.dark > spec.limits.maxDark; };
  let n = 0;
  for (const o of [spec.pools, spec.places || {}]) for (const k of Object.keys(o)) { const was = o[k].length; o[k] = o[k].filter(f => !f.startsWith(DIR) || !dim(f)); n += was - o[k].length; }
  save(); console.log(`pruned ${n} dim photographs from the pools and places`);
  process.exit(0);
}
const STG = process.argv[2]; if (!STG) { console.error('usage: node scripts/import_free_photos.mjs <staging dir> | --prune'); process.exit(2); }
const cand = JSON.parse(readFileSync(STG + '/candidates.json', 'utf8'));
const rejected = new Set(existsSync(STG + '/rejected.json') ? JSON.parse(readFileSync(STG + '/rejected.json', 'utf8')) : []);
/* read by eye too (2026-12-07): <staging>/overrides.json, file -> tag fields that differ from the group's (a Bronco
   Sport in the Bronco search stands behind the Bronco Sport cut-outs only), and <staging>/retouched.json, file -> what
   was blurred or blanked (licence plates, signs, bystanders), kept with the photograph's credit */
const readOpt = f => existsSync(STG + '/' + f) ? JSON.parse(readFileSync(STG + '/' + f, 'utf8')) : {};
const overrides = readOpt('overrides.json'), retouched = readOpt('retouched.json');
mkdirSync(ROOT + DIR, { recursive: true });
const credit = existsSync(ROOT + DIR + 'ATTRIBUTION.json') ? JSON.parse(readFileSync(ROOT + DIR + 'ATTRIBUTION.json', 'utf8')) : [];
const known = new Set(credit.map(c => c.file));
spec.places ||= {};
let added = 0;
for (const c of cand) {
  /* public domain and CC0 need no credit; CC BY and CC BY-SA (the owner's yes, 2026-12-08, for the cars Commons
     has no free photograph of) carry one on the ad (build_full_grounds.mjs creditOf, drawn by fullad.js) */
  if (rejected.has(c.file) || !(FREE.test(c.license) || CREDITED.test(c.license))) continue;
  const src = DIR + c.file;
  if (!known.has(c.file)) {
    copyFileSync(STG + '/' + c.file, ROOT + src);
    credit.push({ file: c.file, cat: c.group, query: c.query, title: c.title, artist: c.artist, license: c.license, usage: c.usage, credit: c.credit, page: c.page, width: c.width, height: c.height,
      ...(retouched[c.file] ? { retouched: retouched[c.file] } : {}) });
    known.add(c.file); added++;
  }
  // a city's photograph is of that place (fullad.js: never the Golden Gate behind a New York ad)
  tags.tags[src] ||= { ...(GOODS[c.group] || { shows: 'scene' }), ...(c.group.startsWith('geo-') ? { where: c.group.slice(4) } : {}), ...(overrides[c.file] || {}) };
  if (c.group.startsWith('geo-')) { const m = c.group.slice(4); spec.places[m] ||= []; if (!spec.places[m].includes(src)) spec.places[m].push(src); }
  else for (const p of POOLS_OF[c.group] || []) { spec.pools[p] ||= []; if (!spec.pools[p].includes(src)) spec.pools[p].push(src); }
}
// a photograph turned down after it came in leaves the library's pools too
for (const o of [spec.pools, spec.places]) for (const k of Object.keys(o)) o[k] = o[k].filter(f => !f.startsWith(DIR) || !rejected.has(f.slice(DIR.length)));
writeFileSync(ROOT + DIR + 'ATTRIBUTION.json', JSON.stringify(credit, null, 1) + '\n');
spec.version = new Date().toISOString().slice(0, 10);
save();
console.log(`added ${added} photographs to ${DIR}; ${credit.length} in all; places: ${Object.entries(spec.places).map(([k, v]) => k + ' ' + v.length).join(', ')}`);
