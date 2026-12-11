#!/usr/bin/env node
/* RELEASE PHOTOGRAPHS FROM WIKIMEDIA COMMONS (2026-12-05).

   The owner: "make sure we have a wide enough access to assets", "iphone photos", "angles", "new ipad mini
   a20", "macbook pro PRO OLED", "duos", "we need to keep it updated and all new releases for all categories",
   "more variety and high quality". Downloads approved the same day: at most 150 photos, about 60 MB.

   For each product in spec/release-photo-queries.json (the release check's gaps) this searches Commons and
   downloads the public domain and CC0 photographs of the product itself: large originals only (minLong), a
   2560-pixel copy (sips, JPEG), at most two from one photographer per product, nothing taken WITH the device,
   no renders, concepts, mock-ups or dummies. CC BY and BY-SA photographs are listed in credit-needed.json and
   not downloaded: whether an ad may carry a credited photograph is the owner's call (OPEN-ITEMS §BV 2).

   Two passes so a tight budget still reaches every product: the first takes two per product, the second fills
   each product up to its `want`, both in the order the file lists them (the most traded first).

   Nothing goes into assets/ here: the candidates are read by eye on contact sheets first.

   --list-only (2026-12-10): search and list, download nothing: credited.json holds every CC BY and BY-SA
   candidate with its page, size and a preview address (the owner chose a small credit line for them that day).

   usage:  node scripts/fetch_release_photos.mjs <staging dir> [--list-only] [product id ...]
   output: <staging dir>/<product>-<n>.jpg, candidates.json, credit-needed.json */
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const ROOT = new URL('../', import.meta.url).pathname;
const OUT = process.argv[2]; if (!OUT) { console.error('usage: node scripts/fetch_release_photos.mjs <staging dir> [product id ...]'); process.exit(2); }
const LIST = process.argv.includes('--list-only'), only = process.argv.slice(3).filter(a => !a.startsWith('--'));
mkdirSync(OUT, { recursive: true });
const spec = JSON.parse(readFileSync(ROOT + 'spec/release-photo-queries.json', 'utf8'));
const UA = 'GraphicsStudioPhotoFetch/1.0 (internal product library; free-licence photographs only)';
const API = 'https://commons.wikimedia.org/w/api.php';
const FREE = /^(public domain|pd\b|pd-|cc0|cc-zero|cc zero)/i;
const CREDIT = /^cc[ -]by/i;
/* a photo taken with the device, a screen grab, a drawing or a stand-in is not a photo of the goods */
const NOT = /\b(taken (using|with|on|by)|shot (on|with)|sample (photo|image|shot)|photographed (with|on|using)|screenshot|screen ?shot|vector|logo|icon|render(ing)?|mock-?up|concept|dummy|leak(ed)?|replica|fake|clone|wallpaper|diagram|teardown|x-ray|keynote|queue|line outside)\b/i;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function getJSON(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.status === 429 || r.status >= 500) { await sleep(4000 * (i + 1)); continue; }
    if (!r.ok) throw new Error(r.status + ' ' + url);
    const t = await r.text();
    try { return JSON.parse(t); } catch (e) { await sleep(4000 * (i + 1)); }      // a rate-limit page, not JSON
  }
  throw new Error('gave up on ' + url);
}
async function getFile(url, to, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.status === 429 || r.status >= 500) { await sleep(4000 * (i + 1)); continue; }
    if (!r.ok) return false;
    const buf = Buffer.from(await r.arrayBuffer());
    const jpg = buf[0] === 0xff && buf[1] === 0xd8, png = buf[0] === 0x89 && buf[1] === 0x50;
    if (!jpg && !png) return false;
    writeFileSync(to, buf); return true;
  }
  return false;
}

const prev = existsSync(OUT + '/candidates.json') ? JSON.parse(readFileSync(OUT + '/candidates.json', 'utf8')) : [];
const credit = existsSync(OUT + '/credit-needed.json') ? JSON.parse(readFileSync(OUT + '/credit-needed.json', 'utf8')) : [];
const seen = new Set([...prev, ...credit].map(c => c.title)), out = [...prev];
const mb = () => out.reduce((s, c) => s + (c.kb || 0), 0) / 1024;
const full = () => out.length >= spec.maxFiles || mb() >= spec.maxMB;
const cache = new Map();
async function search(q) {
  if (cache.has(q)) return cache.get(q);
  const url = `${API}?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=50&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}` +
    `&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=${spec.saveLong}`;
  let pages = [];
  try { const data = await getJSON(url); pages = Object.values((data.query && data.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0)); }
  catch (e) { console.warn('search failed:', q, e.message); }
  cache.set(q, pages); await sleep(1200);
  return pages;
}

const products = spec.products.filter(p => !only.length || only.includes(p.id));
for (const pass of [1, 2]) {
  for (const P of products) {
    if (full()) break;
    const want = pass === 1 ? Math.min(2, P.want) : P.want, match = new RegExp(P.match, 'i');
    const mine = () => out.filter(c => c.product === P.id);
    for (const q of P.queries) {
      if (mine().length >= want || full()) break;
      for (const p of await search(q)) {
        if (mine().length >= want || full()) break;
        const ii = p.imageinfo && p.imageinfo[0]; if (!ii || seen.has(p.title)) continue;
        const m = ii.extmetadata || {}, lic = strip(m.LicenseShortName && m.LicenseShortName.value), restr = strip(m.Restrictions && m.Restrictions.value);
        const title = p.title.replace(/^File:/, ''), desc = strip(m.ImageDescription && m.ImageDescription.value).slice(0, 400);
        const artist = strip(m.Artist && m.Artist.value).slice(0, 160);
        if (!match.test(title) && !match.test(desc)) continue;
        if (NOT.test(title) || NOT.test(desc)) continue;
        if (/personality/i.test(restr)) continue;                                   // a person's likeness
        if (!/jpeg|png/.test(ii.mime) || Math.max(ii.width, ii.height) < spec.minLong || Math.min(ii.width, ii.height) < spec.minLong * .5) continue;
        const rec = { product: P.id, query: q, title: p.title, artist, license: lic, usage: strip(m.UsageTerms && m.UsageTerms.value),
          credit: strip(m.Credit && m.Credit.value).slice(0, 200), page: ii.descriptionurl, width: ii.width, height: ii.height, desc };
        if (!FREE.test(lic)) {
          if (CREDIT.test(lic) && !credit.some(c => c.title === p.title)){ if (ii.thumburl) rec.preview = ii.thumburl.replace(/\/\d+px-([^/]+)$/, '/330px-$1');
            credit.push(rec); writeFileSync(OUT + (LIST ? '/credited.json' : '/credit-needed.json'), JSON.stringify(credit, null, 1)); }
          seen.add(p.title); continue;
        }
        if (LIST){ seen.add(p.title); continue; }                                     // listing only: nothing downloaded
        if (artist && mine().filter(c => c.artist === artist).length >= 2) continue;   // variety: not one photographer's whole burst
        const n = mine().length + 1, file = `${P.id}-${n}.jpg`, raw = `${OUT}/.raw-${P.id}-${n}`;
        await sleep(600);
        if (!(await getFile(ii.thumburl || ii.url, raw))) { console.warn('download failed:', title); continue; }
        try { execFileSync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', String(spec.quality), '-Z', String(spec.saveLong), raw, '--out', `${OUT}/${file}`], { stdio: 'ignore' }); }
        catch (e) { console.warn('re-encode failed:', title); try { unlinkSync(raw); } catch (_) {} continue; }
        unlinkSync(raw);
        rec.file = file; rec.kb = Math.round(statSync(`${OUT}/${file}`).size / 1024);
        out.push(rec); seen.add(p.title);
        writeFileSync(OUT + '/candidates.json', JSON.stringify(out, null, 1));
        console.log(`${file}  ${rec.kb} KB  ${ii.width}x${ii.height}  ${lic}  ${title.slice(0, 80)}`);
      }
    }
    if (pass === 2) console.log(`== ${P.id}: ${mine().length} of ${P.want}`);
  }
}
console.log(`done: ${out.length} photos, ${mb().toFixed(1)} MB in ${OUT}; ${credit.length} more under CC BY / BY-SA listed in credit-needed.json`);
if (full()) console.log('stopped at the approved budget (' + spec.maxFiles + ' photos / ' + spec.maxMB + ' MB)');
