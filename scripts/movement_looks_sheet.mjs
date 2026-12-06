#!/usr/bin/env node
/* THE MOVEMENT LOOKS, DRAWN (DESIGN-LAW 191; motion/movement-themes.js, movement-grounds.js,
   movement-lettering.js, colour-science.js).

   Every movement look on each of its palettes, as a full ad (the house's FullAd, its pre-flight
   read on the picture as delivered), plus the colour studies: the rainbows, the iridescent films and
   the named gradients, each as a swatch. The looks are not in any shuffle until the owner approves
   them (MOVEMENT_REVIEW), so this sheet is how they are seen and picked.

     .render/movements/<look>__<palette>.jpg   each ad at 1080 square
     .render/movements/sheet-<family>.jpg       a contact sheet per family
     .render/movements/colour.png               the colour studies
     .render/movements/report.json              each ad's pre-flight findings
   Each look is drawn as an approved look would be (approved in this page only), through fullStyle's own-look path.

   usage:  PLAYWRIGHT_MODULE=$PWD/scripts/pw_local.cjs NODE_PATH=<dir with playwright> \
             node scripts/movement_looks_sheet.mjs [--only comic_book,cartoon] [--size 1080]   exit 1 on a pre-flight fix */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8931/').replace(/\/?$/, '/');
const OUT = process.env.SHEETS || new URL('../.render/movements/', import.meta.url).pathname;
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const ONLY = (arg('--only') || '').split(',').filter(Boolean), SIZE = +(arg('--size') || 1080);
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = []; page.on('pageerror', e => errors.push(String(e)));
await page.goto(BASE + 'motion/', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });

const res = await page.evaluate(async ({ ONLY, SIZE }) => {
  const E = await import('/motion/engine.js'), C = await import('/motion/catalog.js'), A = await import('/motion/accents.js'), F = await import('/motion/fullad.js');
  const M = await import('/motion/movement-themes.js'), CS = await import('/motion/colour-science.js');
  const { phones, index } = await E.loadPhones('/motion/phones/');
  const assets = { phones, index, accents: await A.loadAccents('/assets/cutouts/') };
  const ids = C.DEFAULT_PHONES.filter(id => index.some(m => m.id === id));
  /* Drawn the way an approved look is drawn, not forced: every look is approved here, in this page only (the
     maker's VIBES; the site's own MOVEMENT_REVIEW is untouched), and the ad is made by fullStyle with the look as
     the video maker hands it over (look "own"), so its palette, its ink rule, its art direction (`full`) and the
     house's harmonise all run as they would on the site. The audit of 2026-12-06 found the forced sheet hid six
     palettes whose letters the real path would have turned black. */
  for (const [k, T] of Object.entries(M.MOVEMENT_THEMES)) C.VIBES[k] = T;
  const ads = [], thumbs = [];
  for (const [key, T] of Object.entries(M.MOVEMENT_THEMES)) {
    if (ONLY.length && !ONLY.includes(key)) continue;
    for (const [pi, pal] of T.palettes.entries()) {
      const en = T.copy.en, seed = 900 + pi * 131 + key.length * 17;
      const fx = T.fx[pi % T.fx.length], font = T.fonts[pi % T.fonts.length];
      const head = en.headlines[pi % en.headlines.length], sty = T.style || {};
      const look = { ...C.DEFAULT_STYLE, vibe: key, palette: pal, background: T.backgrounds[0], text_fx: fx, font, number_style: T.numbers[0],
        ...(T.skew ? { skew: T.skew[0] } : {}), ...(sty.tracking ? { tracking: sty.tracking[0] } : {}),
        ...(sty.color_mode ? { color_mode: sty.color_mode[0] } : {}), ...(sty.case ? { case: sty.case[0] } : {}),
        headline: head, tag: 'IPHONE 13 AND NEWER', number: '(562) 555-0142', number_label: 'CALL OR TEXT',
        points: 'FREE QUOTE, TOP DOLLAR PAID, MEET LOCALLY', feed_where: 'LONG BEACH • LAKEWOOD • DOWNEY', site: 'www.YourShop.com', aspect: '1:1', phones: ids.slice(0, 2) };
      const st = F.fullStyle(look, seed, index, { type_pair: 'house', type_any: true, font }, [], { look: 'own' });
      try {
        await E.loadFonts([...E.fontsFor(st), 'franklin']); await F.fullGroundReady(st);
        const ad = new F.FullAd(st, assets, SIZE, SIZE), c = F.fullStill(ad), pre = F.fullPreflight(ad, c);
        thumbs.push({ family: T.family, label: `${T.label} · ${pal}`, c });
        ads.push({ key, label: T.label, family: T.family, pal, fx, font, ground: T.backgrounds[0], head, url: c.toDataURL('image/jpeg', .9),
          fixes: pre.findings.filter(f => f.level === 'fix').map(f => f.code + ': ' + f.say), notes: pre.findings.filter(f => f.level !== 'fix').map(f => f.code) });
      } catch (e) { ads.push({ key, label: T.label, pal, fx, error: String(e && e.stack || e) }); }
    }
  }
  // the colour studies: each row a ramp drawn as a band with its name
  const rows = [];
  for (const k of ['vivid', 'even', 'pastel', 'neon', 'deep', 'spectral']) rows.push(['rainbow ' + k, CS.rainbow(48, { kind: k }), k === 'neon' ? '#0b0b12' : null]);
  for (const k of Object.keys(CS.IRIDESCENT_PRESETS)) rows.push(['iridescent ' + k, CS.iridescent(48, k), null]);
  for (const k of Object.keys(CS.GRADIENTS)) rows.push(['gradient ' + CS.GRADIENTS[k].label, CS.gradient(k, 48).stops, null]);
  rows.push(['sRGB navy to orange (what rule 5 saw)', null, null], ['OKLCH navy to orange, the safe way', CS.ramp(['#0b1f3a', '#ff7a00'], 48), null]);
  const W = 1400, rh = 46, cv = E.canvas(W, rows.length * rh + 20), x = cv.getContext('2d');
  x.fillStyle = '#16161a'; x.fillRect(0, 0, cv.width, cv.height); x.font = '15px sans-serif';
  rows.forEach(([name, stops, bg], i) => {
    const y = 10 + i * rh, bx = 330, bw = W - bx - 20;
    x.fillStyle = '#e8e8ee'; x.fillText(name, 14, y + 27);
    if (bg) { x.fillStyle = bg; x.fillRect(bx - 6, y, bw + 12, rh - 8); }
    const g = x.createLinearGradient(bx, 0, bx + bw, 0);
    if (stops) CS.addStops(g, stops); else { g.addColorStop(0, '#0b1f3a'); g.addColorStop(1, '#ff7a00'); }
    x.fillStyle = g; x.fillRect(bx, y + (bg ? 6 : 0), bw, rh - (bg ? 20 : 8));
  });
  // a contact sheet per family, four across
  const sheets = {};
  for (const fam of M.MOVEMENT_FAMILIES) {
    const cells = thumbs.filter(t => t.family === fam), w = 400, h = w + 26, cols = 4, rows = Math.ceil(cells.length / cols);
    if (!cells.length) continue;
    const sc = E.canvas(cols * w, rows * h), sx = sc.getContext('2d');
    sx.fillStyle = '#16161a'; sx.fillRect(0, 0, sc.width, sc.height); sx.font = '15px sans-serif'; sx.fillStyle = '#e8e8ee';
    cells.forEach((t, i) => { const X = (i % cols) * w, Y = Math.floor(i / cols) * h; sx.drawImage(t.c, X + 4, Y + 4, w - 8, w - 8); sx.fillText(t.label, X + 8, Y + w + 16); });
    sheets[fam] = sc.toDataURL('image/jpeg', .85);
  }
  return { ads, sheets, colour: cv.toDataURL('image/png') };
}, { ONLY, SIZE });

const dataOf = u => Buffer.from(u.split(',')[1], 'base64');
writeFileSync(OUT + 'colour.png', dataOf(res.colour));
for (const [fam, u] of Object.entries(res.sheets)) writeFileSync(`${OUT}sheet-${fam.toLowerCase().replace(/\W+/g, '-')}.jpg`, dataOf(u));
const report = [];
for (const a of res.ads) {
  if (a.error) { console.log('  ERROR ' + a.key + ' ' + a.pal + '\n' + a.error); report.push(a); continue; }
  writeFileSync(`${OUT}${a.key}__${a.pal}.jpg`, dataOf(a.url));
  console.log(`  ${a.fixes.length ? 'FIX ' : 'ok  '} ${a.label.padEnd(18)} ${a.pal.padEnd(18)} ${a.fx.padEnd(13)} ${a.font.padEnd(14)} ${a.fixes.join(' | ')}`);
  delete a.url; report.push(a);
}
writeFileSync(OUT + 'report.json', JSON.stringify(report, null, 2));
if (errors.length) console.log('page errors:\n' + errors.slice(0, 10).join('\n'));
await browser.close();
process.exit(report.some(a => a.error || (a.fixes && a.fixes.length)) ? 1 : 0);
