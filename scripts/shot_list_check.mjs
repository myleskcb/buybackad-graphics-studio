#!/usr/bin/env node
/* WHICH OF THE SHOTS PEOPLE KNOW THE LIBRARY HAS (spec/shot-lists.json, DESIGN-LAW 189).

   For each metro the library holds, each shot on its list: the library's photographs that match it (by their
   title, or the landmark they were found under), or "missing". Off-limits shots are listed as such.
   A town's list (Long Beach, Seal Beach, Laguna Beach…) is read against its own landmarks (spec/full-grounds.json
   towns, fullad.js townOf).

   usage:  node scripts/shot_list_check.mjs [--json]      (--json: the table as JSON, for a contact sheet) */
import { readFileSync } from 'node:fs';
const ROOT = new URL('../', import.meta.url).pathname;
const lists = JSON.parse(readFileSync(ROOT + 'spec/shot-lists.json', 'utf8'));
const grounds = JSON.parse(readFileSync(ROOT + 'spec/full-grounds.json', 'utf8'));
const credit = JSON.parse(readFileSync(ROOT + 'assets/bg-free/ATTRIBUTION.json', 'utf8'));
const byFile = new Map(credit.map((c) => [c.file, c]));
// the landmarks' own credits too (assets/landmarks: main's towns), and the file's name with its dashes as spaces
try { for (const c of JSON.parse(readFileSync(ROOT + 'assets/landmarks/ATTRIBUTION.json', 'utf8'))) if (c && c.file) byFile.set(c.file, c); } catch (e) { /* none */ }
const words = (f) => { const c = byFile.get(f.split('/').pop()) || {}; return [c.title, c.landmark, c.query, f, f.replace(/[-_]+/g, ' ')].filter(Boolean).join(' ').toLowerCase(); };

const out = [];
for (const [metro, shots] of Object.entries(lists)) {
  if (metro === '_') continue;
  // a metro's places, or a town's own landmarks (spec/full-grounds.json towns), or none yet
  const places = grounds.places[metro] || (grounds.towns || {})[metro] || [];
  const used = new Set();
  const rows = shots.map((s) => {
    if (s.off) return { shot: s.shot, off: s.off, files: [] };
    const re = new RegExp(s.match, 'i');
    const files = places.filter((f) => re.test(words(f)) && !used.has(f));
    files.forEach((f) => used.add(f));
    return { shot: s.shot, files };
  });
  out.push({ metro, rows, extra: places.filter((f) => !used.has(f)) });
}
if (process.argv.includes('--json')) { console.log(JSON.stringify(out)); process.exit(0); }
let have = 0, want = 0;
for (const { metro, rows, extra } of out) {
  const on = rows.filter((r) => !r.off), got = on.filter((r) => r.files.length);
  have += got.length; want += on.length;
  console.log(`\n${metro}: ${got.length} of ${on.length} shots`);
  for (const r of rows) console.log('  ' + (r.off ? 'off   ' : r.files.length ? 'have  ' : 'MISS  ') + r.shot + (r.off ? ' (' + r.off + ')' : r.files.length ? ' · ' + r.files.map((f) => f.split('/').pop().replace(/\.jpg$/, '')).join(', ') : ''));
  if (extra.length) console.log('  also  ' + extra.map((f) => f.split('/').pop().replace(/\.jpg$/, '')).join(', '));
}
console.log(`\nshot lists: ${have} of ${want} shots the library has`);
