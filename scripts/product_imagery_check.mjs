// Check the subject data and the actual rendered products in formerly text-only ads.
// GFX_BASE=http://127.0.0.1:8899/ node scripts/product_imagery_check.mjs
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
const { subjects } = read('motion/subjects.json');
const { recipes } = read('motion/recipes.json');
const sources = read('assets/cutouts/ATTRIBUTION.json');
const byLine = new Map(subjects.map(s => [s.key, s]));
for (const s of subjects) {
  assert(s.sets.length && s.sets.every(set => set.length), s.key + ': missing product');
}
const products = {
  vr: /quest/, gamelaptop: /laptop-gaming/, headset: /gaming-headset/,
  speaker: /boombox|speaker/, monitor: /monitor/, laptop: /laptop-windows/,
  chromebook: /chromebook-box/, smartwatch: /watch/, mixed: /iphone-|ipad-/, silverware: /silver-flatware/
};
const seen = new Set(), cases = [];
for (const r of recipes) {
  const line = byLine.get(r.subject);
  assert(line && !r.words_only && (r.pictures.length || line.sets.length), r.id + ': text only');
  let group = /^r-of_([a-z]+)_/.exec(r.id)?.[1];
  if (/iphone/i.test(r.words.headline) && /ipad/i.test(r.words.headline)) group = 'mixed';
  if (/silverware/i.test(r.words.headline)) group = 'silverware';
  if (!Object.hasOwn(products, group)) continue;
  seen.add(group);
  cases.push({ id: r.id, group });
}
assert.deepEqual([...seen].sort(), Object.keys(products).sort());
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const base = process.env.GFX_BASE || 'http://127.0.0.1:8899/';
  await page.goto(new URL('?demo=1', base).href);
  await page.waitForFunction(() => window.FullAdStudio);
  for (const {id, group} of cases) {
    const result = await page.evaluate(async id => {
      const M = await import('/motion/fullad.js');
      const studio = window.FullAdStudio;
      document.getElementById('ez-phone').value = '(562) 555-0114';
      await studio.useRecipe(id);
      const {ad} = await studio.build(1080, FORMATS.square);
      const frame = M.fullStill(ad), pre = M.fullPreflight(ad, frame);
      return { files: ad.phones.map(p => p.meta.id.replace(/^sub-/, '').split('@')[0]),
        ok: pre.ok, credit: M.creditLine(ad.groundCredit, ad.phones) };
    }, id);
    assert(result.files.length && result.ok, id + ': no product or failed pre-flight');
    if (group === 'mixed') {
      assert(result.files.some(f => /iphone-/.test(f)) && result.files.some(f => /ipad-/.test(f)), id);
    }
    for (const file of result.files) {
      assert.match(file, products[group], id);
      assert(existsSync(new URL('../assets/cutouts/' + file + '.webp', import.meta.url)), file);
      if (group === 'mixed' || group === 'silverware') continue; // existing catalog cut-outs
      assert(sources[file]?.page, file + ': missing source');
      if (/^CC BY/.test(sources[file].license)) assert(result.credit.includes(sources[file].license), id + ': missing credit');
    }
  }
  console.log(subjects.length + ' lines with photos, ' + recipes.length + ' recipes checked, ' + cases.length + ' product renders passed.');
} finally { await browser.close(); }
