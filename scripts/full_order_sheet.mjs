#!/usr/bin/env node
/* THE FULL AD'S STACK ORDERS, SIDE BY SIDE (DESIGN-LAW 190, 2026-12-05).

   Draws each line in every full_order (the classic stack, high, low, and the poster and masthead added
   2026-12-05) on the same seed and words, square first (the owner's ads are mainly 1:1), into one sheet,
   and holds each to the full ad's own checks (fullBlockers, the pre-flight's edge and reads): an order that
   breaks an ad the classic stack draws whole fails.

   usage:  GFX_BASE=http://127.0.0.1:8951/ node scripts/full_order_sheet.mjs [--lines iphone,gold,car] [--aspect 1:1]
   writes  .render/full-order-sheet.jpg */
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const ROOT = new URL('../', import.meta.url).pathname, OUT = ROOT + '.render/';
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8931/').replace(/\/?$/, '/');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const LINES = arg('--lines', 'iphone,galaxy,gold,coins,console,car').split(','), ASPECT = arg('--aspect', '1:1');
const ORDERS = ['classic', 'hero_low', 'number_high', 'poster', 'masthead'];
mkdirSync(OUT, { recursive: true });
const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = []; page.on('pageerror', e => errors.push(e.message));
await page.goto(BASE + 'motion/index.html', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => document.getElementById('loading') && document.getElementById('loading').hidden, null, { timeout: 120000 });
const got = await page.evaluate(async ({ LINES, ORDERS, ASPECT }) => {
  const E = await import('/motion/engine.js'), C = await import('/motion/catalog.js'), A = await import('/motion/accents.js'), F = await import('/motion/fullad.js');
  const { phones, index } = await E.loadPhones('/motion/phones/');
  const assets = { phones, index, accents: await A.loadAccents('/assets/cutouts/') };
  const subs = (await (await fetch('/motion/subjects.json', { cache: 'no-store' })).json()).subjects;
  const cells = [], rows = [];
  let n = 0;
  for (const key of LINES) {
    const S = subs.find(s => s.key === key) || { key, sets: [], heads: ['WE BUY IPHONES'], models: '', points: [] };
    const seed = 3101 + n++ * 977;
    let ids = [];
    if (key !== 'iphone' && S.sets && S.sets.length) { const g = await F.loadSubjectSet(S, 0, '/assets/cutouts/'); Object.assign(assets.phones, g.assets); ids = g.ids; }
    for (const order of ORDERS) {
      const base = { ...C.DEFAULT_STYLE, ...(key !== 'iphone' ? { subject: key, phones: ids.length ? ids : ['none'], headline: (S.heads[0] || '').toUpperCase(), tag: (S.models || '').toUpperCase(), points: S.points } : {}),
        number: '(562) 999-4994', aspect: ASPECT, feed_where: 'LONG BEACH • CARSON • TORRANCE', site: 'www.YourShop.com' };
      const st = F.fullStyle(base, seed, index, { full_order: order });
      await F.fullGroundReady(st); await E.loadFonts([...E.fontsFor(st), 'franklin']);
      const [W0, H0] = E.ASPECTS[ASPECT], k = 1080 / Math.min(W0, H0);
      const ad = new F.FullAd(st, assets, Math.round(W0 * k), Math.round(H0 * k));
      const c = F.fullStill(ad), pre = F.fullPreflight(ad, c);
      const small = E.canvas(300, Math.round(300 * H0 / W0)); small.getContext('2d').drawImage(c, 0, 0, small.width, small.height);
      const why = F.fullBlockers(ad), failed = pre.checks.filter(x => !x.ok && /^(edge|reads)$/.test(x.id)).map(x => x.id + ': ' + x.value);
      rows.push({ key, order, drawn: ((ad.full && ad.full.order) || []).join('>'), why, failed });
      cells.push([key + ' · ' + order, small.toDataURL('image/jpeg', .85), small.width, small.height]);
    }
  }
  // the sheet: one row a line, one column an order
  const cw = cells[0][2], ch = cells[0][3], cols = ORDERS.length, rowsN = Math.ceil(cells.length / cols), pad = 8, lab = 18;
  const sheet = E.canvas(cols * (cw + pad) + pad, rowsN * (ch + lab + pad) + pad), x = sheet.getContext('2d');
  x.fillStyle = '#16181d'; x.fillRect(0, 0, sheet.width, sheet.height); x.font = '12px sans-serif'; x.fillStyle = '#e8e8e8';
  for (let i = 0; i < cells.length; i++) {
    const img = new Image(); img.src = cells[i][1]; await img.decode();
    const cx = pad + (i % cols) * (cw + pad), cy = pad + Math.floor(i / cols) * (ch + lab + pad);
    x.fillText(cells[i][0], cx, cy + 12); x.drawImage(img, cx, cy + lab);
  }
  return { rows, sheet: sheet.toDataURL('image/jpeg', .86) };
}, { LINES, ORDERS, ASPECT });
writeFileSync(OUT + 'full-order-sheet.jpg', Buffer.from(got.sheet.split(',')[1], 'base64'));
/* a small product is said to the customer, not failed, as full_ad_check counts it (a models line two rows long
   costs a square's product some height); anything else fails */
const soft = /^product \d+% of the height$/;
let bad = 0;
for (const r of got.rows) {
  r.why = r.why.filter(w => !soft.test(w) || (console.log('note ' + r.key.padEnd(9) + r.order.padEnd(12) + w), false));
  const broke = r.why.length || r.failed.length;
  if (broke) bad++;
  console.log((broke ? 'FAIL ' : 'ok   ') + r.key.padEnd(9) + r.order.padEnd(12) + r.drawn + (broke ? '  ' + [...r.why, ...r.failed].join('; ') : ''));
}
if (errors.length) { bad++; console.log('page errors: ' + errors.slice(0, 3).join(' | ')); }
console.log(`\nfull_order_sheet: ${got.rows.length - bad} of ${got.rows.length} whole; wrote .render/full-order-sheet.jpg`);
await browser.close();
process.exit(bad ? 1 : 0);
