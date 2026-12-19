// Check the suggestions on a local build or on the published site. No exports or account changes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.GFX_BASE || 'http://127.0.0.1:8899/';
const refresh = JSON.parse(readFileSync(new URL('../spec/recipe-refresh.json', import.meta.url)));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(new URL('?demo=1', base).href, {waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.FullAdStudio);
  const tally = await page.evaluate(async () => {
    const M = await import('/motion/fullad.js'), { suggestLook } = await import('/motion/look-suggestions.js');
    const { rng } = await import('/motion/engine.js');
    const lines = (await (await fetch('/motion/subjects.json')).json()).subjects;
    const counts = {};
    for (const line of lines) {
      const pairs = M.pairsFor(line.key, line.heads[0]);
      for (let i = 0; i < 100; ++i) {
        const seed = 1000000000 + i;
        const s = suggestLook(seed, line.key, pairs, M.COLOUR_OF, rng(seed));
        if (s.palette && !pairs.includes(s.palette)) throw Error('incompatible colour ' + line.key);
        if (s.face && s.face !== 'house' && !M.fullVoiceOk(s.face)) throw Error('unavailable type ' + s.face);
        counts[s.mode] = (counts[s.mode] || 0) + 1;
      }
    }
    if (suggestLook(999999999) || suggestLook(1100000000)) throw Error('legacy seed changed');
    return counts;
  });
  assert.deepEqual(tally, {approved:1640,variation:1025,theme:820,experiment:410,open:205});
  console.log('4,100 suggestion checks', tally);
  const result = await page.evaluate(async () => {
    const fs = window.FullAdStudio;
    document.getElementById('ez-phone').value = '(562) 555-0114';
    await fs.useRecipe('r-hudTech-cd10-20');
    const initial = await fs.build(1080, FORMATS.square);
    fs.enter();
    const shuffle = document.getElementById('fa-shuffle');
    if (!shuffle) throw Error('New look button missing');
    fs.state.pair = 'black_gold'; fs.state.voice = 'marker';
    shuffle.click();
    const first = await fs.build(1080, FORMATS.square);
    const repeat = await fs.build(1080, FORMATS.square);
    const parts = ({st}) => [st.seed,st.font,st.full_colour,st.text_fx,st.background];
    return {original:parts(initial), a:parts(first), b:parts(repeat)};
  });
  assert.equal(result.original[1], 'barrio');
  assert.equal(result.original[2], 'yellow_on_black');
  assert.deepEqual(result.a, result.b);
  assert(result.a[0] >= 1000000000 && result.a[0] < 1100000000);
  assert.deepEqual(result.a.slice(1,3), ['sedgwick','black_gold']);
  console.log('Original style, New look button, manual controls and replay passed.');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.FullAdStudio);
  const issues = [];
  for (const [id, seed] of Object.entries(refresh)) {
    const check = await page.evaluate(async id => {
      const M = await import('/motion/fullad.js'), fs = window.FullAdStudio;
      document.getElementById('ez-phone').value = '(562) 555-0114';
      await fs.useRecipe(id);
      const {ad, st} = await fs.build(1080, FORMATS.square);
      const pre = M.fullPreflight(ad, M.fullStill(ad));
      return {seed:st.seed, ok:pre.ok, pictures:ad.phones.length, fixes:pre.findings.filter(f => f.level==='fix')};
    }, id);
    if (check.seed !== seed || !check.ok || !check.pictures) issues.push({id,check});
  }
  assert.deepEqual(issues, []);
  console.log(Object.keys(refresh).length + ' replacement previews passed preflight with products.');
} finally { await browser.close(); }
