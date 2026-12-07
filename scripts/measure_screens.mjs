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
  [/^qs-iphone-[a-z0-9-]+-front$/, 1179 / 2556, 'black'],                  // a front of its own (scripts/split_pairs.mjs): every iPhone display is within 0.3% of this shape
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
  return { n, aspect, bezel, mac: /mac|imac/.test(n), phone: /iphone/.test(n), single: /-front$/.test(n), data: 'data:image/webp;base64,' + readFileSync(`${ROOT}assets/cutouts/${n}.webp`).toString('base64') }; });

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
    // a phone's top is read either side of its notch or island, never through it
    if (it.phone){ for (let x = Math.round(W * .13); x < W * .29; x++) cols.push(x); for (let x = Math.round(W * .71); x < W * .87; x++) cols.push(x); }
    else for (let x = Math.round(W * .25); x < W * .75; x += 1) cols.push(x);
    const R = rows.map(y => scan(W - 1, y, -1, 0)).filter(v => v != null).map(v => v + 1);
    const L = rows.map(y => scan(0, y, 1, 0)).filter(v => v != null);
    const T = cols.map(x => scan(x, 0, 0, 1)).filter(v => v != null);
    const B = cols.map(x => scan(x, H - 1, 0, -1)).filter(v => v != null).map(v => v + 1);
    // an edge is where most scans put it: within a pixel and a half of the middle one, six in ten of them (a
    // wallpaper dark down part of a side, the iPhone 14's, sends the rest elsewhere)
    // (a phone only: on an iPad or a Mac every scan must agree, or a wallpaper's own straight bands pass for the
    // display's edge: the MacBook Pro M5's black one stood 11 px short each side when six in ten were enough)
    const ok = a => { if (a.length <= 12) return false; if (spread(a) <= Math.max(2, M * .004)) return true; if (!it.phone) return false; const m = med(a); return a.filter(v => Math.abs(v - m) <= 1.5).length >= a.length * .6; };
    let x0 = ok(L) ? med(L) : null, x1 = ok(R) ? med(R) : null, y0 = ok(T) ? med(T) : null, y1 = ok(B) ? med(B) : null;
    const how = { x0: x0 != null, x1: x1 != null, y0: y0 != null, y1: y1 != null };
    /* the silhouette's own edges along the same rows and columns */
    // (a phone's side buttons stand proud of its body: its side is the edge most rows share on the inner side)
    const pct = (a, f) => { const s2 = a.slice().sort((p, q) => p - q); return s2[Math.floor((s2.length - 1) * f)]; };
    const silR = (it.phone ? a => pct(a, .2) : med)(rows.map(y => { let x = W - 1; while (x > 0 && !opaque(x, y)) x--; return x + 1; }));
    const silL = (it.phone ? a => pct(a, .8) : med)(rows.map(y => { let x = 0; while (x < W - 1 && !opaque(x, y)) x++; return x; }));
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
    /* TO A FRACTION OF A PIXEL (2026-12-06; the owner, of a lit MacBook and iPad: "fix the corners", "make sure
       qualities look perfect"). The scan above lands on whole pixels, and a render's edge pixel is a blend of
       bezel and wallpaper. Each edge is placed by how much wallpaper its blended pixels hold (rows where the
       wallpaper is bright against the bezel; the middle one of them); an iMac's display has a dark hairline
       inside its white bezel, and its picture starts just inside that line. Then the corner: the radius
       whose rounded rectangle agrees best with the picture's own corner pixels, each corner on its own, a
       MacBook's top and bottom apart (its bottom corners are square). Where the wallpaper is dark at an edge
       or a corner there is nothing to read: the whole-pixel edge stays, and the corner comes from the same
       model's other renders, then its family's, then the hardware's own proportion (below, in Node). */
    let X0 = x0, Y0 = y0, X1 = x1, Y1 = y1, roundTop = null, roundBottom = null;
    if (done){
      const lum = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return null; const i = px(x, y); return d[i + 3] < 128 ? null : .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; };
      const sideAt = (side, a, k) => side === 'l' ? lum(x0 + k, a) : side === 'r' ? lum(x1 - 1 - k, a) : side === 't' ? lum(a, y0 + k) : lum(a, y1 - 1 - k);
      const span = side => side === 'l' || side === 'r' ? [y0 + (y1 - y0) * .2, y0 + (y1 - y0) * .8] : [x0 + (x1 - x0) * .2, x0 + (x1 - x0) * .8];
      /* steps inward (negative: outward) from the whole-pixel edge to where the picture really starts */
      /* the picture's own black (its bezel): the darkest fiftieth of what it shows. Wallpaper is anything
         above it, a dark grey one too (the iPad mini's stood 5 px short when "dark" meant bezel). */
      const lums = []; for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3){ const L = lum(x, y); if (L != null) lums.push(L); }
      lums.sort((p, q) => p - q); const black = Math.min(20, lums[Math.floor(lums.length * .02)] || 0), is = L => L != null && L - black > 14;
      function edgeBlack(side, n){
        const [a0, a1] = span(side), vals = []; let rows = 0;
        for (let a = Math.round(a0); a < a1; a++){ rows++;
          // from the whole-pixel edge: out while there is still wallpaper, or in to the first pixel that holds any
          let kb = null;
          if (is(sideAt(side, a, 0))){ kb = 0; while (kb > -n && is(sideAt(side, a, kb - 1))) kb--; if (kb === -n && is(sideAt(side, a, kb - 1))) continue; }
          else { for (let k = 1; k <= n; k++) if (is(sideAt(side, a, k))){ kb = k; break; } if (kb == null) continue; }
          // how much of that pixel is wallpaper: against the pixel next inside it, not one far inside (a
          // wallpaper that darkens toward its edge read 2 px short)
          const Lb = sideAt(side, a, kb), next = sideAt(side, a, kb + 1); if (!is(next)) continue;
          vals.push(kb + 1 - Math.max(.05, Math.min(1, (Lb - black) / (Math.max(next, Lb) - black))));
        }
        // a display's edge is one straight line: most rows must put it in the same place (a wallpaper black at
        // its edge, the MacBook Pro M5's, puts it wherever its own shapes begin, a different place each row)
        if (vals.length < Math.max(8, rows * .3)) return null;
        const e = med(vals); return vals.filter(v => Math.abs(v - e) <= .75).length >= vals.length * .6 ? e : null;
      }
      function edgeHairline(side){
        const [a0, a1] = span(side), vals = [];
        for (let a = Math.round(a0); a < a1; a++){
          const inner = sideAt(side, a, 5), bez = sideAt(side, a, -4); if (inner == null || bez == null) continue;
          let km = null, lm = 1e9; for (let k = -3; k <= 3; k++){ const L = sideAt(side, a, k); if (L != null && L < lm){ lm = L; km = k; } }
          if (km != null && lm < bez - 50 && lm < inner - 25) vals.push(km + 1);
        }
        return vals.length >= 8 ? med(vals) : null;
      }
      const eL = it.bezel === 'white' ? edgeHairline('l') : edgeBlack('l', 8), eR = it.bezel === 'white' ? edgeHairline('r') : edgeBlack('r', 8);
      const eT = it.bezel === 'white' ? edgeHairline('t') : edgeBlack('t', 8), eB = it.bezel === 'white' ? edgeHairline('b') : edgeBlack('b', 8);
      if (eL != null) X0 = x0 + eL; if (eR != null) X1 = x1 - eR; if (eT != null) Y0 = y0 + eT; if (eB != null) Y1 = y1 - eB;
      // what could not be read follows what could, by the display's own shape: an iPad's left side (the back of
      // the device stands behind it), a Mac's lower edge (its chin and hinge)
      if (eL == null && !it.mac && it.bezel === 'black') X0 = X1 - (Y1 - Y0) * it.aspect;
      if (eB == null && it.mac && it.bezel === 'black') Y1 = Y0 + (X1 - X0) / it.aspect;
      // an iPad's bezel is the same all round: a right edge further in from the outline than the top edge is (the
      // iPad mini in space gray, its wallpaper dark grey down that side, stood 10 px short) is set by the top's
      /* a front of its own is one device, its outline its own on every side: the display stands the same
         distance in from all four (the middle of the four read); a side out by more than a pixel and a half
         or 15% is set by it (a dark wallpaper's edge, a side read across a button) */
      if (it.single && it.bezel === 'black'){ const ins = [X0 - silL, Y0 - silT, silR - X1, silB - Y1], srt = ins.slice().sort((p, q) => p - q), m = (srt[1] + srt[2]) / 2, tol = Math.max(1.5, m * .15);
        if (Math.abs(ins[0] - m) > tol) X0 = silL + m; if (Math.abs(ins[1] - m) > tol) Y0 = silT + m; if (Math.abs(ins[2] - m) > tol) X1 = silR - m; if (Math.abs(ins[3] - m) > tol) Y1 = silB - m;
        /* and where even that leaves the display off its own shape (the iPhone 15 Pro Max: a dark blue wallpaper
           inside a dark blue frame, nothing to read on any side), the display is placed by the outline alone: the
           one distance in from all four sides that gives it its aspect */
        if (Math.abs((X1 - X0) / (Y1 - Y0) / it.aspect - 1) > .008 || srt[3] - srt[0] > 3 * tol){ const Wb = silR - silL, Hb = silB - silT, d2 = (Wb - it.aspect * Hb) / (2 * (1 - it.aspect));
          if (d2 > Hb * .01 && d2 < Hb * .06){ X0 = silL + d2; X1 = silR - d2; Y0 = silT + d2; Y1 = silB - d2; how.shape = +d2.toFixed(2); } } }
      if (!it.single && !it.mac && it.bezel === 'black' && eT != null){ const inT = Y0 - silT, inR = silR - X1, inB = silB - Y1, tol = Math.max(2.5, inT * .15);
        // (and a bottom edge likewise: the blue iPad mini's front of its own stood 12 px short)
        if (Math.abs(inB - inT) > tol) Y1 = silB - inT;
        if (inR - inT > tol) X1 = silR - inT;
        if (Math.abs(inB - inT) > tol || inR - inT > tol) X0 = X1 - (Y1 - Y0) * it.aspect; }
      // and a side read where the display's shape says it cannot be (past 1.2% off its aspect) is not believed
      if (it.bezel === 'black' && Math.abs((X1 - X0) / (Y1 - Y0) / it.aspect - 1) > .012){ if (it.mac) Y1 = Y0 + (X1 - X0) / it.aspect; else X0 = X1 - (Y1 - Y0) * it.aspect; }
      how.sub = [eL, eT, eR, eB].map(v => v == null ? null : +v.toFixed(2));
      /* the corner at (cx, cy), the display lying toward (sx, sy): its radius, or null where the wallpaper is dark there */
      function fitCorner(cx, cy, sx, sy){
        const RM = Math.ceil((X1 - X0) * (it.phone ? .22 : .09)) + 3, Lin = lum(cx + sx * (RM + 1), cy + sy * (RM + 1)); if (Lin == null || Lin < 30) return null;
        // a pixel is display or it is bezel black: any wallpaper in it, however dark its rim, counts (weighing it
        // by its brightness read a dark-rimmed wallpaper's corner half again too round)
        const obs = []; let far = 0, farN = 0;
        for (let j = 0; j < RM; j++) for (let i = 0; i < RM; i++){
          const xx = sx > 0 ? Math.floor(cx) + i : Math.ceil(cx) - 1 - i, yy = sy > 0 ? Math.floor(cy) + j : Math.ceil(cy) - 1 - j, L = lum(xx, yy);
          const u = sx > 0 ? xx + .5 - cx : cx - (xx + .5), v = sy > 0 ? yy + .5 - cy : cy - (yy + .5), o = L != null && L > 16 ? 1 : 0;
          obs.push([u, v, o]); if (i >= RM - 2 || j >= RM - 2){ far += o; farN++; }
        }
        if (far / farN < .85) return null;                                  // dark wallpaper along the box's far sides: unreadable
        let best = null, bestE = 1e9;
        for (let R = 0; R <= RM - 3; R += .5){ let E = 0;
          for (const [u, v, o] of obs){ const cu = Math.max(0, Math.min(1, u + .5)), cv = Math.max(0, Math.min(1, v + .5));
            const c = u < R && v < R ? Math.min(cu, cv, Math.max(0, Math.min(1, R - Math.hypot(R - u, R - v) + .5))) : cu * cv; E += Math.abs(c - o); }
          if (E < bestE - 1e-6){ bestE = E; best = R; } }
        return best;
      }
      if (it.bezel === 'black'){
        const top = [fitCorner(X0, Y0, 1, 1), fitCorner(X1, Y0, -1, 1)].filter(v => v != null), bot = [fitCorner(X0, Y1, 1, -1), fitCorner(X1, Y1, -1, -1)].filter(v => v != null);
        if (it.mac){ roundTop = top.length ? med(top) : null; roundBottom = bot.length ? med(bot) : null; }
        else { const all = top.concat(bot); roundTop = roundBottom = all.length ? med(all) : null; }
      } else roundTop = roundBottom = 0;
    }
    const aspectSeen = done ? (X1 - X0) / (Y1 - Y0) : null, off = done ? Math.abs(aspectSeen / it.aspect - 1) : 1;
    const f2 = v => +v.toFixed(2);
    const rec = { W, H, quad: done ? [[f2(X0), f2(Y0)], [f2(X1), f2(Y0)], [f2(X1), f2(Y1)], [f2(X0), f2(Y1)]] : null, aspect: aspectSeen && +aspectSeen.toFixed(4), off: +off.toFixed(4), measured: how,
      roundTop, roundBottom, bezel: it.bezel, mac: it.mac, phone: it.phone };
    if (done){
      // a MacBook's notch: a run of bezel at the top edge's middle
      if (it.mac && it.bezel === 'black'){
        const cx = Math.round((x0 + x1) / 2); let a = cx, z = cx;
        if (isBezel(cx, y0 + 1)){ while (a > x0 && isBezel(a - 1, y0 + 1)) a--; while (z < x1 && isBezel(z + 1, y0 + 1)) z++;
          let h = 0; while (h < (y1 - y0) * .12 && isBezel(cx, y0 + h)) h++;
          if (z - a > 6 && z - a < (x1 - x0) * .13 && h < (x1 - x0) * .03) rec.notch = { cx: Math.round((a + z) / 2), w: z - a + 1, h, r: Math.max(2, Math.round(h * .35)) }; }
      }
    }
    /* an iPhone's notch or Dynamic Island, read off the picture: the black at the middle of the display's top.
       A notch hangs from the top edge; an island floats just under it (about 30% of the display's width,
       against a notch's 40%). Kept so a wallpaper lit onto the display has it drawn back over. */
    if (done && it.phone){ const w = X1 - X0, cx = Math.round((X0 + X1) / 2), yp = Math.round(Y0 + w * .05);
      const blk = (x, y) => { const i = px(x, y); return d[i + 3] > 200 && Math.max(d[i], d[i + 1], d[i + 2]) < 30; };
      if (blk(cx, yp)){ let a = cx, z = cx, t = yp, bt = yp; while (a > X0 && blk(a - 1, yp)) a--; while (z < X1 && blk(z + 1, yp)) z++; while (t > 0 && blk(cx, t - 1)) t--; while (bt < H - 1 && blk(cx, bt + 1)) bt++;
        const ww = z - a + 1, hh = bt - t + 1;
        if (ww > w * .2 && ww < w * .5){ if (t <= Y0 + 1) rec.notch = { cx: (a + z + 1) / 2, w: ww, h: +(bt + 1 - Y0).toFixed(1), r: Math.round((bt + 1 - Y0) * .45) };
          else if (hh < w * .12) rec.island = { cx: (a + z + 1) / 2, cy: (t + bt + 1) / 2, w: ww, h: hh }; } } }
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
/* a corner the picture could not show (a wallpaper dark there), or one fitted past what a display's corner can be:
   the same model's, then its family's, then the hardware's own proportion of the display's width (an iPad Pro's
   and an iPad mini's corner is about 2.9% of it, an iPad Air's 2.2%, the A16 iPad's 2.8%; a MacBook's top
   corners about 1.2%, its bottom corners square; an iMac's display is square) */
const famOf = n => (n.match(/iphone|ipad-pro|ipad-air|ipad-mini|ipad|macbook-pro|macbook-air|macbook-neo|imac/) || ['x'])[0];
const HARD = { iphone: .135, 'ipad-pro': .029, 'ipad-air': .022, 'ipad-mini': .029, ipad: .028, 'macbook-pro': .012, 'macbook-air': .012, 'macbook-neo': .012, imac: 0 };
const sw = q => q[1][0] - q[0][0], medOf = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
for (const n of good){ const r = res.out[n]; r.fitted = {}; for (const key of ['roundTop', 'roundBottom']){ if (r[key] != null && r[key] > sw(r.quad) * (r.phone ? .2 : .08)) r[key] = null; r.fitted[key] = r[key] != null; } }
/* one display, one corner: every picture of a model (its colours, its chips: the glass is the same) takes the
   middle of what its pictures read, so one colour's wallpaper cannot make its corner rounder than another's */
const sizeOf = n => modelOf(n).replace(/-m\d$/, '').replace(/-a1\d(-pro)?$/, '').replace(/ipad-mini-\d/, 'ipad-mini').replace(/^ipad-1[01]$/, 'ipad-10').replace(/-\d(rd|th)-gen$/, '');
const ratio = (pick, key) => medOf(good.filter(pick).map(m => res.out[m]).filter(o => o.fitted[key]).map(o => o[key] / sw(o.quad)));
for (const n of good){ const r = res.out[n]; r.corner = {};
  for (const key of ['roundTop', 'roundBottom']){
    const k = ratio(m => sizeOf(m) === sizeOf(n), key) ?? ratio(m => famOf(m) === famOf(n), key) ?? (key === 'roundBottom' && r.mac ? 0 : HARD[famOf(n)] ?? 0);
    const px = k * sw(r.quad); r.corner[key] = px < 1 ? 0 : +px.toFixed(1); } }
for (const n of good){ const r = res.out[n]; r.roundTop = r.corner.roundTop; r.roundBottom = r.corner.roundBottom; }
const doc = { _doc: 'The display in each straight-on storefront picture of an iPad or a Mac, in the picture\'s own pixels, to a fraction of a pixel: quad (top left, top right, bottom right, bottom left), round (the radius of its top corners), roundBottom (of its bottom corners: an iPad\'s are all alike, a Mac\'s bottom corners square), white (an iMac: a white bezel, the picture starting inside the display\'s dark hairline), notch (a MacBook\'s, or an iPhone\'s), island (an iPhone\'s Dynamic Island). The fronts of their own (-front, scripts/split_pairs.mjs) are measured as pictures of their own. Written by scripts/measure_screens.mjs; checked by eye on its --sheet and on corners enlarged. Only pictures whose display came out at its own aspect (within 2.5%) are listed.', screens: {} };
for (const n of good){ const r = res.out[n]; doc.screens[n] = Object.assign({ quad: r.quad, round: r.roundTop, roundBottom: r.roundBottom }, r.bezel === 'white' ? { white: true } : {}, r.notch ? { notch: r.notch } : {}, r.island ? { island: r.island } : {}); }
writeFileSync(ROOT + 'assets/screens.json', JSON.stringify(doc, null, 1));
console.log(`${good.length} of ${all.length} measured; corners read from the picture on ${good.filter(n => res.out[n].fitted.roundTop).length}, edges to a fraction of a pixel on ${good.filter(n => (res.out[n].measured.sub || []).some(v => v != null)).length}`);
for (const n of all.filter(n => !res.out[n].ok)) console.log('  not measured:', n, JSON.stringify({ aspect: res.out[n].aspect, off: res.out[n].off, m: res.out[n].measured }));
