#!/usr/bin/env node
/* MEASURE THE SCREENS ON THE STOREFRONT DEVICE PICTURES (2026-12-05).

   The owner: "be able to switch and import apple backgrounds between devices"; asked, "Apple's own, on
   screens": each storefront picture of an iPad or a Mac (qs-ipad-*, qs-macbook-*, qs-imac-*) shows Apple's
   stock wallpaper on its display, straight on. This finds that display in each picture, so its wallpaper
   can be lifted off (scripts/lift_wallpapers.mjs) and any wallpaper lit onto it (mac-wallpapers.js).

   Straight-on renders, so a display is an axis-aligned rounded rectangle. It is found by scanning in from
   the picture's silhouette along many rows and columns: the body (frame, aluminium), then the bezel, then
   the display. A side whose scans disagree (a dark wallpaper meets a dark bezel, a body hides behind the
   back of the device) is taken from the display's own aspect (DISPLAY below, from Apple's pixel counts).
   MacBooks and iPads have a black bezel; an iMac a near-white one. A MacBook's notch is measured at the
   display's top edge.

   iPhones are left out: every storefront iPhone picture is a back and a front, the back standing in front
   of the front's display. Their fronts are drawn by the engine (motion/engine.js drawFront), which takes
   any wallpaper whole.

   usage: node scripts/measure_screens.mjs [--sheet <out.png>]   writes assets/screens.json */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const ROOT = new URL('../', import.meta.url).pathname;
const req = createRequire(ROOT + 'package.json'); const pp = req('puppeteer-core'); const puppeteer = pp.default || pp;
const sheetAt = process.argv.includes('--sheet') ? process.argv[process.argv.indexOf('--sheet') + 1] : null;

/* display width / height, from the resolution Apple gives (the notch's strip included on a MacBook) */
const DISPLAY = [
  [/^qs-(device-)?imac/, 4480 / 2520, 'white'],
  [/^qs-family-imac/, 4480 / 2520, 'white'],
  [/^qs-macbook-neo-13/, 2408 / 1506, 'black'],
  [/^qs-macbook-air-15/, 2880 / 1864, 'black'],
  [/^qs-(macbook-air-13|device-macbook-air)/, 2560 / 1664, 'black'],
  [/^qs-macbook-pro-16/, 3456 / 2234, 'black'],
  [/^qs-(macbook-pro-14|device-macbook-pro|family-macbook-pro)/, 3024 / 1964, 'black'],
  [/^qs-(ipad-pro-13|family-ipad-pro-13|ipad-pro-12-9)/, 2064 / 2752, 'black'],
  [/^qs-ipad-pro-11/, 1668 / 2420, 'black'],
  [/^qs-(ipad-air-13)/, 2048 / 2732, 'black'],
  [/^qs-(ipad-air-11|family-ipad-air-11|ipad-air-[45])/, 1640 / 2360, 'black'],
  [/^qs-(ipad-mini-[67]|family-ipad-mini)/, 1488 / 2266, 'black'],
  [/^qs-(ipad-1[01]|family-ipad-11)/, 1640 / 2360, 'black'],
];
const kindOf = n => DISPLAY.find(([re]) => re.test(n));
const names = readdirSync(ROOT + 'assets/cutouts').filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5))
  .filter(n => !/-back--|sheet|set-|cat-/.test(n) && kindOf(n));
const items = names.map(n => { const [, aspect, bezel] = kindOf(n);
  return { n, aspect, bezel, mac: /mac|imac/.test(n), data: 'data:image/webp;base64,' + readFileSync(`${ROOT}assets/cutouts/${n}.webp`).toString('base64') }; });

const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
const res = await p.evaluate(async ({ items, sheet }) => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
  const spread = a => { const s = a.slice().sort((x, y) => x - y); return s.length > 4 ? s[Math.floor(s.length * .8)] - s[Math.floor(s.length * .2)] : 99; };
  const out = {}, tiles = [];
  for (const it of items){
    const im = await load(it.data), W = im.width, H = im.height;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, W, H).data;
    const px = (x, y) => (y * W + x) * 4;
    const opaque = (x, y) => d[px(x, y) + 3] > 160;
    const isBezel = it.bezel === 'black'
      ? (x, y) => { const i = px(x, y); return d[i + 3] > 200 && Math.max(d[i], d[i + 1], d[i + 2]) < 42; }
      : (x, y) => { const i = px(x, y); return d[i + 3] > 200 && Math.min(d[i], d[i + 1], d[i + 2]) > 222 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 14; };
    const M = Math.max(W, H), maxBody = Math.round(M * .08), maxBezel = Math.round(M * (it.bezel === 'white' ? .09 : .07));
    /* silhouette, then body (not bezel; an iMac's white bezel IS its body edge, so none), then bezel, then display */
    function scan(x, y, dx, dy){
      const inside = () => x >= 0 && y >= 0 && x < W && y < H;
      while (inside() && !opaque(x, y)){ x += dx; y += dy; }
      if (!inside()) return null;
      let n = 0; while (n < maxBody && inside() && !isBezel(x, y)){ x += dx; y += dy; n++; }
      if (n >= maxBody || !inside()) return null;
      let m = 0; while (m < maxBezel && inside() && isBezel(x, y)){ x += dx; y += dy; m++; }
      if (m >= maxBezel || m < 1 || !inside()) return null;
      return dx ? x : y;
    }
    const rows = [], cols = [];
    for (let y = Math.round(H * .25); y < H * .75; y += 1) rows.push(y);
    for (let x = Math.round(W * .25); x < W * .75; x += 1) cols.push(x);
    const R = rows.map(y => scan(W - 1, y, -1, 0)).filter(v => v != null).map(v => v + 1);
    const L = rows.map(y => scan(0, y, 1, 0)).filter(v => v != null);
    const T = cols.map(x => scan(x, 0, 0, 1)).filter(v => v != null);
    const B = cols.map(x => scan(x, H - 1, 0, -1)).filter(v => v != null).map(v => v + 1);
    const ok = a => a.length > 12 && spread(a) <= Math.max(2, M * .004);
    let x0 = ok(L) ? med(L) : null, x1 = ok(R) ? med(R) : null, y0 = ok(T) ? med(T) : null, y1 = ok(B) ? med(B) : null;
    const how = { x0: x0 != null, x1: x1 != null, y0: y0 != null, y1: y1 != null };
    /* the silhouette's own edges along the same rows and columns */
    const silR = med(rows.map(y => { let x = W - 1; while (x > 0 && !opaque(x, y)) x--; return x + 1; }));
    const silL = med(rows.map(y => { let x = 0; while (x < W - 1 && !opaque(x, y)) x++; return x; }));
    const silT = med(cols.map(x => { let y = 0; while (y < H - 1 && !opaque(x, y)) y++; return y; }));
    const silB = med(cols.map(x => { let y = H - 1; while (y > 0 && !opaque(x, y)) y--; return y + 1; }));
    /* an iPad's and a MacBook's bezel is the same all round: a side the scans could not read (a dark
       wallpaper running into the black bezel) is set in from the silhouette by a side that could */
    const insets = [y0 != null && y0 - silT, x1 != null && silR - x1, it.mac && x0 != null && x0 - silL].filter(v => v !== false && v != null && v > 0);
    const inset = insets.length ? med(insets) : null;
    if (inset != null && it.bezel === 'black'){
      if (x1 == null) x1 = silR - inset;
      if (y0 == null) y0 = silT + inset;
      if (it.mac && x0 == null) x0 = silL + inset;
      if (!it.mac && y1 == null) y1 = silB - inset;
    }
    /* a Mac's lower edge meets the chin and the hinge (an iMac's chin is coloured, a MacBook's base can be
       black): it always comes from the display's aspect. An iPad's left side has the back of the device
       behind it: from the aspect too, unless the scan found it where the aspect puts it. */
    if (it.mac && x0 != null && x1 != null && y0 != null) y1 = Math.round(y0 + (x1 - x0) / it.aspect);
    if (!it.mac && x1 != null && y0 != null && y1 != null){ const fromAspect = Math.round(x1 - (y1 - y0) * it.aspect);
      if (x0 == null || Math.abs(x0 - fromAspect) > (x1 - fromAspect) * .02) x0 = fromAspect; }
    const done = [x0, y0, x1, y1].every(v => v != null);
    const aspectSeen = done ? (x1 - x0) / (y1 - y0) : null, off = done ? Math.abs(aspectSeen / it.aspect - 1) : 1;
    const rec = { W, H, quad: done ? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] : null, aspect: aspectSeen && +aspectSeen.toFixed(4), off: +off.toFixed(4), measured: how };
    if (done){
      // the display's corner: how far along the top edge the bezel still reaches into the rectangle
      let r = 0; for (let k = 0; k < (x1 - x0) * .2; k++){ if (isBezel(x0 + k, y0 + 1)) r = k + 1; else break; }
      rec.round = r > 1 ? Math.round(r * 1.6) : 0;
      /* a wallpaper dark at its corners runs into the bezel there too (the iPad Pro, the MacBook Pro M5): past
         what a display's corner can be, the corner is the family's own (an iPad's about 3% of its width, a
         MacBook's top corners about 1.2%) */
      const cap = it.mac ? .04 : .07, typical = it.mac ? .012 : .03;
      if (it.bezel === 'black' && rec.round > (x1 - x0) * cap) rec.round = Math.round((x1 - x0) * typical);
      // a MacBook's notch: a run of bezel at the top edge's middle
      if (it.mac && it.bezel === 'black'){
        const cx = Math.round((x0 + x1) / 2); let a = cx, z = cx;
        if (isBezel(cx, y0 + 1)){ while (a > x0 && isBezel(a - 1, y0 + 1)) a--; while (z < x1 && isBezel(z + 1, y0 + 1)) z++;
          let h = 0; while (h < (y1 - y0) * .12 && isBezel(cx, y0 + h)) h++;
          if (z - a > 6 && z - a < (x1 - x0) * .13 && h < (x1 - x0) * .03) rec.notch = { cx: Math.round((a + z) / 2), w: z - a + 1, h, r: Math.max(2, Math.round(h * .35)) }; }
      }
    }
    rec.ok = done && off < .025;
    out[it.n] = rec;
    if (sheet){
      const T2 = 150, k = (T2 - 6) / Math.max(W, H), t = document.createElement('canvas'); t.width = T2; t.height = T2 + 14;
      const tg = t.getContext('2d'); tg.fillStyle = rec.ok ? '#eee' : '#fbb'; tg.fillRect(0, 0, t.width, t.height);
      const ox = (T2 - W * k) / 2, oy = 3 + (T2 - 6 - H * k) / 2; tg.drawImage(im, ox, oy, W * k, H * k);
      if (done){ tg.strokeStyle = '#f0c'; tg.lineWidth = 1.5; tg.fillStyle = 'rgba(255,0,200,.3)';
        tg.fillRect(ox + x0 * k, oy + y0 * k, (x1 - x0) * k, (y1 - y0) * k); tg.strokeRect(ox + x0 * k, oy + y0 * k, (x1 - x0) * k, (y1 - y0) * k); }
      tg.fillStyle = '#000'; tg.font = '10px sans-serif'; tg.fillText(it.n.replace(/^qs-/, '').slice(0, 26), 2, T2 + 11); tiles.push(t);
    }
  }
  let png = null;
  if (sheet){ const cols = 10, s = document.createElement('canvas'); s.width = cols * 150; s.height = Math.ceil(tiles.length / cols) * 164;
    const sg = s.getContext('2d'); tiles.forEach((t, i) => sg.drawImage(t, (i % cols) * 150, Math.floor(i / cols) * 164)); png = s.toDataURL('image/png'); }
  return { out, png };
}, { items, sheet: !!sheetAt });
await b.close();
if (sheetAt) writeFileSync(sheetAt, Buffer.from(res.png.split(',')[1], 'base64'));
const all = Object.keys(res.out).sort(), good = all.filter(n => res.out[n].ok);
/* a notch the scan could not see (a black wallpaper runs into it: the MacBook Pro M5) is the one the same
   model shows on its other renders, scaled to this display's width. The MacBook Neo has none. */
const modelOf = n => n.replace(/^qs-(device-|family-)?/, '').replace(/--.*$/, '').replace(/-m5$/, '');
for (const n of good){ const r = res.out[n]; if (r.notch || !/macbook-(air|pro)/.test(n)) continue;
  const sib = good.map(m => res.out[m]).filter((o, i, a) => o.notch && modelOf(good[good.indexOf(n)]) === modelOf(good.find(g => res.out[g] === o)));
  if (!sib.length) continue;
  const sw = q => q[1][0] - q[0][0], o = sib[0], k = sw(r.quad) / sw(o.quad), cx = Math.round((r.quad[0][0] + r.quad[1][0]) / 2);
  r.notch = { cx, w: Math.round(o.notch.w * k), h: Math.round(o.notch.h * k), r: Math.max(2, Math.round(o.notch.r * k)), from: 'its model' }; }
const doc = { _doc: 'The display in each straight-on storefront picture of an iPad or a Mac, in the picture\'s own pixels: quad (top left, top right, bottom right, bottom left), round (the display\'s corner radius), notch (a MacBook\'s). Written by scripts/measure_screens.mjs; checked by eye on its --sheet. Only pictures whose display came out at its own aspect (within 2.5%) are listed.', screens: {} };
for (const n of good){ const r = res.out[n]; doc.screens[n] = Object.assign({ quad: r.quad, round: r.round }, r.notch ? { notch: r.notch } : {}); }
writeFileSync(ROOT + 'assets/screens.json', JSON.stringify(doc, null, 1));
console.log(`${good.length} of ${all.length} measured`);
for (const n of all.filter(n => !res.out[n].ok)) console.log('  not measured:', n, JSON.stringify({ aspect: res.out[n].aspect, off: res.out[n].off, m: res.out[n].measured }));
