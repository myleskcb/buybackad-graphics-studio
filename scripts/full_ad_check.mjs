#!/usr/bin/env node
/* THE FULL AD, MEASURED (motion/fullad.js FullAd, and its switch in the video maker).

   The owner, 2026-11-11: "I still don't see picture ads that look in line with the video ads",
   then "need to make sure we're maximize elements.. sizing.. spacing.. positioning.." and "also
   eye catchy elements". The full ad is laid out by rule, so it has to hold for any words a
   customer types, in every size, the first time. This draws it for a spread of words, phones,
   sizes and looks and fails when:

     elements     a block whose words were given is missing from the picture;
     sizing       a line is set under its floor (FULL in fullad.js), or the product stands under
                  15% of the height (30% on a wide frame) with ordinary words;
     spacing      two blocks overlap or stand nearer than the gap, or a block is inside the margin;
     positioning  the words are off their axis (every block's middle on the column's middle);
     eye-catchers an ad with ordinary words has no sticker and no mark at the number (the chevrons, an
                arrow or an icon: cta_mark);
     contrast     a line added to the ground reads under 3.5:1 on the ground drawn under it;
     pre-flight   the ad's own pre-flight (fullPreflight: the delivered picture measured pixel by
                  pixel, and the words) finds something to fix on an ad with ordinary words.

   "Ordinary words" are the lengths the maker's own lists hold. Longer ones (a 44-letter headline,
   three long towns) may cost the product its size or set the headline small; the page says so to
   the customer (syncFull in motion/app.js), and here that is reported, not failed. An overlap or
   a block off the frame fails whatever the words.

   Then every other product the full ad can be about (motion/subjects.json, the offer family's
   35 lines): each drawn in every size with the words its line brings, held to the same rules,
   and its pictures to standing off their ground.

   Then the card lines (rule 177): a card ad never stands on a photograph, at any seed, in any metro
   or none, from a recipe's lean or its card's photograph, with a photograph given with the ad or the
   maker's Background set to one; each draws a painted ground.

   Then the page: the maker opens on the full ad, its fields redraw it, Any look brings the old
   panel back, the photo downloads at 1440, nothing scrolls sideways at 390, no page error.

   usage:  python3 -m http.server 8931   (in the repo), then
           [GFX_BASE=http://127.0.0.1:8931/] [SEEDS=6] [SHEET=dir] [PARTS=ads,lines,cards,page] node scripts/full_ad_check.mjs
   Exits non-zero on a failure. SHEET=dir also writes sheet.jpg, one ad per case. PARTS runs only the
   parts named (all four by default). */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8931/').replace(/\/?$/, '/');
const SEEDS = +(process.env.SEEDS || 6), SHEET = process.env.SHEET || '';
const PARTS = new Set((process.env.PARTS || 'ads,lines,cards,page').split(',').map(s => s.trim()));

const WORDS = {
  ordinary: { headline: 'SELL YOUR IPHONE', tag: 'IPHONE 15 – 18 PRO MAX', feed_claim: 'TOP DOLLAR • FAST CASH', points: 'TEXT YOUR IMEI, CASH SAME DAY, NO FEES', number_label: 'CALL OR TEXT', feed_where: 'LONG BEACH • LAKEWOOD • DOWNEY', site: 'www.YourShop.com' },
  short: { headline: 'WE BUY IPHONES', tag: 'ALL MODELS WANTED', feed_claim: 'TOP DOLLAR PAID', points: 'FREE QUOTE, PAID TODAY, NO FEES', number_label: 'TEXT US NOW', feed_where: 'LA', site: 'iPhones.LA' },
  spanish: { headline: 'COMPRAMOS TU IPHONE', tag: 'TODOS LOS MODELOS', feed_claim: 'COMPRADOR LOCAL • PAGO HOY', points: 'COTIZACIÓN GRATIS, PAGO EN EFECTIVO, SIN COMISIONES', number_label: 'LLAMA O MANDA TEXTO', feed_where: 'LONG BEACH • LAKEWOOD • DOWNEY', site: 'www.TuTienda.com', lang: 'es' },
  defaults: { headline: 'CASH FOR IPHONES' },                                  // everything else left for fullStyle to fill
  long: { headline: 'TURN YOUR OLD CRACKED IPHONE INTO CASH TODAY', tag: 'TEXT YOUR IMEI → FIRM QUOTE → GET PAID', feed_claim: 'ALWAYS AVAILABLE • QUICK REPLIES', points: 'NO OBLIGATION, FAIR & HONEST, LOCAL MEETUP', number_label: 'TEXT FOR A QUOTE', feed_where: 'HUNTINGTON BEACH • FOUNTAIN VALLEY • COSTA MESA', site: 'www.a-rather-long-shop-name.com' },
};
const LENIENT = new Set(['long']);                  // where a small headline or a small product is said, not failed
const ASPECTS = ['1:1', '4:5', '9:16', '16:9'];

const browser = await chromium.launch();
const failures = [], notes = [];
const fail = m => { failures.push(m); console.log('  FAIL ' + m); };

/* ---------- 1. the ad itself, drawn by the engine ---------- */
if (PARTS.has('ads')) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto(BASE + 'motion/', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });
  const out = await page.evaluate(async ({ WORDS, ASPECTS, SEEDS, wantSheet }) => {
    const E = await import('/motion/engine.js'), C = await import('/motion/catalog.js'), A = await import('/motion/accents.js'), F = await import('/motion/fullad.js');
    const { phones, index } = await E.loadPhones('/motion/phones/');
    const assets = { phones, index, accents: await A.loadAccents('/assets/cutouts/') };
    const models = [...new Set(index.map(m => m.model))].filter(m => /^iPhone 1[5-8]/.test(m));
    const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const lumOf = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16))); return .2126 * r + .7152 * g + .0722 * b; };
    const rows = [], sheet = [];
    let n = 0;
    for (const [name, words] of Object.entries(WORDS)) for (const aspect of ASPECTS) for (let s = 0; s < SEEDS; s++) {
      const seed = 9001 + n++ * 7919, model = models[n % models.length];
      const ids = index.filter(m => m.model === model).map(m => m.id), count = [3, 2, 1, 3, 2][s % 5];
      /* the area the words name (Long Beach's 562): since rule 190 a photograph of a place stands only behind its own
         area's ads, and an iPhone ad that names no area has no photograph of its own world to stand on */
      const st = F.fullStyle({ ...C.DEFAULT_STYLE, ...words, number: '(562) 999-4994', aspect, area: '90802', phones: ids.slice(0, count) }, seed, index);
      await F.fullGroundReady(st); await E.loadFonts([...E.fontsFor(st), 'franklin']);   // a photo ground loaded first, as a download waits for it
      const [W0, H0] = E.ASPECTS[aspect], k = 1080 / Math.min(W0, H0);
      const ad = new F.FullAd(st, assets, Math.round(W0 * k), Math.round(H0 * k));
      const why = F.fullBlockers(ad), m = F.fullMeasure(ad), R = ad.full.rects, col = ad.full.col, mid = (col[0] + col[1]) / 2;
      // every block whose words were given is on the picture
      // the line under the headline stands on the sign when there is one (inside the headline's block: rule 158)
      const want = { claim: st.feed_claim, line: st.feed_line && !ad.full.board, 'call to action': st.number_label, footer: st.feed_where || st.feed_site, 'selling points': st.points, product: st.phones.length };
      const missing = Object.entries(want).filter(([b, v]) => v && !R[b]).map(([b]) => b);
      // one axis: the words' blocks centred on the column
      // one alignment (rule 158): every block's middle on the column's middle, or on a left-aligned card every block's
      // left edge on the column's (the headline's letters stand in by half their treatment's reach: they are measured
      // by their row's own box, which starts at the column's edge)
      const left = ad.full.layout && ad.full.layout.align === 'left';
      const lead = left && !ad.full.board ? ad.size * (F.FX_REACH[st.text_fx] || .34) / 2 : 0;
      const offAxis = ['claim', 'headline', 'line', 'call to action', 'number', 'footer'].filter(b => R[b] && (left ? Math.abs(R[b][0] - (b === 'headline' ? lead : 0) - col[0]) > ad.W * .004 : Math.abs((R[b][0] + R[b][2]) / 2 - mid) > ad.W * .004));
      // the lines added to the ground, against the ground drawn under them: its brightest tenth
      // under light ink (darkest under dark) must still give 3.5:1
      const g = ad.bg.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, ad.W, ad.H).data, ink = ad.full.ink || ad.pHead.ink, light = lumOf(ink) >= .18;
      const contrast = {};
      for (const b of ['line', 'call to action', 'footer'].filter(n => (ad.full.onGround || [n]).includes(n))) {   // the lines on the ground itself (not on a sign, a bubble or a band)
        const r = R[b]; if (!r) continue;
        const Ls = [];
        for (let y = Math.max(0, r[1] | 0); y < Math.min(ad.H, r[3]); y += 3) for (let x = Math.max(0, r[0] | 0); x < Math.min(ad.W, r[2]); x += 3) { const q = (y * ad.W + x) * 4; Ls.push(.2126 * lin(g[q]) + .7152 * lin(g[q + 1]) + .0722 * lin(g[q + 2])); }
        Ls.sort((a, c) => a - c);
        const worst = Ls[Math.min(Ls.length - 1, Math.floor(Ls.length * (light ? .9 : .1)))], L = lumOf(ink);
        contrast[b] = +((Math.max(L, worst) + .05) / (Math.min(L, worst) + .05)).toFixed(2);
      }
      // the ad's own pre-flight, on the picture as delivered
      const c = F.fullStill(ad), pre = F.fullPreflight(ad, c);
      rows.push({ name, aspect, seed, palette: st.full_colour, ground: st.background === 'photo' ? (ad.groundImg ? 'photo' : 'photo not drawn') : ['radial', 'tonal', 'linear'].includes(st.background) ? 'house' : /^pair_/.test(st.background) ? 'gradient' : /^pat_/.test(st.background) ? 'pattern' : 'scene', phones: st.phones.length, why, missing, offAxis, contrast, m, bpp: (pre.checks.find(x => x.id === 'calm') || {}).bpp || 0, pre: { ok: pre.ok, failed: pre.checks.filter(x => !x.ok).map(x => x.id + ': ' + x.value), findings: pre.findings } });
      if (wantSheet && s === 0) sheet.push([`${name} ${aspect}`, c.toDataURL('image/jpeg', .88), ad.W, ad.H]);
    }
    /* a photograph given with the ad (ground_photo: the contract the recipes made from older cards use)
       is drawn, passes the pre-flight, moves under the words in the video and holds still for the photo */
    const gp = { src: 'assets/bg-web/wallpaper-lake-tahoe-sunset-4.jpg', focus: [.5, .5] };
    const st2 = F.fullStyle({ ...C.DEFAULT_STYLE, ...Object.values(WORDS)[0], number: '(562) 999-4994', aspect: '1:1', ground_photo: gp }, 4242, index);
    await F.fullGroundReady(st2); await E.loadFonts([...E.fontsFor(st2), 'franklin']);
    const ad2 = new F.FullAd(st2, assets, 1080, 1080), still2 = F.fullStill(ad2), pre2 = F.fullPreflight(ad2, still2);
    const corner = c => { const d = c.getContext('2d').getImageData(24, 1020, 60, 36).data; let v = 0; for (let i = 0; i < d.length; i += 4) v += d[i] + d[i + 1] + d[i + 2]; return v / (d.length / 4); };
    const f0 = E.canvas(1080, 1080); ad2.still = null; ad2.frame(f0.getContext('2d'), 0, { subsFly: 1, subsMove: 1 }, 1 / 30);
    // after the photo's moment and before the end card (since DESIGN-LAW 196 the end card is on a beat and may follow
    // the photo by less than 0.1 s)
    const tAfter = ad2.tHold + Math.min(.1, ad2.tOutro != null ? (ad2.tOutro - ad2.tHold) / 2 : .1);
    const fh = E.canvas(1080, 1080); ad2.still = null; ad2.frame(fh.getContext('2d'), tAfter, { subsFly: 1, subsMove: 1 }, 1 / 30);
    const contract = { bg: st2.background, drawn: !!ad2.groundImg, ok: pre2.ok, findings: pre2.findings.filter(f => f.level === 'fix').map(f => f.say), moved: Math.abs(corner(f0) - corner(still2)) > 3, held: Math.abs(corner(fh) - corner(still2)) < 1.5 };
    return { rows, sheet, contract };
  }, { WORDS, ASPECTS, SEEDS, wantSheet: !!SHEET });
  if (errors.length) fail('page errors while drawing: ' + errors.slice(0, 3).join(' | '));

  const hard = /overlap|px apart|inside the margin|left out|touch/, preNotes = {};
  for (const r of out.rows) {
    const id = `${r.name} ${r.aspect} seed ${r.seed} (${r.palette}, ${r.phones} phone${r.phones === 1 ? '' : 's'})`;
    const lenient = LENIENT.has(r.name);
    if (r.missing.length) (lenient ? notes : failures).push(`${id}: missing ${r.missing.join(', ')}`), lenient || console.log(`  FAIL ${id}: missing ${r.missing.join(', ')}`);
    for (const w of r.why) {
      if (hard.test(w) && !(lenient && /left out/.test(w))) fail(`${id}: ${w}`);
      else if (lenient) notes.push(`${id}: ${w}`);
      else fail(`${id}: ${w}`);
    }
    if (r.offAxis.length) fail(`${id}: off the axis: ${r.offAxis.join(', ')}`);
    for (const [b, c] of Object.entries(r.contrast)) if (c < 3.5) fail(`${id}: ${b} reads ${c}:1 on its ground`);
    if (!lenient && r.phones && !r.m.sticker && !r.m.mark) fail(`${id}: no sticker and no mark at the number`);   // a mark: the chevrons, an arrow, an icon (cta_mark, 2026-11-18)
    for (const f of r.pre.findings) { if (f.level === 'fix' && !lenient) fail(`${id}: pre-flight: ${f.say}`); else preNotes[f.code] = (preNotes[f.code] || 0) + 1; }
    for (const c of r.pre.failed) if (!lenient && /^(edge|reads)/.test(c)) fail(`${id}: pre-flight check ${c}`);
  }
  // what the set came to, by size
  const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  console.log(`drew ${out.rows.length} full ads: ${Object.keys(WORDS).length} sets of words x ${ASPECTS.length} sizes x ${SEEDS} looks`);
  for (const a of ASPECTS) {
    const rs = out.rows.filter(r => r.aspect === a && !LENIENT.has(r.name)), wp = rs.filter(r => r.phones);
    console.log(`  ${a.padEnd(5)} headline ${med(rs.map(r => r.m.px.headline))}px  number ${med(rs.map(r => r.m.px.number))}px  smallest line ${Math.min(...rs.map(r => r.m.smallest))}px  product ${Math.round(med(wp.map(r => r.m.product)) * 100)}% of the height  sticker ${wp.filter(r => r.m.sticker).length}/${wp.length}  icon ${wp.filter(r => r.m.icon).length}/${wp.length}  mark ${rs.filter(r => r.m.mark).length}/${rs.length} (chevrons ${rs.filter(r => r.m.chevrons).length})  frame covered ${Math.round(med(rs.map(r => r.m.fill)) * 100)}%`);
  }
  if (notes.length) console.log(`  said to the customer, not failed (long words): ${notes.length}, e.g. ${notes[0]}`);
  { const b = out.rows.map(r => r.bpp).filter(Boolean).sort((x, y) => x - y); if (b.length) console.log(`  how busy (JPEG bytes a pixel x100): least ${(b[0] * 100).toFixed(1)}, middle ${(b[b.length >> 1] * 100).toFixed(1)}, most ${(b[b.length - 1] * 100).toFixed(1)}`); }
  { // the grounds (spec/full-grounds.json, 2026-11-18): every kind drawn, a photograph about its share, every one painted
    const by = {}; for (const r of out.rows) by[r.ground] = (by[r.ground] || 0) + 1;
    const n = out.rows.length, photo = (by.photo || 0) / n;
    console.log(`  grounds: ${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(', ')} of ${n}`);
    if (by['photo not drawn']) fail(`${by['photo not drawn']} ads drew a photo ground that was never painted`);
    if (!(photo >= .15 && photo <= .6) || !by.scene || !by.house || !by.gradient || !by.pattern) fail(`the grounds' shares are off the table: ${JSON.stringify(by)} of ${n}`);
    const c = out.contract;
    if (!(c.bg === 'photo' && c.drawn && c.ok && c.moved && c.held)) fail(`a ground_photo given with the ad: ${JSON.stringify(c)}`);
    else console.log('  ok   a ground_photo given with the ad is drawn, passes its pre-flight, moves in the video and holds still for the photo');
  }
  console.log(`  pre-flight on the delivered picture: ${out.rows.filter(r => r.pre.ok).length}/${out.rows.length} with nothing to fix; notes said: ${Object.entries(preNotes).map(([k, n]) => k + ' ' + n).join(', ') || 'none'}`);
  if (SHEET && out.sheet.length) {
    mkdirSync(SHEET, { recursive: true });
    const url = await page.evaluate(async (items) => {
      const cell = 300, lab = 20, cols = 4, hs = items.map(i => Math.round(cell * i[3] / i[2])), rowsN = Math.ceil(items.length / cols);
      const rowH = []; for (let r = 0; r < rowsN; r++) rowH.push(Math.max(...hs.slice(r * cols, r * cols + cols)) + lab);
      const c = document.createElement('canvas'); c.width = cols * cell; c.height = rowH.reduce((a, b) => a + b, 0);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.font = 'bold 13px sans-serif';
      let y = 0;
      for (let i = 0; i < items.length; i++) {
        if (i && i % cols === 0) y += rowH[i / cols - 1];
        const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = items[i][1]; });
        x.fillStyle = '#111'; x.fillText(items[i][0], (i % cols) * cell + 4, y + 14); x.drawImage(img, (i % cols) * cell, y + lab, cell - 2, hs[i]);
      }
      return c.toDataURL('image/jpeg', .86);
    }, out.sheet);
    writeFileSync(SHEET.replace(/\/?$/, '/') + 'sheet.jpg', Buffer.from(url.split(',')[1], 'base64'));
    console.log('  wrote ' + SHEET.replace(/\/?$/, '/') + 'sheet.jpg');
  }
  await page.close();
}

/* ---------- 2. every other product ---------- */
if (PARTS.has('lines')) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto(BASE + 'motion/', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });
  const out = await page.evaluate(async ({ ASPECTS, wantSheet }) => {
    const E = await import('/motion/engine.js'), C = await import('/motion/catalog.js'), A = await import('/motion/accents.js'), F = await import('/motion/fullad.js');
    const { phones, index } = await E.loadPhones('/motion/phones/');
    const assets = { phones, index, accents: await A.loadAccents('/assets/cutouts/') };
    const subs = (await (await fetch('/motion/subjects.json', { cache: 'no-store' })).json()).subjects.filter(s => s.key !== 'iphone');
    const rows = [], sheet = [];
    let n = 0;
    for (const S of subs) for (const aspect of ASPECTS) {
      const setN = S.sets.length ? n % S.sets.length : 0, seed = 12001 + n++ * 6151;
      const got = await F.loadSubjectSet(S, setN, '/assets/cutouts/'); Object.assign(assets.phones, got.assets);
      const st = F.fullStyle({ ...C.DEFAULT_STYLE, subject: S.key, phones: got.ids.length ? got.ids : ['none'], headline: S.heads[n % S.heads.length].toUpperCase(), tag: S.models.toUpperCase(), points: S.points,
        number: '(562) 999-4994', aspect, feed_where: 'LONG BEACH • LAKEWOOD • DOWNEY', site: 'www.YourShop.com' }, seed, index);
      await F.fullGroundReady(st); await E.loadFonts([...E.fontsFor(st), 'franklin']);
      const [W0, H0] = E.ASPECTS[aspect], k = 1080 / Math.min(W0, H0);
      const ad = new F.FullAd(st, assets, Math.round(W0 * k), Math.round(H0 * k));
      const c = F.fullStill(ad), pre = F.fullPreflight(ad, c);
      // every picture the ad asks for is drawn (a line's first set is its pool since 2026-11-18: the seed draws one entry of it)
      rows.push({ key: S.key, aspect, pictures: st.phones.filter(id => id !== 'none').length, drawn: ad.phones.length, why: F.fullBlockers(ad), m: F.fullMeasure(ad), voice: st.voice, fixes: pre.findings.filter(f => f.level === 'fix').map(f => f.say), failed: pre.checks.filter(x => !x.ok && /^(edge|reads)$/.test(x.id)).map(x => x.id + ': ' + x.value) });
      if (wantSheet && aspect === '1:1') {
        const small = E.canvas(360, 360); small.getContext('2d').drawImage(c, 0, 0, 360, 360);
        sheet.push([S.key, small.toDataURL('image/jpeg', .86), 360, 360]);
      }
    }
    return { rows, sheet, lines: subs.length };
  }, { ASPECTS, wantSheet: !!SHEET });
  if (errors.length) fail('page errors while drawing the other products: ' + errors.slice(0, 3).join(' | '));
  // a models line is as long as the offer family wrote it: two rows of it may cost a square's product some height,
  // which is said to the customer; anything else fails
  const soft = /^product \d+% of the height$/;
  let softN = 0;
  for (const r of out.rows) {
    const id = `${r.key} ${r.aspect}`;
    if (r.pictures !== r.drawn) fail(`${id}: ${r.pictures} pictures, ${r.drawn} drawn`);
    if (r.voice !== 'off') fail(`${id}: a phone voice-over on an ad that is not about phones`);
    for (const w of r.why) { if (soft.test(w)) softN++; else fail(`${id}: ${w}`); }
    for (const f of r.fixes) fail(`${id}: pre-flight: ${f}`);
    for (const c of r.failed) fail(`${id}: pre-flight check ${c}`);
    if (r.pictures && !r.m.sticker && !r.m.mark) fail(`${id}: no sticker and no mark at the number`);
  }
  const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  const wp = out.rows.filter(r => r.pictures);
  console.log(`drew ${out.rows.length} full ads for ${out.lines} other products (${new Set(wp.map(r => r.key)).size} with pictures): headline ${med(out.rows.map(r => r.m.px.headline))}px, product ${Math.round(med(wp.map(r => r.m.product)) * 100)}% of the height, sticker ${wp.filter(r => r.m.sticker).length}/${wp.length}` + (softN ? `; ${softN} with a small product, said to the customer` : ''));
  if (SHEET && out.sheet.length) {
    const url = await page.evaluate(async (items) => {
      const cell = 240, lab = 18, cols = 7, rowsN = Math.ceil(items.length / cols);
      const c = document.createElement('canvas'); c.width = cols * cell; c.height = rowsN * (cell + lab);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.font = 'bold 12px sans-serif';
      for (let i = 0; i < items.length; i++) {
        const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = items[i][1]; });
        const cx = (i % cols) * cell, cy = Math.floor(i / cols) * (cell + lab);
        x.fillStyle = '#111'; x.fillText(items[i][0], cx + 4, cy + 13); x.drawImage(img, cx, cy + lab, cell - 2, cell - 2);
      }
      return c.toDataURL('image/jpeg', .86);
    }, out.sheet);
    writeFileSync(SHEET.replace(/\/?$/, '/') + 'subjects.jpg', Buffer.from(url.split(',')[1], 'base64'));
    console.log('  wrote ' + SHEET.replace(/\/?$/, '/') + 'subjects.jpg');
  }
  await page.close();
}

/* ---------- 2b. a card ad stands on a painted ground (rule 177) ---------- */
/* The owner's rule (DESIGN-LAW 161, 170): photographs behind paid ads are public domain or CC0, read by
   eye, and the card ads stand on painted grounds until the shop shoots its own. The card lines' own
   pools held credited bg-web photographs, the area's city photographs joined them three times over, and
   a rebuilt recipe could lean to its card's photograph: a sports-card library ad stood on the Griffith
   Observatory. Every way a card ad's ground is chosen is drawn here, and none may be a photograph. */
if (PARTS.has('cards')) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto(BASE + 'motion/', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });
  const out = await page.evaluate(async ({ SEEDS }) => {
    const E = await import('/motion/engine.js'), C = await import('/motion/catalog.js'), F = await import('/motion/fullad.js');
    const P = await import('/motion/full-points.js'), M = await import('/motion/metros.js'), G = await import('/motion/full-grounds.js');
    const { index } = await E.loadPhones('/motion/phones/');
    const subs = (await (await fetch('/motion/subjects.json', { cache: 'no-store' })).json()).subjects;
    // the card lines: every line whose goods are trading cards (full-points.js kindOf), never fewer than the two
    const cards = subs.filter(s => P.kindOf(s.key) === 'cards');
    const R = await (await fetch('/motion/recipes.json', { cache: 'no-store' })).json();
    const recipes = (R.recipes || []).filter(r => cards.some(s => s.key === r.subject));
    if (R.lean) recipes.forEach(r => { if (r.hint) r.hint.lean = R.lean; });
    // no area, and an area in each metro the library holds photographs of (a ZIP code, as Easy Mode passes it)
    const areas = [''], seen = new Set();
    for (let z = 0; z < 1000; z++) { const zip = String(z).padStart(3, '0') + '01', m = M.metroOf(zip); if (m && (G.GROUND_PLACES[m] || []).length && !seen.has(m)) { seen.add(m); areas.push(zip); } }
    const sets = {};
    for (const S of cards) { sets[S.key] = []; for (let i = 0; i < Math.max(1, S.sets.length); i++) sets[S.key].push((await F.loadSubjectSet(S, i, '/assets/cutouts/')).ids); }
    const anyPhoto = Object.keys(G.GROUND_PHOTOS).find(f => /bg-free\/geo-/.test(f)) || Object.keys(G.GROUND_PHOTOS)[0];
    const by = {}, bad = {}, n = { drawn: 0 };
    const look = (why, st) => {
      n.drawn++; const k = st.background === 'photo' || st.ground_photo ? 'photo' : st.full_ground; by[k] = (by[k] || 0) + 1;
      if (k === 'photo') (bad[why] = bad[why] || []).push(`${st.subject} seed ${st.seed}${st.area ? ' in ' + st.area : ''}: ${st.ground_photo ? st.ground_photo.src.split('/').pop() : 'a photograph'}`);
    };
    const base = (S, seed, extra = {}) => ({ ...C.DEFAULT_STYLE, subject: S.key, phones: sets[S.key][seed % sets[S.key].length], headline: S.heads[seed % S.heads.length].toUpperCase(), tag: S.models.toUpperCase(),
      number: '(562) 999-4994', aspect: '1:1', ...extra });
    for (const S of cards) for (const area of areas) for (let s = 1; s <= SEEDS; s++) {
      const seed = 3001 + s * 7919;
      // the seed's own draw, as the maker and the gallery draw it
      look('the seed\'s own draw', F.fullStyle(base(S, seed, { area }), seed, index));
      // the maker's Background panel set to a photograph, and a photograph given with the ad
      if (s % 4 === 0) look('Background set to a photograph', F.fullStyle(base(S, seed, { area }), seed, index, { ground_kind: 'photo' }));
      if (s % 4 === 1) look('a ground_photo given with the ad', F.fullStyle(base(S, seed, { area, ground_photo: { src: anyPhoto, focus: [.5, .5] } }), seed, index));
      // a look handed in on a photograph: a video look kept as its own (Any look, the gallery), a ground picked by hand
      if (s % 4 === 2) look('a look kept as its own, on a photograph', F.fullStyle(base(S, seed, { area, background: 'photo', ground_photo: { src: anyPhoto, focus: [.5, .5] } }), seed, index, {}, [], { look: 'own' }));
      if (s % 4 === 3) look('a photograph picked by hand', F.fullStyle(base(S, seed, { area }), seed, index, { background: 'photo' }));
    }
    // every card recipe as Easy Mode and the library draw it (full-ad-studio.js styleNow): its own words, its hint as a
    // lean, its card's photograph as a ground it may stand on, the library's Long Beach ZIP; on its own seed and others
    for (const r of recipes) {
      const S = cards.find(s => s.key === r.subject);
      for (const [seed, area] of [[r.seed, '90802 · Long Beach'], [r.seed, ''], ...[1, 2, 3].map(k => [r.seed + k * 104729, areas[(r.seed + k) % areas.length]])]) {
        const st = { ...base(S, seed, { area }), ...(r.words.headline ? { headline: r.words.headline } : {}), subject_set: (r.pictures || []).length || r.words_only ? 1 : 0,
          ...(r.ground_photo ? { ground_hint: { ...r.ground_photo } } : {}), ...(r.hint ? { hint: r.hint } : {}) };
        look('a recipe\'s lean', F.fullStyle(st, seed, index));
      }
    }
    return { lines: cards.map(s => s.key), areas: areas.length, recipes: recipes.length, drawn: n.drawn, by, bad };
  }, { SEEDS: Math.max(SEEDS * 20, 120) });
  if (errors.length) fail('page errors while drawing the card lines: ' + errors.slice(0, 3).join(' | '));
  if (!out.lines.includes('pokemon') || !out.lines.includes('sports')) fail(`the card lines are ${out.lines.join(', ') || 'none'}: Pokémon and sports cards must be among them`);
  for (const [why, L] of Object.entries(out.bad)) fail(`a card ad on a photograph (${why}): ${L.length}, e.g. ${L.slice(0, 3).join('; ')}`);
  console.log(`drew ${out.drawn} card ads (${out.lines.join(', ')}; ${out.areas - 1} metros and none; ${out.recipes} recipes): ${Object.entries(out.by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  if (!Object.keys(out.bad).length) console.log('  ok   no card ad stands on a photograph: every one on a painted ground');
  await page.close();
}

/* ---------- 3. the page ---------- */
if (PARTS.has('page')) {
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('pgfx_local_demo', '1'); } catch (e) { /* none */ } });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  const ok = (c, m) => { if (c) console.log('  ok   ' + m); else fail(m); };
  await page.goto(BASE + 'motion/', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });
  const shown = id => page.evaluate(i => { const e = document.getElementById(i); return !!e && e.getClientRects().length > 0; }, id);
  ok(await page.evaluate(() => document.getElementById('main').dataset.full) === '1', 'the maker opens on the full ad');
  ok(await shown('f-claim') && await shown('f-towns') && await shown('f-site') && await shown('f-burst') && await shown('full-colours'), 'its fields are shown: claim, towns, website, sticker, colours');
  ok(!(await page.evaluate(() => [...document.querySelectorAll('#design select[data-key="palette"], #design select[data-key="text_fx"], #flags')].some(e => e.getClientRects().length))), 'the looks it does not use are put away');
  ok(await page.evaluate(() => !!document.querySelector('#design select[data-key="audience"]') && document.querySelector('#design select[data-key="audience"]').getClientRects().length > 0), 'who the ad is for stays');
  await page.fill('#f-number', '(562) 999-4994'); await page.fill('#f-headline', 'SELL YOUR IPHONE'); await page.fill('#f-towns', 'Long Beach • Lakewood • Downey'); await page.fill('#f-site', 'www.YourShop.com'); await page.fill('#f-biz', 'Your Shop');
  /* and its area, as a Long Beach shop types it (or the studio hands it over): since rule 190 an iPhone ad's photograph
     is its own area's, so the words of a shop in Long Beach are checked on Long Beach's grounds */
  if (await shown('f-area')) await page.fill('#f-area', 'Long Beach');
  await page.waitForTimeout(1500);
  // On a busy machine the previous ad's note may still be on its way out.
  await page.waitForFunction(() => /^\d+ of \d+$/.test(document.getElementById('full-checks-sum').textContent.trim()));
  ok((await page.textContent('#full-note')).trim() === '', 'ordinary words fit: the page has nothing to say (' + JSON.stringify((await page.textContent('#full-note')).trim()) + ')');
  // the photo: the full ad at 1440, by the button a customer presses
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), page.click('#download-jpg')]);
  const file = dl.suggestedFilename(), path = await dl.path();
  const dim = await page.evaluate(async (b64) => { const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/jpeg;base64,' + b64; }); return [img.naturalWidth, img.naturalHeight]; }, (await import('node:fs')).readFileSync(path).toString('base64'));
  ok(/-photo-\d+x\d+\.jpg$/.test(file) && Math.min(...dim) >= 1080, `Download JPG saves the full ad (${file}, ${dim.join('x')})`);
  // the pre-flight on the page: its panel reports, and an ad with something to fix is stopped until the customer says go on
  await page.waitForFunction(() => /\d+ of \d+/.test(document.getElementById('full-checks-sum').textContent), null, { timeout: 15000 }).catch(() => {});
  const sum = await page.textContent('#full-checks-sum');
  ok(/^(\d+) of \1$/.test(sum.trim()), `Checked before it goes out: every check passes on ordinary words (${sum.trim()})`);
  await page.fill('#f-points', 'WE WILL TEST AND WEIGH EVERYTHING IN FRONT OF YOU, PAID THE SAME DAY IN CASH, NO FEES OF ANY KIND AT ALL'); await page.waitForTimeout(1800);
  await page.click('#download-jpg');
  const stopped = await page.waitForFunction(() => /Check this ad before it goes out/.test(document.body.textContent), null, { timeout: 20000 }).then(() => true).catch(() => false);
  ok(stopped, 'selling points too long to fit: the download stops and says what to fix');
  if (stopped) { await page.getByRole('button', { name: 'Go back and fix it' }).click(); await page.waitForTimeout(400); }
  await page.fill('#f-points', 'FREE QUOTE, CASH SAME DAY, NO FEES'); await page.waitForTimeout(1500);
  // a long headline: the page says what it cost
  await page.fill('#f-headline', 'TURN YOUR OLD CRACKED IPHONE INTO CASH TODAY RIGHT NOW'); await page.waitForTimeout(1500);
  const said = (await page.textContent('#full-note')).trim();
  ok(said === '' || /^[A-Z]/.test(said), 'a very long headline is drawn, and anything it cost is said plainly (' + JSON.stringify(said.slice(0, 90)) + ')');
  await page.fill('#f-headline', 'SELL YOUR IPHONE'); await page.waitForTimeout(900);
  // a colour picked by hand holds; Any look and back
  await page.click('#full-colours [data-colour="green_gold"]'); await page.waitForTimeout(900);
  ok(await page.evaluate(() => document.querySelector('#full-colours [data-colour="green_gold"]').getAttribute('aria-checked')) === 'true', 'a colour picked by hand is marked');
  await page.click('#mode [data-full="0"]'); await page.waitForTimeout(1500);
  ok(await page.evaluate(() => document.getElementById('main').dataset.full) === '0' && !(await shown('f-claim')) && await page.evaluate(() => document.querySelector('#design select[data-key="text_fx"]').closest('details').getClientRects().length > 0), 'Any look puts the full ad\'s fields away and brings the looks back');
  await page.click('#mode [data-full="1"]'); await page.waitForTimeout(1200);
  ok(await page.inputValue('#f-towns') !== '' && await page.inputValue('#f-site') === 'www.YourShop.com', 'back on the full ad, its words are as they were left');
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 60000 });
  ok(await page.inputValue('#f-site') === 'www.YourShop.com' && await page.evaluate(() => document.getElementById('main').dataset.full) === '1', 'a reload keeps the mode and the words');
  // another product: its words and pictures come with it, and what only a phone ad uses is put away
  await page.selectOption('#f-subject', 'gold'); await page.waitForTimeout(2200);
  ok(await page.inputValue('#f-headline') === 'WE BUY GOLD' && /GOLD/.test(await page.inputValue('#f-tag')) && !(await shown('quick')) && await page.inputValue('#f-number') === '(562) 999-4994', 'What you buy: Gold brings its headline and its line, keeps the number, and puts Quick ad and the phone picker away');
  const [dl2] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), page.click('#download-jpg')]);
  ok(/^we-buy-gold-.*-photo-\d+x\d+\.jpg$/.test(dl2.suggestedFilename()), `its photo downloads under its own name (${dl2.suggestedFilename()})`);
  await page.selectOption('#f-subject', 'iphone'); await page.waitForTimeout(1500);
  ok(await page.inputValue('#f-headline') === 'WE BUY IPHONES' && await shown('quick'), 'back to iPhones: the phone words and Quick ad return');
  await page.setViewportSize({ width: 390, height: 800 }); await page.waitForTimeout(900);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  ok(wide <= 391, `nothing scrolls sideways at 390 (${wide})`);
  ok(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
  await ctx.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} failed`); process.exit(1); }
console.log('all clear');
