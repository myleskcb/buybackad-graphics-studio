#!/usr/bin/env node
/* FREE-LICENCE BACKGROUND PHOTOGRAPHS FROM WIKIMEDIA COMMONS (2026-11-21).

   The owner: "Where are the background images?", "location based backgrounds like photos of cities,
   aerial view or city signs other city landmarks", "Gaming is lacking in image variety as well as cards".
   Approved: free licence only (public domain and CC0, so an ad needs no photo credit), the top 20 US metros.

   For each group in spec/free-photo-queries.json this searches Commons, keeps photographs that are public
   domain or CC0, large enough (1800 x 1100 or more), not restricted (personality, trademark, insignia), not
   old and not a map, a drawing or an artwork, downloads a 1920-pixel copy, re-encodes it with sips (JPEG,
   64, 1920 pixels at most) and writes a candidate list. Nothing goes into assets/ here: the candidates are
   read by eye on contact sheets first, then scripts/import_free_photos.mjs takes the chosen ones.

   usage:  node scripts/fetch_free_photos.mjs <staging dir> [group ...]
   output: <staging dir>/<cat or geo-metro>-<n>.jpg and <staging dir>/candidates.json */
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, renameSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const ROOT = new URL('../', import.meta.url).pathname;
const OUT = process.argv[2]; if (!OUT) { console.error('usage: node scripts/fetch_free_photos.mjs <staging dir> [--credit] [group ...]'); process.exit(2); }
/* --credit (2026-12-08, the owner's yes to credited Commons photographs): CC BY and CC BY-SA are taken too, for
   the car models Commons has no public-domain or CC0 photograph of. Their ad carries a credit line (artist and
   licence, from the candidate's own fields), so the artist and licence must be read off the file page. */
const CREDIT = process.argv.includes('--credit');
const only = process.argv.slice(3).filter(a => a !== '--credit');
mkdirSync(OUT, { recursive: true });
const spec = JSON.parse(readFileSync(ROOT + 'spec/free-photo-queries.json', 'utf8'));
const UA = 'GraphicsStudioPhotoFetch/1.0 (internal background library; free-licence photographs only)';
const API = 'https://commons.wikimedia.org/w/api.php';
const FREE = /^(public domain|pd\b|pd-|cc0|cc-zero|cc zero)/i, CREDITED = /^cc[ -]by(-sa)?[ -]\d/i;
const usable = lic => FREE.test(lic) || (CREDIT && CREDITED.test(lic));
const NOT = /\b(reopening|press conference|speaks|speech|performance|performs|reading|woman|portrait of|governor|mayor|senator|president|wedding|festival|marathon|kayak|courtroom|airport|world trade center|twin towers|space needle|ground ?zero|music project|mopop|infrared|map|maps|plan|diagram|logo|seal|flag|chart|drawing|painting|engraving|lithograph|illustration|postcard|poster|portrait|sculpture|statue|mural|hollywood sign|disney|disneyland|universal studios|cloud gate|museum|exhibit|grave|cemetery|funeral|protest|parade|crowd|police|fire|burning|crash|accident|wreck|homeless|demolition|construction site|interior of|aerial photograph of .* \(19|scan|negative|stereograph|glass plate|lantern slide|hdr)\b/i;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/* a 429 waits as long as Commons asks (Retry-After, at most a minute) or longer each time: a shared network
   address meets the limit often (2026-12-07) */
const backoff = (r, i) => { const ra = +r.headers.get('retry-after'); return Math.min(60000, ra > 0 ? ra * 1000 : 5000 * 2 ** i); };
async function getJSON(url, tries = 6) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.status === 429 || r.status >= 500) { await sleep(backoff(r, i)); continue; }
    if (!r.ok) throw new Error(r.status + ' ' + url);
    return r.json();
  }
  throw new Error('gave up on ' + url);
}
async function getFile(url, to, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.status === 429 || r.status >= 500) { if (i < tries - 1) await sleep(backoff(r, i)); continue; }
    if (!r.ok) return false;
    const buf = Buffer.from(await r.arrayBuffer());
    // a JPEG or a PNG, by its first bytes, or nothing
    const jpg = buf[0] === 0xff && buf[1] === 0xd8, png = buf[0] === 0x89 && buf[1] === 0x50;
    if (!jpg && !png) return false;
    writeFileSync(to, buf); return true;
  }
  return false;
}
const yearOf = m => { const s = strip(m.DateTimeOriginal && m.DateTimeOriginal.value); const y = s.match(/\b(1[89]\d\d|20\d\d)\b/); return y ? +y[1] : null; };

const prev = existsSync(OUT + '/candidates.json') ? JSON.parse(readFileSync(OUT + '/candidates.json', 'utf8')) : [];
// read by eye: the candidates turned down (people, artworks, trademarks, wrong places) do not count toward a group's want
const rejected = new Set(existsSync(OUT + '/rejected.json') ? JSON.parse(readFileSync(OUT + '/rejected.json', 'utf8')) : []);
const seen = new Set(prev.map(c => c.title)), out = [...prev];
for (const g of spec.groups) {
  const name = g.metro ? 'geo-' + g.metro : g.cat;
  if (only.length && !only.includes(name)) continue;
  // credited candidates are turned down more often (dealer lots, plates, people): twice as many are fetched to read
  const want = CREDIT ? g.want * 2 : g.want;
  let have = out.filter(c => c.group === name && !rejected.has(c.file)).length;
  const perQuery = Math.max(2, Math.ceil(want / g.queries.length) + 1);
  for (const q of [...g.queries, ...(g.more || []), ...(CREDIT ? g.credit_queries || [] : [])]) {
    if (have >= want) break;
    /* a group's own search words after each query (g.suffix): a car group asks Commons for its public-domain and
       CC0 files only (structured data), since nearly every car photograph there is CC BY-SA (2026-12-07) */
    const url = `${API}?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=50&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap' + (g.suffix && !CREDIT ? ' ' + g.suffix : ''))}` +
      `&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1920`;
    let data; try { data = await getJSON(url); } catch (e) { console.warn('search failed:', q, e.message); continue; }
    const pages = Object.values((data.query && data.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    let took = 0;
    for (const p of pages) {
      if (have >= want || took >= perQuery) break;
      const ii = p.imageinfo && p.imageinfo[0]; if (!ii || seen.has(p.title)) continue;
      const m = ii.extmetadata || {}, lic = strip(m.LicenseShortName && m.LicenseShortName.value), restr = strip(m.Restrictions && m.Restrictions.value);
      const title = p.title.replace(/^File:/, ''), desc = strip(m.ImageDescription && m.ImageDescription.value).slice(0, 300), y = yearOf(m);
      if (!usable(lic)) continue;
      // a credit names its artist: a credited file whose artist cannot be read is no use
      if (!FREE.test(lic) && !strip(m.Artist && m.Artist.value)) continue;
      if (/personality|trademark|insignia|ineligible/i.test(restr)) continue;
      if (!/jpeg|png/.test(ii.mime) || ii.width < 1800 || ii.height < 1100) continue;
      const ratio = ii.width / ii.height; if (ratio < .62 || ratio > 2.4) continue;
      if (NOT.test(title) || NOT.test(desc)) continue;
      if (y && y < 1990) continue;
      // a year in the title is an old photograph's, except a car's: "1967 Ford Mustang" is the car's year
      if (!g.car && /\b1[89]\d\d\b/.test(title) && !/\b(19[9]\d|20\d\d)\b/.test(title)) continue;
      const n = out.filter(c => c.group === name).length + 1, file = `${name}-${n}.jpg`, raw = `${OUT}/.raw-${n}-${name}`;
      await sleep(400);
      /* the 1920 thumbnail, from its own host (thumb.wikimedia.org since late 2026) or upload.wikimedia.org's
         thumb path, else the original (re-encoded to 1920 below): a network that reaches one host may not reach
         another (2026-12-07) */
      const up = ii.thumburl && ii.thumburl.replace('//thumb.wikimedia.org/', '//upload.wikimedia.org/').replace(/\?.*$/, '');
      const urls = [up, ii.thumburl, ii.url].filter((u, i, a) => u && a.indexOf(u) === i);
      let got = false;
      for (const u of urls) { try { if (await getFile(u, raw, u === up ? 4 : 2)) { got = true; break; } } catch (e) {} }
      if (!got) { console.warn('download failed:', title); continue; }
      // sips on a Mac; elsewhere ImageMagick, to the same JPEG 64 at 1920 pixels at most (2026-12-07)
      try { if (existsSync('/usr/bin/sips')) execFileSync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '64', '-Z', '1920', raw, '--out', `${OUT}/${file}`], { stdio: 'ignore' });
            else execFileSync('convert', [raw + '[0]', '-auto-orient', '-resize', '1920x1920>', '-quality', '64', '-strip', `${OUT}/${file}`], { stdio: 'ignore' }); }
      catch (e) { console.warn('re-encode failed:', title); try { unlinkSync(raw); } catch (_) {} continue; }
      unlinkSync(raw);
      const kb = Math.round(statSync(`${OUT}/${file}`).size / 1024);
      out.push({ group: name, file, query: q, title: p.title, artist: strip(m.Artist && m.Artist.value).slice(0, 160), license: lic, usage: strip(m.UsageTerms && m.UsageTerms.value),
        credit: strip(m.Credit && m.Credit.value).slice(0, 200), page: ii.descriptionurl, width: ii.width, height: ii.height, year: y, desc, kb });
      seen.add(p.title); have++; took++;
      writeFileSync(OUT + '/candidates.json', JSON.stringify(out, null, 1));
      console.log(`${file}  ${kb} KB  ${lic}  ${title.slice(0, 90)}`);
    }
    await sleep(300);
  }
  console.log(`== ${name}: ${have} of ${want}`);
}
const total = out.reduce((s, c) => s + (c.kb || 0), 0);
console.log(`done: ${out.length} candidates, ${(total / 1024).toFixed(1)} MB in ${OUT}`);
