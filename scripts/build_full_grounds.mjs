#!/usr/bin/env node
/* WHAT THE FULL AD STANDS ON: motion/full-grounds.js, from spec/full-grounds.json.

   The owner, 2026-11-18: "how come none of the videos use a BG?", "also only have 1 BG style?!".
   The full ad (motion/fullad.js) drew three gradients of its pair's own colours and nothing else.
   It now draws, by the seed, a photograph from its category's pool, one of the engine's drawn
   scenes, or the house gradient, in the shares the table sets (spec/full-grounds.json, dated).

   This writes the site's copy of that table (the site cannot read spec/), with each pooled
   photograph's measured brightness and colour, which fullad.js uses to keep a card to two colour
   families (rule 139): a photograph whose own colour is strong is drawn only beside a pair of its
   family.

   usage:  node scripts/build_full_grounds.mjs                 # rewrite motion/full-grounds.js
           GFX_BASE=http://127.0.0.1:8931/ node scripts/build_full_grounds.mjs --measure
                                                               # read each photograph into the table first
           node scripts/build_full_grounds.mjs --check         # exit 1 if stale, or a pooled photograph is
                                                               # missing, unmeasured, dark or uncredited, or
                                                               # a card line could stand on a photograph

   THE CARD ADS STAND ON PAINTED GROUNDS (DESIGN-LAW 177, 2026-11-24): spec.painted names the categories
   whose ads never stand on a photograph (the trading cards: their makers' art, the players' faces, and
   the credited bg-web photographs the owner's rule keeps off a card ad, rules 161 and 170). Their pools
   stay empty, their recipes carry no photograph into GROUND_PHOTOS, and fullad.js groundFor reads
   GROUND_PAINTED to keep the area's place photographs from them too. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';

const ROOT = new URL('../', import.meta.url).pathname, SRC = ROOT + 'spec/full-grounds.json', OUT = ROOT + 'motion/full-grounds.js';
const spec = JSON.parse(readFileSync(SRC, 'utf8'));
const subjects = JSON.parse(readFileSync(ROOT + 'motion/subjects.json', 'utf8')).subjects;
/* the areas' own places (2026-11-21, spec.places: a metro's skyline, aerials and landmarks, joined to every
   line's pool where the ad's area is in that metro, motion/metros.js) are pooled photographs too */
/* the towns' own landmarks (2026-12-07, spec.towns: the owner, "Long Beach specific", "clean good looking
   landmarks per location"): an ad whose area names a town that has some stands on its town's, drawn in their
   own colours (fullad.js groundFor: town), so they are pooled, measured and credited like any other */
const pooled = [...new Set([...Object.values(spec.pools).flat(), ...Object.values(spec.places || {}).flat(), ...Object.values(spec.towns || {}).flat()])];
/* the cards' own photographs (motion/recipes.json, the rebuild of 2026-11-18): a rebuilt recipe may stand
   on the photograph its card stood on, where that fits the product its seed drew and is not dim (the
   owner: "not low exposure dark images..."); measured here as the pools are, and marked dim where under
   the limits (fullad.js groundFor passes over a dim one), never pooled for other ads */
const RECIPES = existsSync(ROOT + 'motion/recipes.json') ? JSON.parse(readFileSync(ROOT + 'motion/recipes.json', 'utf8')).recipes || [] : [];
const PAINTED = spec.painted || [];   // a card recipe's photograph is never one the engine knows (rule 177)
const carded = [...new Set(RECIPES.filter(r => r.ground_photo && r.ground_photo.src && !PAINTED.includes(r.cat)).map(r => r.ground_photo.src))].filter(f => !pooled.includes(f)).sort();

if (process.argv.includes('--measure')) {
  const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8931/').replace(/\/?$/, '/');
  const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(BASE + '404.html');
  const got = await p.evaluate(async ({ files, base }) => {
    const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const oklch = (r, g, b) => {
      const R = lin(r), G = lin(g), B = lin(b);
      const l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
      const a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, bb = .0259040371 * l + .7827717662 * m - .808675766 * s;
      return [Math.hypot(a, bb), (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360];
    };
    const out = {};
    for (const f of files) {
      const img = new Image(); img.src = base + f;
      try { await img.decode(); } catch (e) { out[f] = { error: 'did not load' }; continue; }
      const c = document.createElement('canvas'); c.width = 120; c.height = 80; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 120, 80);
      const d = g.getImageData(0, 0, 120, 80).data, n = d.length / 4;
      let L = 0, dark = 0, sx = 0, sy = 0, sw = 0; const Cs = [];
      for (let i = 0; i < d.length; i += 4) {
        const l = .2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]); L += l; if (l < .03) dark++;
        const [C, h] = oklch(d[i], d[i + 1], d[i + 2]);
        if (C >= .08) { Cs.push(C); sx += Math.cos(h * Math.PI / 180) * C; sy += Math.sin(h * Math.PI / 180) * C; sw += C; }
      }
      Cs.sort((u, v) => u - v);
      const strong = Cs.length / n >= .15;
      out[f] = { w: img.naturalWidth, h: img.naturalHeight, L: +(L / n).toFixed(3), dark: +(dark / n).toFixed(3),
        hue: strong ? Math.round((Math.atan2(sy, sx) * 180 / Math.PI + 360) % 360) : null, C: strong ? +Cs[Cs.length >> 1].toFixed(3) : 0, share: +(Cs.length / n).toFixed(2) };
    }
    return out;
  }, { files: [...pooled, ...carded], base: BASE });
  await b.close();
  for (const [f, m] of Object.entries(got)) spec.photos[f] = { ...(spec.photos[f] || {}), ...m };
  writeFileSync(SRC, JSON.stringify(spec, null, 2) + '\n');
  console.log(`measured ${Object.keys(got).length} photographs into spec/full-grounds.json`);
}

// the line's pool: its category (motion/subjects.json), the iPhone line's 'phones'
const lineCat = Object.fromEntries(subjects.map(s => [s.key, s.cat]));
/* what each photograph shows (spec/ground-tags.json, read by eye: "ideally bg and assets line up",
   2026-11-18): a scene or a photograph of goods, the make and model of a vehicle or a phone, and the
   floor a scene's product stands on; fullad.js draws a photograph only beside a product it shows,
   and frames a scene so its floor is the product's foot */
const TAGS = existsSync(ROOT + 'spec/ground-tags.json') ? JSON.parse(readFileSync(ROOT + 'spec/ground-tags.json', 'utf8')).tags : {};
const TAG_KEYS = ['shows', 'subject', 'make', 'model', 'vehicle', 'floor', 'never', 'cuts', 'where', 'suits', 'town'];
const dim = m => m.L < spec.limits.minL || m.dark > spec.limits.maxDark;
/* A photograph whose licence asks for a credit (CC BY, CC BY-SA) carries its line, and fullad.js draws it small on
   the ad. Only credited car photographs reach an ad (below, and _ground_licence.mjs creditedCar: the owner,
   2026-12-11, "sure yes"); every other line stands on public domain and CC0 (DESIGN-LAW 161, 170, 190). Read from each library's ATTRIBUTION.json: its artist and licence, and "modified",
   since the ad crops and grades every photograph. Public domain, CC0 and the owner's own work need none. */
const FREE_LICENCE = /^(public domain|pd\b|pd-|cc0|cc-zero|cc zero|own work)/i;
export const creditOf = c => {
  // the artist as Commons gives it, tidied: no talk links, wiki signatures ("--Name 02:50, 18 March"), Flickr's
  // "from Place" or stray punctuation; credit_name, where a file's own field is wrong, is read by eye from its page
  const who = String(c.credit_name || c.artist || '').replace(/\s*\((talk|contribs?)\)/gi, '').replace(/^(photo|own work)\s*(by|:)?\s*/i, '')
    .replace(/\s+--.*$/, '').replace(/\s+from\s+.*$/i, '').replace(/\s+/g, ' ').replace(/^[\s\u2013\u2014:,-]+|[\s\u2013\u2014:;,.-]+$/g, '').trim().slice(0, 40);
  const lic = String(c.license || '').replace(/^cc[ -]/i, 'CC ').replace(/-sa/i, '-SA').replace(/\bby\b/i, 'BY').replace(/-(\d)/, ' $1');
  return `Photo: ${who || 'Wikimedia Commons'} / ${lic} (modified)`;
};
const CREDITS = {};
for (const d of ['bg-web', 'bg-offer', 'bg-free']) {
  const f = ROOT + 'assets/' + d + '/ATTRIBUTION.json'; if (!existsSync(f)) continue;
  for (const c of JSON.parse(readFileSync(f, 'utf8'))) if (c.file && c.license && !FREE_LICENCE.test(c.license)) CREDITS['assets/' + d + '/' + c.file] = creditOf(c);
}
/* FREE LICENCE, OR NOT DRAWN (2026-12-06; the owner's rule since 2026-11-21, DESIGN-LAW 161 and 170: a photograph
   behind a paid ad is public domain or CC0 and needs no credit). The table had kept credited bg-web and bg-offer
   photographs (a CC BY-SA coin album, a gold display, a gaming room; the cards' own AirPods and Ray-Ban shots) in
   the pools and as recipes' hints, so an ad could stand on one. A photograph's licence is its folder's
   ATTRIBUTION.json (scripts/_ground_licence.mjs). Only a free one, never retired (ground-tags never), reaches
   GROUND_PHOTOS, and the pools and places the site reads hold only those; --check fails a pool or place that
   still names another. */
const { licenceOf, freeLicence, mayDraw } = await import(new URL('./_ground_licence.mjs', import.meta.url).href);
// a credited photograph of a car behind that car's own ad, with its credit, since 2026-12-11 (_ground_licence.mjs creditedCar)
const drawable = f => mayDraw(f, TAGS[f]) && !(TAGS[f] && TAGS[f].never);
const photos = Object.fromEntries([...pooled, ...carded].filter(f => spec.photos[f] && !spec.photos[f].error && drawable(f)).map(f => {
  const m = spec.photos[f], t = TAGS[f] || {}, card = !pooled.includes(f);
  return [f, { focus: m.focus || [.5, .5], L: m.L, hue: m.hue, C: m.C, w: m.w, h: m.h, ...Object.fromEntries(TAG_KEYS.filter(k => t[k] != null && t[k] !== '').map(k => [k, t[k]])), ...(card ? { card: true } : {}), ...(card && dim(m) ? { dim: true } : {}), ...(CREDITS[f] ? { credit: CREDITS[f] } : {}) }];
}));
const untagged = pooled.filter(f => !TAGS[f]);
const text = `/* MADE FROM spec/full-grounds.json BY scripts/build_full_grounds.mjs (version ${spec.version}).
   Never type into it: change the table, then run the script. What the full ad stands on: the shares of
   a seed's draw, the drawn scenes, and each category's photographs with their measured colour. */
export const GROUND_VERSION = ${JSON.stringify(spec.version)};
export const GROUND_SHARES = ${JSON.stringify(spec.shares)};
export const GROUND_HOUSE = ${JSON.stringify(spec.house)};
export const GROUND_SCENES = ${JSON.stringify(spec.scenes)};
export const GROUND_GRADIENTS = ${JSON.stringify(spec.gradients || [])};
export const GROUND_PATTERNS = ${JSON.stringify(spec.patterns || [])};
export const GROUND_POOLS = ${JSON.stringify(Object.fromEntries(Object.entries(spec.pools).map(([k, L]) => [k, L.filter(f => photos[f])])))};
export const GROUND_PLACES = ${JSON.stringify(Object.fromEntries(Object.entries(spec.places || {}).map(([k, L]) => [k, L.filter(f => photos[f])])))};
export const GROUND_TOWNS = ${JSON.stringify(Object.fromEntries(Object.entries(spec.towns || {}).map(([k, L]) => [k, L.filter(f => photos[f])])))};
export const GROUND_LINE_PATTERNS = ${JSON.stringify(spec.line_patterns || {})};
export const GROUND_LINE_CAT = ${JSON.stringify(lineCat)};
export const GROUND_PAINTED = ${JSON.stringify(PAINTED)};
export const GROUND_PHOTOS = ${JSON.stringify(photos)};
`;

if (process.argv.includes('--check')) {
  const bad = [];
  const now = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  if (now !== text) bad.push('motion/full-grounds.js is stale: run node scripts/build_full_grounds.mjs');
  for (const f of untagged) bad.push(`${f} is pooled but not tagged in spec/ground-tags.json (what it shows, its floor)`);
  const credit = {};
  const credited = f => {
    const dir = f.slice(0, f.lastIndexOf('/')), base = f.slice(f.lastIndexOf('/') + 1);
    if (!(dir in credit)) { try { credit[dir] = JSON.parse(readFileSync(ROOT + dir + '/ATTRIBUTION.json', 'utf8')); } catch (e) { credit[dir] = null; } }
    const A = credit[dir]; if (!A) return false;
    return Array.isArray(A) ? A.some(r => r && r.file === base) : !!(A[base] || A[base.replace(/\.[a-z]+$/i, '')]);
  };
  for (const f of carded) { const m = spec.photos[f]; if (!m || (m.L == null && !m.error)) bad.push(`${f}: a card's photograph, not measured (run --measure)`); }
  for (const f of pooled) {
    const m = spec.photos[f];
    if (!existsSync(ROOT + f)) bad.push(`${f}: missing`);
    else if (!m || m.L == null) bad.push(`${f}: not measured (run --measure)`);
    else if (m.L < spec.limits.minL || m.dark > spec.limits.maxDark) bad.push(`${f}: too dark (L ${m.L}, ${Math.round(m.dark * 100)}% near black)`);
    if (!credited(f)) bad.push(`${f}: no credit in its folder's ATTRIBUTION.json`);
    else if (!mayDraw(f, TAGS[f])) bad.push(`${f}: pooled, but its licence is ${licenceOf(f) || 'unknown'}: a paid ad stands only on public domain, CC0 or the house's own (rules 161, 170), or a credited car photograph tagged as that car's own`);
    else if (!freeLicence(f) && !CREDITS[f]) bad.push(`${f}: a credited car photograph with no credit line`);
    if (TAGS[f] && TAGS[f].never) bad.push(`${f}: pooled, but retired in spec/ground-tags.json (${String(TAGS[f].never).slice(0, 80)})`);
  }
  // every gradient and pattern the table names is one the engine paints (motion/decor.js PAIR_GRADIENTS, FULL_PATTERNS)
  const decor = readFileSync(ROOT + 'motion/decor.js', 'utf8'), listed = name => JSON.parse((new RegExp(`export const ${name} = (\\[[^\\]]*\\])`).exec(decor) || [, '[]'])[1].replace(/\s+/g, ' '));
  for (const [k, painter] of [['gradients', 'PAIR_GRADIENTS'], ['patterns', 'FULL_PATTERNS']]) { const known = listed(painter); for (const g of spec[k] || []) if (!known.includes(g)) bad.push(`${k}: ${g} is not one motion/decor.js paints (${painter})`); }
  { const known = listed('FULL_PATTERNS'); for (const [cat, L] of Object.entries(spec.line_patterns || {})) for (const g of L) if (!known.includes(g)) bad.push(`line_patterns ${cat}: ${g} is not one motion/decor.js paints (FULL_PATTERNS)`); }
  const noPool = subjects.filter(s => !(s.cat in spec.pools)).map(s => s.key);
  if (noPool.length) bad.push('lines whose category has no pool entry: ' + noPool.join(', '));
  // a card ad stands on a painted ground (rule 177): no photograph in a painted category's pool, every line whose goods
  // are trading cards (motion/full-points.js kindOf) in a painted category, and no card recipe carrying a photograph
  for (const cat of PAINTED) if ((spec.pools[cat] || []).length) bad.push(`pools ${cat}: a painted category (spec.painted) holds ${spec.pools[cat].length} photographs`);
  const { kindOf } = await import(new URL('../motion/full-points.js', import.meta.url).href);
  for (const s of subjects) if (kindOf(s.key) === 'cards' && !PAINTED.includes(s.cat)) bad.push(`${s.key}: its goods are trading cards, but its category ${s.cat} is not in spec.painted`);
  const photoed = RECIPES.filter(r => PAINTED.includes(r.cat) && r.ground_photo);
  if (photoed.length) bad.push(`${photoed.length} card recipes carry a ground photograph (motion/recipes.json, e.g. ${photoed[0].id}): run node scripts/build_recipes.mjs`);
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  console.log(`motion/full-grounds.js is current: ${carded.length} cards' own photographs (${carded.filter(f => spec.photos[f] && spec.photos[f].L != null && dim(spec.photos[f])).length} dim), ${pooled.length} photographs in ${Object.keys(spec.pools).length} pools and ${Object.keys(spec.places || {}).length} places, ${PAINTED.length} categories painted only (${PAINTED.join(', ')}), ${spec.scenes.length} scenes, ${(spec.gradients || []).length} gradients, ${(spec.patterns || []).length} patterns, version ${spec.version}`);
} else {
  writeFileSync(OUT, text);
  console.log(`wrote motion/full-grounds.js: ${Object.keys(photos).length} photographs, ${spec.scenes.length} scenes, shares ${JSON.stringify(spec.shares)}`);
}
