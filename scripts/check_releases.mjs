#!/usr/bin/env node
/* WHICH RELEASES HAVE NO PICTURE (2026-12-05).

   The owner: "we need to keep it updated and all new releases for all categories". spec/releases.json lists
   what has come out in each line the shop buys; this finds each one's pictures (assets/cutouts by its
   `match`; an iPhone's models in motion/phones too) and says, newest first, which have none that is real (a
   painted stand-in, named painted in spec/product-demand.json, does not count) and which finishes have no
   picture. A picture the owner rejected or one flagged (assets/approved-assets.json, cutout-flags.json) does
   not count either.

   usage: node scripts/check_releases.mjs [--strict]   (--strict exits 1 when a release in the last 90 days has no real picture) */
import { readFileSync, readdirSync } from 'node:fs';
const ROOT = new URL('../', import.meta.url).pathname;
const read = f => JSON.parse(readFileSync(ROOT + f, 'utf8'));
const R = read('spec/releases.json'), DEMAND = read('spec/product-demand.json').lines, GRID = read('assets/approved-assets.json')['asset-grid-v1'];
const FLAGS = read('assets/cutout-flags.json'), PHONES = read('motion/phones/index.json').phones || [];
const barred = new Set([...(GRID.rejected || []), ...Object.keys(GRID.verifiedBad || {}), ...Object.keys(FLAGS).filter(k => !k.startsWith('_'))]);
const painted = new Set(Object.values(DEMAND).flatMap(l => (l && l.pictures) || []).filter(p => /painted/i.test(p[2] || '')).map(p => p[0]));
const CUTS = readdirSync(ROOT + 'assets/cutouts').filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5)).filter(f => !barred.has(f));
const today = new Date(), days = d => Math.round((today - new Date(d)) / 864e5);
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

const rows = R.releases.slice().sort((a, b) => String(b.released).localeCompare(String(a.released))).map(r => {
  const re = new RegExp(r.match, 'i'), pics = CUTS.filter(f => re.test(f)), real = pics.filter(f => !painted.has(f) && !/^painted-/.test(f));
  const engine = r.phones ? PHONES.filter(p => p.model === r.phones && p.ok !== false) : [];
  // a finish is shown when a picture's name holds it as whole words ("blue" is not "sky-blue", "white" not "cloud-white")
  const names = [...real.map(norm), ...engine.map(p => norm(p.finish))];
  const MOD = 'sky|mist|cloud|star|deep|space|cosmic|light|dark|soft|night|pearl|radiant|cobalt|alpine|sierra|rose|natural|desert|white|black|blue';
  const missing = (r.finishes || []).filter(f => { const t = norm(f), whole = new RegExp('(^|-)' + t + '(-|$)'), modified = new RegExp('(^|-)(' + MOD + ')-' + t + '(-|$)');
    return !names.some(s => whole.test(s) && !modified.test(s)); });
  return { r, pics, real, engine, missing, age: days(r.released) };
});
let worst = 0;
console.log(`Release check (spec/releases.json, researched ${R.checked}): ${rows.length} releases\n`);
for (const x of rows){
  const have = x.real.length + x.engine.length, mark = !have ? 'NONE ' : x.missing.length ? 'some ' : 'ok   ';
  if (!have && x.age <= 90) worst++;
  const parts = [x.real.length ? `${x.real.length} real` : '', x.engine.length ? `${x.engine.length} engine phones` : '', x.pics.length - x.real.length ? `${x.pics.length - x.real.length} painted` : ''].filter(Boolean).join(', ') || 'no picture';
  console.log(`${mark} ${x.r.released}  ${x.r.name.padEnd(44)} ${parts}${x.missing.length ? '; no picture in ' + x.missing.join(', ') : ''}`);
}
const none = rows.filter(x => !x.real.length && !x.engine.length);
console.log(`\n${none.length} of ${rows.length} releases have no real picture; ${rows.filter(x => x.missing.length).length} are missing finishes.`);
if (process.argv.includes('--strict') && worst) { console.log(`${worst} released in the last 90 days with no real picture.`); process.exit(1); }
