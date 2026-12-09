#!/usr/bin/env node
/* picture-guard.js, CHECKED (DESIGN-LAW 169 on every page; OPEN-ITEMS §BY 2).

   In Chromium, against the local server (GFX_BASE, default http://127.0.0.1:8899/):
   1. a page that loads picture-guard.js: a picture whose address fails is hidden (no broken mark), asked for
      again, and shown when the second try arrives; one that never arrives stays hidden; a data: picture and
      one that loads are untouched;
   2. every customer page loads the guard in its <head> (before any picture in the body can fail);
   3. the real pages open with no page errors from it.

   Run: GFX_BASE=http://127.0.0.1:8899/ node scripts/picture_guard_check.mjs
*/
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8899/').replace(/\/?$/, '/');
let passes = 0, fails = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log('  FAIL ' + m); } return !!c; };

/* 2. every customer page loads it in its head */
const PAGES = ['index.html', 'library.html', 'looks.html', 'approve.html', 'motion/index.html', 'cards/index.html', 'logo/index.html'];
for (const p of PAGES) {
  const s = readFileSync(join(ROOT, p), 'utf8'), head = s.slice(0, s.indexOf('</head>'));
  ok(/<script src="(\.\.\/)?picture-guard\.js"><\/script>/.test(head), p + ' loads picture-guard.js in its <head>');
}

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')); } catch { console.log('  (no playwright: the browser part is skipped)'); }
if (chromium) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let flaky = 0;
  await page.route('**/__guard/**', (route) => {
    const u = route.request().url();
    if (u.endsWith('/never.png')) return route.fulfill({ status: 404, body: '' });
    if (u.endsWith('/second.png')) return ++flaky === 1 ? route.fulfill({ status: 503, body: '' })
      : route.fulfill({ status: 200, contentType: 'image/png', body: readFileSync(join(ROOT, 'assets/brand/icon-180.png')) });
    if (u.endsWith('/page.html')) return route.fulfill({ status: 200, contentType: 'text/html', body:
      '<!doctype html><html><head><script src="/picture-guard.js"></script></head><body>' +
      '<img id="never" src="never.png" alt="Never arrives"><img id="second" src="second.png" alt="Second try">' +
      '<img id="good" src="/assets/brand/icon-180.png" alt="Good"><img id="data" src="data:image/png;base64,AAAA" alt="Data"></body></html>' });
    return route.continue();
  });
  await page.goto(BASE + '__guard/page.html');
  const vis = (id) => page.$eval('#' + id, (i) => ({ v: getComputedStyle(i).visibility, w: i.naturalWidth }));
  await page.waitForTimeout(600);
  ok((await vis('never')).v === 'hidden', 'a picture that fails is hidden at once');
  ok((await vis('second')).v === 'hidden', 'a picture whose first try fails is hidden while it waits');
  ok((await vis('good')).v === 'visible', 'a picture that loads is shown');
  ok((await vis('data')).v === 'visible', 'a data: picture is left alone');
  await page.waitForTimeout(2600);
  const s2 = await vis('second');
  ok(s2.v === 'visible' && s2.w > 0, 'asked for again, the picture that arrives on its second try is shown (' + JSON.stringify(s2) + ')');
  ok((await vis('never')).v === 'hidden', 'one that never arrives stays hidden');
  ok(!errors.length, 'no page errors (' + errors.join(' | ') + ')');

  /* 3. the real pages open with it and no error of its own */
  for (const p of ['', 'motion/', 'cards/', 'logo/', 'library.html']) {
    const pg = await browser.newPage(), errs = [];
    pg.on('pageerror', (e) => errs.push(e.message));
    await pg.goto(BASE + p + (p ? '' : '?demo=1'), { waitUntil: 'load', timeout: 60000 }).catch((e) => errs.push(e.message));
    const on = await pg.evaluate(() => window.__pictureGuard === true).catch(() => false);
    ok(on, (p || '/') + ' runs the guard');
    ok(!errs.some((m) => /picture-guard|__pictureGuard|_guard/.test(m)), (p || '/') + ': no error from the guard (' + errs.join(' | ') + ')');
    await pg.close();
  }
  await browser.close();
}
console.log('picture_guard_check: ' + passes + ' passed' + (fails ? ', ' + fails + ' failed' : ''));
process.exit(fails ? 1 : 0);
