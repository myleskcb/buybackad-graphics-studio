// Generate the review catalog from the product frames actually used in the local square previews.
// GFX_BASE=http://127.0.0.1:18695/ node scripts/build_image_picks.mjs [--check]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { basename } from 'node:path';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const json = file => JSON.parse(read(file));
const { subjects } = json('motion/subjects.json');
const { recipes } = json('motion/recipes.json');
const { items: previews } = json('assets/recipe-stills/index.json');
const catalog = json('spec/image-options.json');
const sources = json('assets/cutouts/ATTRIBUTION.json');
const grid = json('assets/approved-assets.json')['asset-grid-v1'];
const blocked = new Set([...grid.rejected.map(r => r.id || r), ...Object.keys(grid.verifiedBad), ...Object.keys(json('assets/cutout-flags.json'))]);
const names = { ...Object.fromEntries(subjects.map(x => [x.key, x.label])), tablet: 'Android tablets', vr: 'VR headsets',
  gamelaptop: 'Gaming laptops', gamingpc: 'Gaming desktops', controller: 'Controllers', switch: 'Nintendo Switch',
  pchandheld: 'PC handhelds', strips: 'Diabetes supplies', grounds: 'Photo backgrounds' };
const photoSources = {};
for (const folder of ['landmarks','bg-web','bg-offer','scenes']) {
  const path = 'assets/' + folder + '/ATTRIBUTION.json';
  if (!existsSync(new URL(path, root))) continue;
  const rows = json(path);
  if (Array.isArray(rows)) for (const row of rows) photoSources['assets/' + folder + '/' + row.file] = row;
}
const items = [], byContent = new Map(), byId = new Map();
function add(group, id, file = 'assets/cutouts/' + id + '.webp', label, recipe) {
  assert(names[group], 'Unlabelled group ' + group);
  if (blocked.has(id)) {
    assert(!recipe && !catalog[id], 'Blocked product ' + id + ' in ' + recipe);
    return;
  }
  let item = byId.get(id);
  if (!item) {
    const sha = createHash('sha256').update(readFileSync(new URL(file, root))).digest('hex');
    item = byContent.get(sha);
    if (!item) {
      const option = catalog[id], source = option?.reference || sources[id] || photoSources[file];
      const link = url => /^https?:\/\//i.test(url) ? url : undefined;
      const credit = source && { artist: source.artist, license: source.license, page: link(source.page), terms: link(source.terms) };
      if (option) assert(credit?.page && credit.artist && /^(CC BY(-SA)? [234]\.0|CC0|Public domain)$/.test(credit.license) &&
        (credit.terms || credit.license === 'Public domain'), 'Incomplete source for ' + id);
      item = { id, file, rev: sha.slice(0,16), groups: [], uses: [], label: label || option?.label, credit,
        kind: option ? (option.reference ? 'reference' : 'new') : /^ph-/.test(id) ? 'illustration' : 'library' };
      items.push(item);
      byContent.set(sha, item);
    } else (item.aliases ||= []).push(id);
    byId.set(id, item);
  }
  if (!item.groups.includes(group)) item.groups.push(group);
  if (recipe && !item.uses.includes(recipe)) item.uses.push(recipe);
}
for (const [id, entry] of Object.entries(catalog)) add(entry.line, id, entry.reference ? 'assets/image-options/' + id + '.webp' : undefined);
for (const s of subjects) {
  if (s.key === 'iphone') continue;
  for (const p of [...s.sets.flat(), ...s.pool.flatMap(e => e.set)]) add(s.key, p.file);
}
for (const ph of json('motion/phones/index.json').phones.filter(p => p.ok !== false))
  add('iphone', ph.id, 'motion/phones/' + ph.id + '.webp', ph.model + ' · ' + ph.finish + (ph.repaint ? ' · recolored' : ''));
const group = r => /^r-of_([a-z]+)_/.exec(r.id)?.[1] || r.subject;
const lines = {};
for (const r of recipes) {
  lines[r.id] = group(r);
  for (const pic of r.pictures) add(group(r), pic.file);
}
// Expose the existing resolution steps only inside this disposable test browser.
const base = new URL(process.env.GFX_BASE || 'http://127.0.0.1:8931/');
assert(['127.0.0.1', 'localhost'].includes(base.hostname));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route('**/full-ad-studio.js*', route => route.fulfill({ contentType: 'text/javascript',
    body: read('full-ad-studio.js').replace('window.FullAdStudio = { state:', 'window.FullAdStudio = { ready, styleNow, state:') }));
  await page.goto(new URL('?demo=1', base).href);
  await page.waitForFunction(() => window.FullAdStudio?.ready);
  const seen = await page.evaluate(async previews => {
    const area = await resolveArea('90802');
    if (area) setArea(area);
    $('ez-website').value = '';
    const result = [];
    for (const [key,v] of Object.entries(previews)) {
      $('ez-phone').value = v.number;
      await FullAdStudio.useRecipe(key);
      FullAdStudio.state.biz = '';
      const { S, ids, set, recipe } = await FullAdStudio.ready();
      const { st } = FullAdStudio.styleNow(S, ids, set, FORMATS.square, recipe);
      result.push({ key, files: st.phones.map(f => f.replace(/^sub-/, '').split('@')[0]),
        bg: st.background === 'photo' && st.ground_photo?.src, copy: [st.headline, st.tag, st.points, st.claim].join(" ") });
    }
    return result;
  }, previews);
  for (const {key, files, bg, copy} of seen) {
    assert(files.length && !files.includes('none'), 'Missing product on ' + key);
    for (const id of files) {
      assert(byId.has(id) && !catalog[id]?.reference, 'Unexpected product on ' + key + ': ' + id);
      add(lines[key], id, undefined, undefined, key);
    }
    if (lines[key] === 'strips' && /box|sealed|unopened/i.test(copy)) assert(!files.some(f => /^photo-strip/.test(f)), key);
    if (bg) add('grounds', 'ground-' + basename(bg), bg, undefined, key);
  }
} finally { await browser.close(); }
for (const item of items) if (item.kind === 'new') assert(item.uses.length, 'Unused addition ' + item.id);
function write(file, body) {
  if (process.argv.includes('--check')) assert(read(file) === body, 'Stale ' + file);
  else writeFileSync(new URL(file, root), body);
}
write('assets/image-picks.json', JSON.stringify({names, items}) + '\n');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const credits = Object.entries(catalog).map(([id, v]) => {
  const src = v.reference || sources[id];
  return `<article><h2>${esc(v.label)}</h2><a href="${esc(src.page)}">${esc(src.title)}</a> · ${esc(src.artist)} · ${src.terms ? '<a href="' + esc(src.terms) + '">' + esc(src.license) + '</a>' : esc(src.license)}<p>${esc(src.note)}</p></article>`;
});
write('credits.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Product photo credits · WeBuy.ad</title><link rel="stylesheet" href="/image-picks.css"></head>
<body><main class="credits"><a href="/">WeBuy.ad</a><h1>Product photo credits</h1>
<p>Source images, photographers and licenses for the latest photo collection. Cropped versions of ShareAlike photos are available under the same license as the original. Photographers do not endorse these ads.</p>
${credits.join('\n')}
</main></body></html>\n`);
console.log(items.length, 'unique images,', new Set(items.flatMap(i => i.groups)).size, 'groups,', Object.keys(previews).length, 'previews.');
