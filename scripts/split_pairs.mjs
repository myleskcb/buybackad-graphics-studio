#!/usr/bin/env node
/* A BACK AND A FRONT OF THEIR OWN, OUT OF THE STOREFRONT'S PAIRS (2026-12-07).

   The owner, of the storefront iPhone pictures (one per model, a back standing in front of a front): "do we
   have each model separate front and back yet?", "we need that as well", "this angle is good but for any 2
   angle photos we need the separates as well". The pairs stay; these stand beside them.

   What a pair shows whole can be cut out whole, at its own pixels, nothing invented:
   - an iPhone's BACK: it stands in front. Its left, top and bottom are the picture's own outline; its right
     edge is the one straight line every row agrees on (the strongest edge near where the phone's shape
     puts it); its right corners take the radius its left corners show.
   - an iPad's FRONT: it stands in front, the back peeking out at its left. Its right, top and bottom are the
     outline; its left edge is as far outside its display as its right edge is (assets/screens.json, the
     bezel the same all round); its left corners take the radius its right corners show. Its display, moved
     with the crop, is written to assets/screens.json too, so a front of its own takes any wallpaper.
   An iPhone's FRONT is partly behind its back, and an iPad's back almost wholly behind its front: those are
   not here (a front has to be rebuilt, its hidden side mirrored from the side that shows).

   usage: node scripts/split_pairs.mjs [--sheet <out.png>] [--write]
   Without --write nothing is saved; the sheet shows each cut on a checkerboard beside its pair. */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const ROOT = new URL('../', import.meta.url).pathname;
const req = createRequire(ROOT + 'package.json'); const pp = req('puppeteer-core'); const puppeteer = pp.default || pp;
const arg = k => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null;
const sheetAt = arg('--sheet'), WRITE = process.argv.includes('--write');
const CUT = ROOT + 'assets/cutouts/';
const all = readdirSync(CUT).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5));
const SCREENS = JSON.parse(readFileSync(ROOT + 'assets/screens.json', 'utf8'));
/* pairs turned in space (the XS, XS Max and XR, the 17 and the Air) have no straight inner edge: they stay the pairs they are */
const TURNED = /^qs-iphone-(xs|xs-max|xr|17|17-air)$/;
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const phones = all.filter(n => /^qs-iphone-/.test(n) && !/-back(--|$)|-front$|set-|duo/.test(n) && !TURNED.test(n) && (!only || only.test(n)));
const pads = all.filter(n => /^qs-(family-)?ipad-/.test(n) && !/-front$|set-|cat-/.test(n) && SCREENS.screens[n] && (!only || only.test(n)));
const items = [...phones.map(n => ({ n, kind: 'phone' })), ...pads.map(n => ({ n, kind: 'pad', quad: SCREENS.screens[n].quad }))]
  .map(it => ({ ...it, data: 'data:image/webp;base64,' + readFileSync(CUT + it.n + '.webp').toString('base64') }));

const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
const res = await p.evaluate(async ({ items, sheet }) => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
  const out = [], tiles = [];
  for (const it of items){
    const im = await load(it.data), W = im.width, H = im.height;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, W, H).data, A = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : d[(y * W + x) * 4 + 3];
    const lum = (x, y) => { const i = (y * W + x) * 4; return .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; };
    const firstX = y => { for (let x = 0; x < W; x++) if (A(x, y) > 128) return x; return null; };
    const lastX = y => { for (let x = W - 1; x >= 0; x--) if (A(x, y) > 128) return x; return null; };
    const firstY = x => { for (let y = 0; y < H; y++) if (A(x, y) > 128) return y; return null; };
    const lastY = x => { for (let y = H - 1; y >= 0; y--) if (A(x, y) > 128) return y; return null; };
    /* the radius of an outline corner at (cx, cy), the body lying toward (sx, sy): the one whose arc agrees best with the outline */
    function outlineRadius(cx, cy, sx, sy, max){ let best = 0, bestE = 1e9;
      for (let R = 2; R <= max; R += .5){ let E = 0; const n = Math.ceil(max);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){ const u = i + .5, v = j + .5, inside = u >= R || v >= R || Math.hypot(R - u, R - v) <= R;
          const x = sx > 0 ? Math.floor(cx) + i : Math.ceil(cx) - 1 - i, y = sy > 0 ? Math.floor(cy) + j : Math.ceil(cy) - 1 - j; E += Math.abs((inside ? 1 : 0) - A(x, y) / 255); }
        if (E < bestE){ bestE = E; best = R; } }
      return best; }
    let box = null, R = 0, note = '';
    if (it.kind === 'phone'){
      /* which of the two is whole: the back (at the left) stands in front on some pairs (11, 12, the Pros of 13,
         17 and 18), the front (at the right) on the others (13 to 16, 17e). Each is tried: its outer side, top
         and bottom are the picture's outline, its inner edge the one straight line the most rows mark with their
         strongest edge, where a phone's shape puts it. The one more rows agree on is the whole one. */
      const rows = []; for (let y = Math.round(H * .3); y < H * .7; y++) rows.push(y);
      function side(fromLeft){
        // the body's own edge, not a button's: the side buttons stand a pixel or two proud of it over part of its height
        const es = rows.map(fromLeft ? firstX : lastX).filter(v => v != null).sort((p, q) => p - q), outer = fromLeft ? es[Math.floor(es.length * .8)] : es[Math.floor(es.length * .2)] + 1, dir = fromLeft ? 1 : -1;
        const cols = []; for (let k = Math.round(H * .08); k < H * .3; k++) cols.push(outer + dir * k);
        const top = med(cols.map(firstY).filter(v => v != null)), bottom = med(cols.map(lastY).filter(v => v != null)) + 1, Hb = bottom - top;
        const lo = Math.round(Hb * .43), hi = Math.round(Hb * .54), votes = new Map();
        for (let y = Math.round(top + Hb * .2); y < top + Hb * .8; y++){ let bk = -1, bg = 0;
          for (let k = lo; k <= hi; k++){ const x = outer + dir * k; if (x < 3 || x > W - 4 || A(x - 2, y) < 200 || A(x + 2, y) < 200) continue; const gr = Math.abs(lum(x + 1, y) - lum(x - 1, y)); if (gr > bg){ bg = gr; bk = k; } }
          if (bk >= 0 && bg > 12) votes.set(bk, (votes.get(bk) || 0) + 1); }
        let kr = lo, bv = 0; for (let k = lo; k <= hi; k++){ const v = (votes.get(k - 1) || 0) + (votes.get(k) || 0) + (votes.get(k + 1) || 0); if (v > bv){ bv = v; kr = k; } }
        // is anything behind it at all: the outline must run on past the inner edge
        const mid = Math.round(top + Hb / 2), beyond = fromLeft ? lastX(mid) - (outer + kr) : (outer - kr) - firstX(mid);
        return { fromLeft, outer, top, bottom, Hb, inner: outer + dir * kr + (fromLeft ? 1 : 0), share: bv / (Hb * .6), aspect: (kr + (fromLeft ? 1 : 0)) / Hb, beyond };
      }
      const L = side(true), Rt = side(false), S = L.share >= Rt.share ? L : Rt, what = S.fromLeft ? 'back' : 'front';
      /* the strongest edge can be the display's, not the phone's (a bright wallpaper against its black bezel: the
         15, the 15 Plus and the 17e came out with their left bezel cut off). So the inner edge is placed by the
         phone's own shape: a front's left side is as far outside its display as its right side is, the display
         as wide as its height says (every iPhone's is 0.4613 of it); where the wallpaper is too dark to show the
         display, and for a back, the strongest edge inside the range a phone's body can be (0.468 to 0.50 of
         its height). */
      const black = (x, y) => { const i = (y * W + x) * 4; return d[i + 3] > 200 && Math.max(d[i], d[i + 1], d[i + 2]) < 42; };
      const inset = (x, y, dx, dy, n) => { let k = 0; while (k < n && !black(x, y)){ x += dx; y += dy; k++; } if (k >= n) return null; let m = 0; while (m < n && black(x, y)){ x += dx; y += dy; m++; } return m >= n || m < 1 ? null : k + m; };
      const agreed = a => { const m = med(a); return a.length >= 12 && a.filter(v => Math.abs(v - m) <= 1).length >= a.length * .6 ? m : null; };
      let how = 'edge';
      if (!S.fromLeft){
        const lim = Math.round(S.Hb * .07), ys = [], xs = []; for (let y = Math.round(S.top + S.Hb * .3); y < S.top + S.Hb * .7; y++) ys.push(y); for (let k = Math.round(S.Hb * .08); k < S.Hb * .135; k++) xs.push(S.outer - k);   // past the display's round corner, short of the notch (the 13 mini's top was read through its notch)
        const inR = agreed(ys.map(y => inset(S.outer - 1, y, -1, 0, lim)).filter(v => v != null));
        const inT = agreed(xs.map(x => inset(x, S.top, 0, 1, lim)).filter(v => v != null)), inB = agreed(xs.map(x => inset(x, S.bottom - 1, 0, -1, lim)).filter(v => v != null));
        const side0 = inT ?? inB ?? inR;                       // the top's first: a side's is read across the buttons
        if (side0 != null){ const dispH = S.Hb - (inT ?? side0) - (inB ?? side0), left = S.outer - 2 * side0 - dispH * .4613; S.inner = Math.round(left); S.aspect = (S.outer - S.inner) / S.Hb; how = 'shape'; }
      }
      if (how === 'edge' && (S.aspect < .468 || S.aspect > .5)){
        // the strongest edge again, inside a body's own range
        const dir = S.fromLeft ? 1 : -1, lo = Math.round(S.Hb * .468), hi = Math.round(S.Hb * .5), votes = new Map();
        for (let y = Math.round(S.top + S.Hb * .2); y < S.top + S.Hb * .8; y++){ let bk = -1, bg = 0;
          for (let k = lo; k <= hi; k++){ const x = S.outer + dir * k; if (x < 3 || x > W - 4 || A(x - 2, y) < 200 || A(x + 2, y) < 200) continue; const gr = Math.abs(lum(x + 1, y) - lum(x - 1, y)); if (gr > bg){ bg = gr; bk = k; } }
          if (bk >= 0 && bg > 8) votes.set(bk, (votes.get(bk) || 0) + 1); }
        let kr = lo, bv = 0; for (let k = lo; k <= hi; k++){ const v = (votes.get(k - 1) || 0) + (votes.get(k) || 0) + (votes.get(k + 1) || 0); if (v > bv){ bv = v; kr = k; } }
        S.inner = S.outer + dir * kr + (S.fromLeft ? 1 : 0); S.aspect = (kr + (S.fromLeft ? 1 : 0)) / S.Hb; S.share2 = bv / (S.Hb * .6); how = 'edge in range';
      }
      if (S.beyond < 6) note = 'one phone alone';
      const x0 = S.fromLeft ? S.outer : S.inner, x1 = S.fromLeft ? S.inner : S.outer;
      R = outlineRadius(S.fromLeft ? S.outer : S.outer, S.top, S.fromLeft ? 1 : -1, 1, S.Hb * .12);
      box = { x0, y0: S.top, x1, y1: S.bottom, share: +S.share.toFixed(2), aspect: +S.aspect.toFixed(3), other: +(S.fromLeft ? Rt.share : L.share).toFixed(2) };
      // what is kept: the picture's own outline on the outer side (its buttons too), the inner corners rounded as the outer ones are
      const edge = rows.map(S.fromLeft ? firstX : lastX).filter(v => v != null), pad = S.fromLeft ? Math.max(0, S.outer - Math.min(...edge)) : Math.max(0, Math.max(...edge) + 1 - S.outer);
      const ox = S.fromLeft ? x0 - pad : x0, ow = x1 - x0 + pad, Hb = S.Hb, o = document.createElement('canvas'); o.width = ow; o.height = Hb; const og = o.getContext('2d');
      og.beginPath();
      if (S.fromLeft){ og.moveTo(0, 0); og.lineTo(ow - R, 0); og.arcTo(ow, 0, ow, R, R); og.lineTo(ow, Hb - R); og.arcTo(ow, Hb, ow - R, Hb, R); og.lineTo(0, Hb); }
      else { og.moveTo(ow, 0); og.lineTo(R, 0); og.arcTo(0, 0, 0, R, R); og.lineTo(0, Hb - R); og.arcTo(0, Hb, R, Hb, R); og.lineTo(ow, Hb); }
      og.closePath(); og.clip(); og.drawImage(c, ox, S.top, ow, Hb, 0, 0, ow, Hb);
      // straight on only: a pair turned in space (the XS, the XR, the 17 and the Air) has no one straight inner edge, and is kept as the pair it is
      const ok = S.share >= .45 && box.aspect >= .465 && box.aspect <= .502 && !note && (how !== 'edge in range' || S.share2 >= .3);
      out.push({ n: it.n, id: it.n + '-' + what, w: o.width, h: o.height, box, R, note, ok, webp: o.toDataURL('image/webp', .95) });
      if (sheet) tiles.push([im, o, it.n.replace('qs-', '') + ' ' + what + ' ' + how + ' ' + box.aspect, ok]);
    } else {
      // the front: as far outside its display on the left as it is on the right; its top and bottom over its own columns
      const [X0, Y0] = it.quad[0], [X1, Y1] = it.quad[2];
      const rows = []; for (let y = Math.round(Y0 + (Y1 - Y0) * .3); y < Y0 + (Y1 - Y0) * .7; y++) rows.push(y);
      const right = med(rows.map(lastX).filter(v => v != null)) + 1;
      const colsF = []; for (let x = Math.round(X0 + (X1 - X0) * .3); x < X0 + (X1 - X0) * .9; x++) colsF.push(x);
      const top = med(colsF.map(firstY).filter(v => v != null)), bottom = med(colsF.map(lastY).filter(v => v != null)) + 1, Hf = bottom - top;
      // the bezel is the same all round: the middle of the three insets the pair shows (right, top, bottom), and
      // the display as wide as its height says, place the left edge (the pair's own left edge of the display
      // is the least sure: the back stands behind it)
      const ins = [right - X1, Y0 - top, bottom - Y1].sort((p, q) => p - q), inset = ins[1], aspect = (X1 - X0) / (Y1 - Y0), left = right - 2 * inset - (Hf - 2 * inset) * aspect, Wf = right - left;
      R = outlineRadius(right, top, -1, 1, Wf * .12);
      const o = document.createElement('canvas'); o.width = Math.round(Wf); o.height = Hf; const og = o.getContext('2d'), fx = left - Math.floor(left);
      og.beginPath(); og.moveTo(o.width, 0); og.lineTo(R, 0); og.arcTo(0, 0, 0, R, R); og.lineTo(0, Hf - R); og.arcTo(0, Hf, R, Hf, R); og.lineTo(o.width, Hf); og.closePath(); og.clip();
      og.drawImage(c, left, top, Wf, Hf, 0, 0, o.width, Hf);
      const k = o.width / Wf, quad = it.quad.map(([x, y]) => [+((x - left) * k).toFixed(2), +(y - top).toFixed(2)]);
      box = { x0: +left.toFixed(1), y0: top, x1: right, y1: bottom, inset: +inset.toFixed(1), insets: ins.map(v => +v.toFixed(1)) };
      // the bezel is the same all round: the top inset says whether the left one is believable
      const ok = ins[2] - ins[0] <= Math.max(8, inset * .4) && left > 0;
      out.push({ n: it.n, id: it.n + '-front', w: o.width, h: o.height, box, R, quad, ok, webp: o.toDataURL('image/webp', .95) });
      if (sheet) tiles.push([im, o, it.n.replace('qs-', '') + ' in ' + ins.map(v => v.toFixed(0)).join('/'), ok]);
    }
  }
  let png = null;
  if (sheet){ const T = 150, cols = 8, th = T + 14, s = document.createElement('canvas'); s.width = cols * T * 2; s.height = Math.ceil(tiles.length / cols) * th; const sg = s.getContext('2d');
    tiles.forEach(([im, o, label, ok], i) => { const x = (i % cols) * T * 2, y = Math.floor(i / cols) * th;
      sg.fillStyle = ok ? '#e9e9e9' : '#ffb3b3'; sg.fillRect(x, y, T * 2, th);
      for (let yy = 0; yy < T; yy += 10) for (let xx = 0; xx < T; xx += 10){ sg.fillStyle = (xx + yy) % 20 ? '#fff' : '#cfcfcf'; sg.fillRect(x + T + xx, y + yy, 10, 10); }
      const k1 = (T - 6) / Math.max(im.width, im.height); sg.drawImage(im, x + (T - im.width * k1) / 2, y + (T - im.height * k1) / 2, im.width * k1, im.height * k1);
      const k2 = (T - 6) / Math.max(o.width, o.height, im.height); sg.drawImage(o, x + T + (T - o.width * k2) / 2, y + (T - o.height * k2) / 2, o.width * k2, o.height * k2);
      sg.fillStyle = '#000'; sg.font = '10px sans-serif'; sg.fillText(label.slice(0, 46), x + 3, y + T + 10); });
    png = s.toDataURL('image/png'); }
  return { out, png };
}, { items, sheet: !!sheetAt });
await b.close();
if (sheetAt) writeFileSync(sheetAt, Buffer.from(res.png.split(',')[1], 'base64'));
const good = res.out.filter(o => o.ok), bad = res.out.filter(o => !o.ok);
console.log(`${good.length} of ${res.out.length} cut: ${good.filter(o => /iphone.*-back$/.test(o.id)).length} iPhone backs, ${good.filter(o => /iphone.*-front$/.test(o.id)).length} iPhone fronts, ${good.filter(o => /ipad.*-front$/.test(o.id)).length} iPad fronts`);
for (const o of bad) console.log('  not cut:', o.n, o.note || JSON.stringify(o.box));
if (WRITE){
  for (const o of good){ writeFileSync(CUT + o.id + '.webp', Buffer.from(o.webp.split(',')[1], 'base64'));
    if (o.quad){ const s = SCREENS.screens[o.n]; SCREENS.screens[o.id] = Object.assign({}, s, { quad: o.quad }); } }
  const sorted = {}; for (const k of Object.keys(SCREENS.screens).sort()) sorted[k] = SCREENS.screens[k]; SCREENS.screens = sorted;
  writeFileSync(ROOT + 'assets/screens.json', JSON.stringify(SCREENS, null, 1));
  console.log('written to assets/cutouts and assets/screens.json');
}
