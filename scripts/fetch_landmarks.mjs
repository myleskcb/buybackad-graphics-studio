#!/usr/bin/env node
/* THE LIBRARY'S CITY PHOTOGRAPHS, BY THE LANDMARKS PEOPLE KNOW (2026-12-05).

   The owner: "these aerial shots are looking hard to recognize", "landmarks people know or famous photos
   relevant per city". The metros' photographs (spec/full-grounds.json places) came from searches for a city's
   skyline and its aerial view (scripts/fetch_free_photos.mjs), and a rooftop grid from a plane is no city
   anyone knows. This fetches the candidates the way a customer's own gallery is found (netlify/lib/
   placephotos.mjs: the landmarks each metro is known for, netlify/lib/landmarks.mjs, public domain and CC0
   only), for the twenty metros the library holds (motion/metros.js), so an ad whose area is in one stands on
   the Santa Monica Pier or the Griffith Observatory before its owner has approved a photograph of their own.

   Nothing goes into assets/ here. The candidates are read by eye on contact sheets (<staging>/sheet-<metro>.jpg);
   the ones turned down go in <staging>/rejected.json; then scripts/import_free_photos.mjs <staging> brings in
   the rest, as it does for fetch_free_photos.mjs's (same candidates.json).

   usage:  node scripts/fetch_landmarks.mjs <staging dir> [metro ...]      (e.g. los-angeles new-york)
   needs:  python3 with Pillow (the re-encode: JPEG 64, 1920 pixels at most, and the contact sheets) */
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { findPlacePhotos, thumbAt, PLACE_UA } from '../netlify/lib/placephotos.mjs';
import { LANDMARK_METROS } from '../netlify/lib/landmarks.mjs';
import { METROS } from '../motion/metros.js';

const ROOT = new URL('../', import.meta.url).pathname;
const OUT = process.argv[2]; if (!OUT) { console.error('usage: node scripts/fetch_landmarks.mjs <staging dir> [metro ...]'); process.exit(2); }
const only = process.argv.slice(3);
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WANT = 10;   // candidates a metro keeps, before the contact sheet

/* Commons asks for one request at a time from a script, and says so with a 429 */
async function getJSON(u) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(u, { headers: { 'User-Agent': PLACE_UA, 'Api-User-Agent': PLACE_UA } });
    if (r.ok) { const j = await r.json(); if (!j.error) return j; if (j.error.code !== 'maxlag') throw new Error(j.error.code); }
    else if (r.status !== 429 && r.status < 500) throw new Error('commons ' + r.status);
    await sleep(5000 * (i + 1));
  }
  throw new Error('gave up');
}
async function getFile(url, to) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': PLACE_UA } });
    if (r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; }
    if (!r.ok) return false;
    const buf = Buffer.from(await r.arrayBuffer());
    if (!(buf[0] === 0xff && buf[1] === 0xd8) && !(buf[0] === 0x89 && buf[1] === 0x50)) return false;
    writeFileSync(to, buf); return true;
  }
  return false;
}
const PY_ENCODE = 'import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB")\nim.thumbnail((1920,1920))\nim.save(sys.argv[2],"JPEG",quality=64,optimize=True,progressive=True)';
const PY_SHEET = 'import sys,json\nfrom PIL import Image,ImageDraw\nd=json.load(open(sys.argv[1]));W,H=360,240;cols=4;rows=max(1,(len(d)+cols-1)//cols)\ns=Image.new("RGB",(cols*W,rows*(H+18)),"white");g=ImageDraw.Draw(s)\nfor i,(f,label) in enumerate(d):\n  im=Image.open(f).convert("RGB");im.thumbnail((W,H));x,y=(i%cols)*W,(i//cols)*(H+18);s.paste(im,(x,y));g.text((x+3,y+H+3),label[:52],fill="black")\ns.save(sys.argv[2],quality=80)';

const credit = JSON.parse(readFileSync(ROOT + 'assets/bg-free/ATTRIBUTION.json', 'utf8'));
const prev = existsSync(OUT + '/candidates.json') ? JSON.parse(readFileSync(OUT + '/candidates.json', 'utf8')) : [];
const out = [...prev], seen = new Set([...credit.map((c) => c.title), ...prev.map((c) => c.title)]);
const held = new Set(METROS.map((m) => m.key));
// the ones turned down on a contact sheet do not count towards a metro's ten (a second run looks again)
const turnedDown = new Set(existsSync(OUT + '/rejected.json') ? JSON.parse(readFileSync(OUT + '/rejected.json', 'utf8')) : []);
for (const M of LANDMARK_METROS.filter((m) => held.has(m.key) && (!only.length || only.includes(m.key)))) {
  const group = 'geo-' + M.key;
  // the next free number for this metro's files: past every one the library has had, and every candidate here
  const used = [...credit.map((c) => c.file), ...out.map((c) => c.file)].filter((f) => f.startsWith(group + '-')).map((f) => +f.slice(group.length + 1).replace(/\.jpg$/, '') || 0);
  let n = Math.max(0, ...used);
  let have = out.filter((c) => c.group === group && !turnedDown.has(c.file)).length;
  if (have >= WANT) { console.log(`== ${M.key}: ${have} already`); continue; }
  const centre = { lat: M.lat, lon: M.lon, city: M.name.split(/[–-]/)[0].trim(), state: '' };
  let found;
  try { found = await findPlacePhotos(centre, { fetchJson: getJSON, concurrency: 1, limit: 24, landmarks: 16, sleep: (ms) => sleep(Math.max(ms, 1200)) }); }
  catch (e) { console.warn(M.key, 'search failed:', e.message); continue; }
  const sheet = [];
  for (const s of found.photos) {
    if (have >= WANT) break;
    if (seen.has(s.title) || s.tier === 2) continue;   // the library takes the landmarks and the town's own, not the surroundings
    const file = `${group}-${++n}.jpg`, raw = `${OUT}/.raw-${file}`;
    await sleep(1500);
    if (!(await getFile(thumbAt(s.thumb, 1920), raw))) { console.warn('download failed:', s.title); n--; continue; }
    try { execFileSync('python3', ['-I', '-c', PY_ENCODE, raw, `${OUT}/${file}`], { stdio: 'ignore' }); }
    catch (e) { console.warn('re-encode failed:', s.title); n--; try { unlinkSync(raw); } catch (_) {} continue; }
    unlinkSync(raw);
    const kb = Math.round(statSync(`${OUT}/${file}`).size / 1024);
    out.push({ group, file, query: s.landmark || 'town', title: s.title, artist: s.artist, license: s.license, usage: s.license, credit: '', page: s.page, width: s.w, height: s.h, year: s.year, desc: s.desc, kb, landmark: s.landmark, score: s.score });
    seen.add(s.title); have++; sheet.push([`${OUT}/${file}`, `${file.replace(/\.jpg$/, '')} ${s.landmark || s.subject}`]);
    writeFileSync(OUT + '/candidates.json', JSON.stringify(out, null, 1));
    console.log(`${file}  ${kb} KB  ${s.license}  ${(s.landmark || '-').padEnd(24)} ${s.title.slice(5, 80)}`);
  }
  if (sheet.length) {
    writeFileSync(`${OUT}/.sheet-${M.key}.json`, JSON.stringify(sheet));
    execFileSync('python3', ['-I', '-c', PY_SHEET, `${OUT}/.sheet-${M.key}.json`, `${OUT}/sheet-${M.key}.jpg`]);
  }
  console.log(`== ${M.key}: ${have} of ${WANT}`);
  await sleep(3000);
}
console.log(`done: ${out.length} candidates in ${OUT}`);
