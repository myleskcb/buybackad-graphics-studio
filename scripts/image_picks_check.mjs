// Run in temporary browser contexts, without a user's votes, locally and after deployment.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.env.GFX_BASE || 'http://127.0.0.1:8931/');
const remote = base.protocol === 'https:';
const {items} = JSON.parse(readFileSync(new URL('../assets/image-picks.json', import.meta.url)));
const additions = items.filter(row => ['new','reference'].includes(row.kind));
const assertReady = page => page.waitForSelector('#keep:enabled');
const browser = await chromium.launch();
try {
  for (const [width,height] of [[1240,820],[390,844],[320,640]]) {
    const page = await browser.newPage({viewport:{width,height}});
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    // Netlify appends a separate badge iframe. Record its known CSP warning
    // separately and keep failing on every application error or other frame.
    let badgeWarnings = 0;
    page.on('console', msg => {
      if (msg.type() !== 'error') return;
      if (remote && msg.location().url === 'about:srcdoc' &&
        msg.text().startsWith('Executing inline script violates') &&
        msg.text().includes('sha256-BkKP2XO6WOEc3kXOiLr2ZoY83hamalKjPY9xBcbXVuw=')) badgeWarnings++;
      else errors.push(msg.text().slice(0,150));
    });
    await page.addInitScript(() => localStorage.setItem('design-votes-sentinel', 'unchanged'));
    const response = await page.goto(new URL('image-picks.html',base).href);
    assert(response.ok(), response.statusText());
    if (remote) assert.match(response.headers()['x-robots-tag'] || '',/noindex/);
    await assertReady(page);
    assert.equal(await page.textContent('#count'), '0 of ' + additions.length + ' reviewed');
    const pos = await page.locator('#group').boundingBox();
    assert(pos.width >= 135, 'Narrow category filter at ' + width);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#keep').getBoundingClientRect().bottom <= innerHeight));
    await page.click('#backdrop');
    await page.click('#zoom');
    await page.waitForSelector('#large canvas');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#viewer canvas');
    await page.click('#ad');
    await page.waitForSelector('#viewer img');
    await page.click('#product');
    await assertReady(page);
    await page.keyboard.press('ArrowRight');
    await assertReady(page);
    await page.click('#reject');
    await assertReady(page);
    await page.reload();
    await assertReady(page);
    assert.equal(await page.textContent('#label'),additions[2].label.replace(' · ',' ·\u00a0'));
    await page.keyboard.press('z');
    await assertReady(page);
    assert.match(await page.textContent('#count'),/^1 of /);
    await page.keyboard.press('ArrowLeft');
    await assertReady(page);
    const download = page.waitForEvent('download');
    await page.click('#export');
    const csv = readFileSync(await (await download).path(),'utf8');
    assert(csv.includes('"' + additions[0].id + '","' + additions[0].rev + '","keep"'));
    assert(csv.includes('"' + additions[1].id + '","' + additions[1].rev + '","reject"'));
    await page.selectOption('#group','pokemon');
    await assertReady(page);
    assert(await page.isHidden('#mode'));
    assert.match(await page.textContent('#info'),/Review only/);
    await page.click('#skip');
    await assertReady(page);
    for (const entry of additions.filter(a => a.groups.includes('pokemon'))) await page.click('#keep');
    await page.waitForSelector('#next:visible');
    await page.click('#undo');
    await assertReady(page);
    await page.selectOption('#scope','voted');
    await assertReady(page);
    await page.click('#strip button:nth-child(2)');
    await assertReady(page);
    await page.selectOption('#scope','all');
    await assertReady(page);
    assert.match(await page.textContent('#count'), new RegExp('of ' + items.length + ' reviewed'));
    assert.equal(await page.evaluate(() => localStorage.getItem('design-votes-sentinel')), 'unchanged');
    if (width === 1240) {
      const results = await page.evaluate(async remote => {
        const data = await (await fetch('/assets/image-picks.json')).json();
        const {productFrame} = await import('/motion/product-frames.js');
        const rows = data.items.filter(r => !remote || ['new','reference'].includes(r.kind));
        let checks = 0;
        for (let start = 0; start < rows.length; start += 6) {
          await Promise.all(rows.slice(start,start+6).map(async row => {
            const img = new Image();
            img.src = '/' + row.file;
            await img.decode();
            const frame = productFrame(row.id,img);
            if (!(frame.width > 0 && frame.height > 0)) throw Error(row.id);
            if (row.kind === 'new' && row.credit.license.startsWith('CC BY')) {
              const {creditLine} = await import('/motion/credit-line.js');
              const line = creditLine('',[row.id]);
              if (!line.includes(row.credit.license) || !line.includes('webuy.ad/credits')) throw Error('Missing credit for ' + row.id);
            }
            checks++;
          }));
        }
        return checks;
      }, remote);
      assert.equal(results,remote ? additions.length : items.length);
      console.log('Decoded and framed',results,'files.');
    }
    for (const category of ['sports', 'strips', 'pokemon']) {
      await page.goto(new URL('image-picks.html#' + category,base).href);
      await page.waitForFunction(id => document.querySelector('#group').value === id, category);
      assert.equal(await page.inputValue('#scope'),'new');
      assert.match(await page.textContent('#count'), new RegExp('of ' + additions.filter(r=>r.groups.includes(category)).length + ' reviewed'));
    }
    await page.goto(new URL(remote ? 'credits' : 'credits.html',base).href);
    assert.equal(await page.locator('article').count(),additions.length);
    if (badgeWarnings) {
      const frames = page.locator('iframe[srcdoc]');
      assert.equal(await frames.count(), 1);
      assert.equal(await frames.getAttribute('id'), 'nl-badge-frame');
      console.warn('Netlify badge iframe had', badgeWarnings, 'blocked inline scripts. No site policy change.');
    }
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(width,'px passed for preview, keyboard, undo, storage, completion, filtering, CSV and credits.');
  }
} finally { await browser.close(); }
