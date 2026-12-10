#!/usr/bin/env node
/* THE MISSING SHOTS, LOOKED FOR (spec/shot-lists.json; the owner, 2026-12-07: "fix these missing?").

   For each shot scripts/shot_list_check.mjs finds missing, Commons is searched by the shot's own name in its
   town, and in Carol M. Highsmith's archive (public domain, given to the Library of Congress: most of
   America's landmarks, in colour, at full size). Each answer is scored as a customer's are (placephotos.mjs
   scorePage: the never-list, public domain and CC0 only); a shot's candidate must name it (its match words in
   the title, description or a category) and must not be a view from the air. The best three of each are
   downloaded and re-encoded (JPEG 64, 1920 pixels at most) for a contact sheet per city; the ones turned down go
   in <staging>/rejected.json, and scripts/import_free_photos.mjs <staging> brings in the rest.

   usage:  node scripts/fetch_shots.mjs <staging dir> [metro ...]
   needs:  python3 with Pillow */
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { scorePage, thumbAt, PLACE_UA, COMMONS_API } from '../netlify/lib/placephotos.mjs';

const ROOT = new URL('../', import.meta.url).pathname;
const OUT = process.argv[2]; if (!OUT) { console.error('usage: node scripts/fetch_shots.mjs <staging dir> [metro ...]'); process.exit(2); }
const only = process.argv.slice(3);
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EACH = 3;
const TOWN = { 'los-angeles': 'Los Angeles', 'long-beach': 'Long Beach', 'orange-county': 'California', 'new-york': 'New York', chicago: 'Chicago', dallas: 'Dallas', houston: 'Houston',
  atlanta: 'Atlanta', washington: 'Washington', philadelphia: 'Philadelphia', miami: 'Miami', phoenix: 'Arizona', boston: 'Boston', 'inland-empire': 'California', 'san-francisco': 'San Francisco',
  detroit: 'Detroit', seattle: 'Seattle', tampa: 'Florida', 'san-diego': 'San Diego', denver: 'Colorado', orlando: 'Florida', minneapolis: 'Minnesota' };

async function getJSON(u) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(u, { headers: { 'User-Agent': PLACE_UA, 'Api-User-Agent': PLACE_UA } }).catch(() => null);
    if (r && r.ok) { const j = await r.json(); if (!j.error) return j; if (j.error.code !== 'maxlag') throw new Error(j.error.code); }
    else if (r && r.status !== 429 && r.status < 500) throw new Error('commons ' + r.status);
    await sleep(5000 * (i + 1));
  }
  throw new Error('gave up');
}
async function getFile(url, to) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': PLACE_UA } }).catch(() => null);
    if (!r || r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; }
    if (!r.ok) return false;
    const buf = Buffer.from(await r.arrayBuffer());
    if (!(buf[0] === 0xff && buf[1] === 0xd8) && !(buf[0] === 0x89 && buf[1] === 0x50)) return false;
    writeFileSync(to, buf); return true;
  }
  return false;
}
const PY_ENCODE = 'import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB")\nim.thumbnail((1920,1920))\nim.save(sys.argv[2],"JPEG",quality=64,optimize=True,progressive=True)';
const PY_SHEET = 'import sys,json\nfrom PIL import Image,ImageDraw\nd=json.load(open(sys.argv[1]));W,H=360,240;cols=3;rows=max(1,(len(d)+cols-1)//cols)\ns=Image.new("RGB",(cols*W,rows*(H+18)),"white");g=ImageDraw.Draw(s)\nfor i,(f,label) in enumerate(d):\n  im=Image.open(f).convert("RGB");im.thumbnail((W,H));x,y=(i%cols)*W,(i//cols)*(H+18);s.paste(im,(x,y));g.text((x+3,y+H+3),label[:56],fill="black")\ns.save(sys.argv[2],quality=80)';
const IMAGEINFO = '&prop=imageinfo|categories|coordinates&colimit=max&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=LicenseShortName|Restrictions|ImageDescription|Artist|DateTimeOriginal&cllimit=max&clshow=!hidden&iiurlwidth=500';
const search = (q) => `${COMMONS_API}?action=query&format=json&maxlag=5&generator=search&gsrnamespace=6&gsrlimit=40&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}${IMAGEINFO}`;

const table = JSON.parse(execFileSync(process.execPath, [ROOT + 'scripts/shot_list_check.mjs', '--json'], { encoding: 'utf8' }));
const credit = JSON.parse(readFileSync(ROOT + 'assets/bg-free/ATTRIBUTION.json', 'utf8'));
const prev = existsSync(OUT + '/candidates.json') ? JSON.parse(readFileSync(OUT + '/candidates.json', 'utf8')) : [];
const out = [...prev], seen = new Set([...credit.map((c) => c.title), ...prev.map((c) => c.title)]);
const lists = JSON.parse(readFileSync(ROOT + 'spec/shot-lists.json', 'utf8'));

for (const { metro, rows } of table) {
  if (only.length && !only.includes(metro)) continue;
  // a metro's name, or a town's own (seal-beach: "Seal Beach" California)
  const group = 'geo-' + metro, town = TOWN[metro] || metro.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) + ' California';
  const used = [...credit.map((c) => c.file), ...out.map((c) => c.file)].filter((f) => f.startsWith(group + '-')).map((f) => +f.slice(group.length + 1).replace(/\.jpg$/, '') || 0);
  let n = Math.max(0, ...used);
  const sheet = [];
  for (const r of rows) {
    if (r.off || r.files.length) continue;
    const def = lists[metro].find((s) => s.shot === r.shot) || {};
    const re = new RegExp(def.match, 'i');
    const name = def.match.split('|')[0];
    const got = new Map();
    for (const q of [`"${name}" ${town}`, `Highsmith "${name}"`]) {
      let j; try { j = await getJSON(search(q)); } catch (e) { console.warn(metro, r.shot, 'search failed:', e.message); continue; }
      for (const p of Object.values((j.query && j.query.pages) || {})) {
        if (got.has(p.pageid) || seen.has(p.title)) continue;
        const s = scorePage(p, { city: town }, { landmark: '"' + name + '"' });
        if (!s || s.why.includes('aerial')) continue;
        const words = [p.title, s.desc, ...(p.categories || []).map((c) => c.title)].join(' ');
        if (!re.test(words)) continue;
        got.set(p.pageid, s);
      }
      await sleep(1300);
    }
    const best = [...got.values()].sort((a, b) => b.score - a.score).slice(0, EACH);
    for (const s of best) {
      const file = `${group}-${++n}.jpg`, raw = `${OUT}/.raw-${file}`;
      await sleep(1500);
      if (!(await getFile(thumbAt(s.thumb, 1920), raw))) { console.warn('download failed:', s.title); n--; continue; }
      try { execFileSync('python3', ['-I', '-c', PY_ENCODE, raw, `${OUT}/${file}`], { stdio: 'ignore' }); }
      catch (e) { console.warn('re-encode failed:', s.title); n--; try { unlinkSync(raw); } catch (_) {} continue; }
      unlinkSync(raw);
      const kb = Math.round(statSync(`${OUT}/${file}`).size / 1024);
      out.push({ group, file, query: r.shot, title: s.title, artist: s.artist, license: s.license, usage: s.license, credit: '', page: s.page, width: s.w, height: s.h, year: s.year, desc: s.desc, kb, landmark: name, score: s.score, shot: r.shot });
      seen.add(s.title); sheet.push([`${OUT}/${file}`, `${file.replace(/\.jpg$/, '')} ${r.shot}`]);
      writeFileSync(OUT + '/candidates.json', JSON.stringify(out, null, 1));
      console.log(`${file}  ${kb} KB  ${s.license}  ${r.shot.slice(0, 30).padEnd(30)} ${s.title.slice(5, 80)}`);
    }
    if (!best.length) console.log(`(none) ${metro}: ${r.shot}`);
  }
  if (sheet.length) {
    writeFileSync(`${OUT}/.sheet-${metro}.json`, JSON.stringify(sheet));
    execFileSync('python3', ['-I', '-c', PY_SHEET, `${OUT}/.sheet-${metro}.json`, `${OUT}/sheet-${metro}.jpg`]);
  }
  console.log(`== ${metro}: ${sheet.length} candidates`);
}
console.log(`done: ${out.length} candidates in ${OUT}`);
