#!/usr/bin/env node
/* THE NUMBER'S ENTRANCE, FRAME BY FRAME (motion/engine.js Ad._reels, reelKit; DESIGN-LAW 195).

   The owner, 2026-12-09, over a video paused on its phone number: "frames look pixelated", "dont
   render good", "if you cut between looks like this". The slot and the roll cut the finished number,
   plate and all, into equal strips and moved each strip, so for a second every frame was a ticket in
   pieces. The figures now turn (or are typed) on a plate that stands whole. This draws each entrance
   for every number style, on the full ad (fullad.js numberPill) and on the engine's own ad
   (numberSprite), and fails when:

     kit       a number has no layers kept apart, or its windows do not match its figures (one per
               figure, in order, none overlapping, none through a figure's own advance);
     whole     while the figures turn, anything outside their windows differs from the same frame
               with the number already at rest (drawn with the entrance set to "pop", after it has
               landed): the plate, its shadow, its notches and the ground round it stand as they end;
     landing   the last frame before a slot or a roll lands differs from the first one after;
     still     the picture at rest depends on the entrance (slot and roll against pop);
     blur      a digit at the slot's full speed is drawn at one moment only in an export.

   usage:  python3 -m http.server 8931   (in the repo), then
           [GFX_BASE=http://127.0.0.1:8931/] [SHEET=dir] node scripts/number_reel_check.mjs
   Exits non-zero on a failure. SHEET=dir also writes one strip of frames per case. */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8931/').replace(/\/?$/, '/');
const SHEET = process.env.SHEET || '';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = []; page.on('pageerror', e => errors.push(String(e)));
await page.goto(BASE + 'motion/', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });

const rows = await page.evaluate(async wantSheet => {
  const E = await import('/motion/engine.js'), C = await import('/motion/catalog.js'), A = await import('/motion/accents.js'), F = await import('/motion/fullad.js');
  const { phones, index } = await E.loadPhones('/motion/phones/');
  const assets = { phones, index, accents: await A.loadAccents('/assets/cutouts/') };
  const ids = index.filter(m => /^iPhone 1[5-8]/.test(m.model)).slice(0, 2).map(m => m.id);
  const words = { headline: 'CRACKED? WE BUY IT', tag: 'IPHONE 11 TO 18 PRO MAX', feed_claim: 'HONEST BUYER', points: 'TEXT YOUR IMEI, CASH SAME DAY', number_label: 'TEXT US NOW', feed_where: 'LONG BEACH • CARSON • LAKEWOOD', site: 'www.YourShop.com' };
  const NUMBER = '(562) 555-0142';                                   // a sample number (555-01xx), never a shop's own line
  const out = [];
  const check = (kind, style, nin, ad) => {
    const row = { kind, style, nin, fails: [] }, bad = m => row.fails.push(m);
    const R = ad.num.reels, c = ad.num.c, t0 = ad.tl.number, [nx, ny] = ad.pos.num;
    if (!R) { bad('no layers kept apart (reels)'); return out.push(row); }
    // ---- kit: one window per figure, in order, none overlapping, cut between two figures
    const figs = [...ad.num.text].filter(ch => ch !== ' ');
    if (R.cells.length !== figs.length) bad(`${R.cells.length} windows for ${figs.length} figures`);
    R.cells.forEach((k, i) => {
      if (!(k[1] > k[0])) bad(`window ${i} is empty`);
      if (i && k[0] < R.cells[i - 1][1]) bad(`window ${i} overlaps the one before`);
      if (k[2] !== /\d/.test(figs[i] || '')) bad(`window ${i} is ${k[2] ? '' : 'not '}a digit's, the figure is "${figs[i]}"`);
    });
    if (R.cells.length && (R.cells[0][0] > R.x + 1 || R.cells[R.cells.length - 1][1] < R.x + R.ink.width - 1)) bad('the windows do not span the figures');
    for (const l of [R.bare, R.top]) if (l && (l.width !== c.width || l.height !== c.height)) bad('a layer of the plate is not the sprite\'s size');
    const some = R.cells.some(k => k[2]), turning = R.cells.filter(k => nin === 'type' || !some || k[2]), m = turning.length;
    const [lead, step, dur] = nin === 'slot' ? [.1, .045, .5] : nin === 'roll' ? [.08, .04, .35] : [0, Math.min(.06, .7 / Math.max(1, m)), 0];
    const end = t0 + lead + (m - 1) * step + dur;
    const cv = E.canvas(ad.W, ad.H), ctx = cv.getContext('2d'), ref = E.canvas(ad.W, ad.H), rctx = ref.getContext('2d');
    const frame = (x, t, as) => { ad.st.number_in = as; ad.still = null; ad.frame(x, t, E.EXPORT_QUALITY, 1 / 30); ad.st.number_in = nin; };
    // ---- whole: outside the figures' windows the frame is the frame of a number already at rest
    const X0 = Math.floor(nx) - 40, Y0 = Math.floor(ny) - 40, BW = c.width + 80, BH = c.height + 80;
    const wy0 = ny + R.band[0] - R.soft - 2, wy1 = ny + R.band[1] + R.soft + 2;
    const inWindow = (x, y) => y >= wy0 && y <= wy1 && turning.some(k => x >= nx + k[0] - 2 && x <= nx + k[1] + 2);
    let worstOut = 0, overOut = 0, moved = 0;
    const times = []; for (let t = t0 + .5; t < end - .02; t += (end - t0 - .5) / 4 || 1) times.push(t);   // the pop has landed by .45
    if (nin === 'roll' || nin === 'type') times.unshift(t0 + .46);
    for (const t of times) {
      frame(ctx, t, nin); frame(rctx, t, 'pop');
      const a = ctx.getImageData(X0, Y0, BW, BH).data, b = rctx.getImageData(X0, Y0, BW, BH).data;
      for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
        const i = (y * BW + x) * 4, d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
        if (inWindow(X0 + x, Y0 + y)) { if (d > 40) moved++; continue; }
        if (d > worstOut) worstOut = d; if (d > 24) overOut++;
      }
    }
    row.worstOut = worstOut; row.overOut = overOut;
    if (overOut > 0) bad(`${overOut} px outside the figures' windows differ from the number at rest (worst ${worstOut})`);
    if (times.length && !moved) bad('nothing moves inside the windows: the entrance draws nothing');
    // ---- landing: the last moving frame is the landed one (a typed number's last figure appears on it)
    if (nin !== 'type') {
      frame(ctx, end - 1e-4, nin); frame(rctx, end + 1e-4, nin);
      const a = ctx.getImageData(X0, Y0, BW, BH).data, b = rctx.getImageData(X0, Y0, BW, BH).data;
      let worst = 0, over = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d > worst) worst = d; if (d > 24) over++; }
      row.landing = worst; if (over > 0) bad(`${over} px jump as it lands (worst ${worst})`);
      // ---- still: the picture at rest is the pop's
      frame(ctx, end + .6, nin); frame(rctx, end + .6, 'pop');
      const s1 = ctx.getImageData(X0, Y0, BW, BH).data, s2 = rctx.getImageData(X0, Y0, BW, BH).data;
      let ds = 0; for (let i = 0; i < s1.length; i++) if (s1[i] !== s2[i]) ds++;
      if (ds) bad(`the number at rest differs from the pop's in ${ds} values`);
    }
    // ---- blur: at the slot's full speed a digit is drawn across the frame's shutter
    if (nin === 'slot') {
      frame(ctx, t0 + .3, nin);
      // a turning digit's window, down its middle: a figure drawn at one moment has rows of full ink
      // and rows of none; one drawn across the shutter has neither over most of the window
      const k = turning[Math.min(2, m - 1)], L = ad._reelC.getContext('2d').getImageData(Math.round((k[0] + k[1]) / 2) - 3, 0, 6, ad._reelC.height).data;
      let part = 0, any = 0; for (let i = 3; i < L.length; i += 4) { if (L[i] > 8) { any++; if (L[i] < 247) part++; } }
      row.blur = any ? +(part / any).toFixed(2) : 0;
      if (!any || part / any < .5) bad(`a digit at full speed is ${any ? Math.round(part / any * 100) + '% soft' : 'not drawn'}: it should be a streak`);
    }
    if (wantSheet) {
      const n = 6, sh = E.canvas(BW * n, BH), sx = sh.getContext('2d');
      for (let i = 0; i < n; i++) { frame(ctx, t0 + (end - t0) * (i + .5) / n, nin); sx.drawImage(cv, X0, Y0, BW, BH, i * BW, 0, BW, BH); }
      row.sheet = sh.toDataURL('image/jpeg', .85);
    }
    out.push(row);
  };
  for (const nin of ['slot', 'roll', 'type']) {
    for (const [style, fill] of [['pill', false], ['pill', 'stripes'], ['pill', 'glass'], ['pill', 'outline'], ['box', false], ['ticket', false], ['tag', false], ['underline', false]]) {
      const st = F.fullStyle({ ...C.DEFAULT_STYLE, ...words, number: NUMBER, aspect: '1:1', area: '90802', phones: ids, duration: 6 }, 4242, index);
      st.number_in = nin; st.number_style = style; st.plate_fill = fill || ''; st.urgency = 'none';
      await F.fullGroundReady(st); await E.loadFonts([...E.fontsFor(st), 'franklin']);
      check('full', style + (fill ? '+' + fill : ''), nin, new F.FullAd(st, assets, 1080, 1080));
    }
    for (const style of C.OPTIONS.number_style) for (const format of ['dashed', 'parens']) {
      const st = { ...C.DEFAULT_STYLE, headline: 'WE BUY IPHONES', number: NUMBER, number_format: format, aspect: '1:1', phones: ids, duration: 6, seed: 77, number_in: nin, number_style: style, urgency: 'none' };
      await E.loadFonts(E.fontsFor(st));
      check('ad', style + ' ' + format, nin, new E.Ad(st, assets, 1080, 1080));
    }
  }
  return out;
}, !!SHEET);

let failed = 0;
if (SHEET) mkdirSync(SHEET, { recursive: true });
for (const r of rows) {
  if (SHEET && r.sheet) writeFileSync(`${SHEET}/${r.kind}-${r.nin}-${r.style.replace(/\W+/g, '_')}.jpg`, Buffer.from(r.sheet.split(',')[1], 'base64'));
  if (r.fails.length) { failed++; console.log(`  FAIL ${r.kind} ${r.style} ${r.nin}: ${r.fails.join('; ')}`); }
}
if (errors.length) { failed++; console.log('  FAIL page errors: ' + [...new Set(errors)].slice(0, 3).join(' | ')); }
const of = k => rows.filter(r => r.nin === k);
console.log(`number entrances: ${rows.length} cases (${of('slot').length} slot, ${of('roll').length} roll, ${of('type').length} type), ${failed} failed`
  + ` · worst outside the windows ${Math.max(...rows.map(r => r.worstOut || 0))} of 255, worst on landing ${Math.max(...rows.map(r => r.landing || 0))}`
  + ` · a digit at full speed ${Math.round(Math.min(...of('slot').map(r => r.blur ?? 1)) * 100)}% soft at least`);
await browser.close();
process.exit(failed ? 1 : 0);
