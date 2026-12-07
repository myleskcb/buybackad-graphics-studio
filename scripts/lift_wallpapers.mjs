#!/usr/bin/env node
/* APPLE'S OWN WALLPAPERS, FOR ANY DEVICE'S SCREEN (2026-12-05).

   The owner: "be able to switch and import apple backgrounds between devices"; asked whether Apple's own
   wallpapers may be lifted off the storefront pictures, "Apple's own, on screens" (never as an ad's full
   background or ground: they only ever light a device's display, mac-wallpapers.js).

   Two sources, the sharper first:
   1. The Mac's own originals (/System/Library/Desktop Pictures, 6016 px): the iMac colours, the Mac colours
      (MacBook Neo's), Radial Sky Blue (MacBook Air M5's) and Sonoma. Saved at 2560 on the long side.
   2. Every display measured in assets/screens.json (scripts/measure_screens.mjs): the wallpaper the render
      shows, lifted at its own pixels (no upscale), its rounded corners and a MacBook's notch filled from the
      wallpaper round them. The storefront renders are small, so these are 200 to 500 px: sharp on a
      device in an ad, not for a large screen.
   The same wallpaper on many renders (every colour of an iPad Air, M2 to M4) is kept once, from its largest
   picture; one that matches an original is dropped for the original.

   --upscale (2026-12-07; the owner: "make sure qualities look perfect", "and we can upscale", "while
   maintaining original quality and styling?"): each lifted wallpaper is then enlarged by
   scripts/upscale_image.swift (built with swiftc -O; give its binary), three times where it is 330 px wide or
   more, four where narrower. That tool takes all colour and every gradient from a plain Lanczos resize and uses
   Apple's on-device stills model only to place edges, where the source itself has one, inside the range of the
   pixels round it: crisper edges, nothing invented. On a Mac without the model it uses the one macOS ships.
   The wallpaper's own size is kept in apple.json (native), with how it was enlarged.

   usage: node scripts/lift_wallpapers.mjs [--originals <dir>] [--sheet <out.png>] [--upscale <upscale_image binary>]
   writes assets/wallpapers/apple/<key>.webp and assets/wallpapers/apple.json */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
const ROOT = new URL('../', import.meta.url).pathname;
const req = createRequire(ROOT + 'package.json'); const pp = req('puppeteer-core'); const puppeteer = pp.default || pp;
const arg = k => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null;
const ORIG = arg('--originals') || '/System/Library/Desktop Pictures', sheetAt = arg('--sheet'), UP = arg('--upscale');
const OUT = ROOT + 'assets/wallpapers/apple/'; mkdirSync(OUT, { recursive: true });

/* [file, key, name, the renders that show it (their lifted copy is dropped for this)] */
const ORIGINALS = [
  ['iMac Blue', 'imac-blue', 'iMac, blue', /imac-24-m4--blue/], ['iMac Green', 'imac-green', 'iMac, green', /imac-24-m4--green/],
  ['iMac Orange', 'imac-orange', 'iMac, orange', /imac-24-m4--orange/], ['iMac Pink', 'imac-pink', 'iMac, pink', /imac-24-m4--pink/],
  ['iMac Purple', 'imac-purple', 'iMac, purple', /imac-24-m4--purple/], ['iMac Silver', 'imac-silver', 'iMac, silver', /imac-24-m4--silver|qs-device-imac/],
  ['iMac Yellow', 'imac-yellow', 'iMac, yellow', /imac-24-m4--yellow/], ['Mac Blue', 'mac-blue', 'MacBook Neo, indigo', /macbook-neo-13--indigo/],
  ['Mac Pink', 'mac-pink', 'MacBook Neo, blush', /macbook-neo-13--blush/], ['Mac Purple', 'mac-purple', 'MacBook Neo, purple', /macbook-neo-13--silver/],
  ['Mac Yellow', 'mac-yellow', 'MacBook Neo, citrus', /macbook-neo-13--citrus/],
  ['Radial Sky Blue', 'radial-sky-blue', 'MacBook Air, sky blue', /macbook-air-1[35]-m5--sky-blue/], ['Sonoma', 'sonoma', 'macOS Sonoma', /^$/],
];
const tmp = tmpdir() + '/lift-wallpapers'; mkdirSync(tmp, { recursive: true });
const originals = [];
for (const [file, key, name, covers] of ORIGINALS){
  const src = `${ORIG}/${file}.heic`; if (!existsSync(src)) { console.warn('no original:', src); continue; }
  const jpg = `${tmp}/${key}.jpg`;
  execFileSync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92', '-Z', '2560', src, '--out', jpg], { stdio: 'ignore' });
  originals.push({ key, name, covers: covers.source, data: 'data:image/jpeg;base64,' + readFileSync(jpg).toString('base64') });
}
const screens = JSON.parse(readFileSync(ROOT + 'assets/screens.json', 'utf8')).screens;
const FAMILY = [[/iphone/, 'iPhone'], [/imac/, 'iMac'], [/macbook-neo/, 'MacBook Neo'], [/macbook-air/, 'MacBook Air'], [/macbook-pro/, 'MacBook Pro'], [/ipad-pro/, 'iPad Pro'],
  [/ipad-air/, 'iPad Air'], [/ipad-mini/, 'iPad mini'], [/ipad/, 'iPad']];
/* one wallpaper at two sizes: the 11- and 13-inch iPad Air (M2 to M4) per colour, the iPad Pro (M4, M5) */
const groupOf = n => { let m = n.match(/ipad-air-1[13]-m[234](?:--(.+))?$/); if (m) return 'air:' + (m[1] || '');
  m = n.match(/ipad-pro-1[13]-m[45]/); if (m) return 'pro-m4';
  m = n.match(/macbook-pro-1[46]-m5/); if (m) return 'mbp-m5';                 // one wallpaper on the silver and the space black
  m = n.match(/ipad-mini-[67][^-]*(?:-a17-pro)?(?:--(.+))?$/); if (m) return 'mini:' + (m[1] || ''); return null; };
// a front of its own shows what its pair shows: an iPad's is lifted once, from the pair (an iPhone's front has no pair measured)
const renders = Object.entries(screens).filter(([n]) => !/ipad.*-front$/.test(n)).map(([n, s]) => {
  const fam = (FAMILY.find(([re]) => re.test(n)) || [, 'Apple'])[1], col = (n.split('--')[1] || '').replace(/-/g, ' ');
  const g = n.match(/iphone-(.+)-front$/) ? ' ' + n.match(/iphone-(.+)-front$/)[1].split('-').map(w => /^\d/.test(w) ? w : w[0].toUpperCase() + w.slice(1)).join(' ')
    : n.match(/ipad-air-([345])$/) ? ' (' + ['', '', '', '3rd', '4th', '5th'][+n.match(/ipad-air-([345])$/)[1]] + ' gen)'
    : n.match(/ipad-pro-12-9-(\w+)-gen/) ? ' 12.9-inch (' + n.match(/ipad-pro-12-9-(\w+)-gen/)[1] + ' gen)'
    : n.match(/ipad-pro-11-(\w+)-gen/) ? ' 11-inch (' + n.match(/ipad-pro-11-(\w+)-gen/)[1] + ' gen)'
    : n.match(/ipad-mini-6/) ? ' (6th gen)' : n.match(/ipad-mini-7/) ? ' (A17 Pro)' : n.match(/ipad-pro-1[13]-m[45]/) ? ' (M4, M5)'
    : n.match(/ipad-air-1[13]-m/) ? ' (M2 to M4)' : n.match(/ipad-(10|11-a16)/) ? ' (A16)' : n.match(/macbook-air-1[35]-m5/) ? ' (M5)' : n.match(/macbook-pro-1[46]-m5/) ? ' (M5)' : '';
  return { n, s, fam: fam + g, col, group: groupOf(n), data: 'data:image/webp;base64,' + readFileSync(`${ROOT}assets/cutouts/${n}.webp`).toString('base64') };
});

const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
const res = await p.evaluate(async ({ originals, renders, sheet, up }) => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  /* a 16 x 16 colour print of the middle square, for telling one wallpaper from another */
  /* a 16 x 16 colour print of the middle, cropped to an aspect, for telling one wallpaper from another
     (an 11-inch and a 13-inch iPad show one wallpaper at two shapes) */
  function print(cv, a){ let w = cv.width, h = cv.height; if (w / h > a) w = h * a; else h = w / a;
    const t = document.createElement('canvas'); t.width = t.height = 16;
    const g = t.getContext('2d'); g.drawImage(cv, (cv.width - w) / 2, (cv.height - h) / 2, w, h, 0, 0, 16, 16); return Array.from(g.getImageData(0, 0, 16, 16).data).filter((_, i) => i % 4 !== 3); }
  const alike = (a, b) => { const asp = Math.min(a.w / a.h, b.w / b.h); return diff(print(a.cv, asp), print(b.cv, asp)) < 20; };
  const diff = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
  const out = [];
  for (const o of originals){ const im = await load(o.data), c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    c.getContext('2d').drawImage(im, 0, 0); out.push({ key: o.key, name: o.name, kind: 'original', covers: new RegExp(o.covers), w: c.width, h: c.height, cv: c, from: [] }); }
  for (const r of renders){
    /* the display's own pixels, a pixel in from each edge (the ring where bezel and wallpaper blend is left out,
       not lifted). What the bezel hides is filled from the wallpaper round it, never from elsewhere (a copy
       grown under the holes left a light patch where the MacBook's notch was and dark corners on the iPhones,
       2026-12-07): a corner takes the colour just inside its arc, along the line to the arc's centre; a notch
       or a Dynamic Island takes, pixel by pixel, the wallpaper at its left, right and below (and above, an
       island), each weighed by how near it is. */
    const im = await load(r.data); let x0 = Math.ceil(r.s.quad[0][0]) + 1, y0 = Math.ceil(r.s.quad[0][1]) + 1, x1 = Math.floor(r.s.quad[2][0]) - 1, y1 = Math.floor(r.s.quad[2][1]) - 1;
    /* a line of bezel still at an edge (a side placed by the display's shape, a pixel or two out: the pink iPad's
       left edge carried a dark line) is dropped: an outermost row or column under six tenths as bright as the
       one inside it, up to three of them a side. A wallpaper dark at its edge has no such step and is left. */
    { const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const tg = t.getContext('2d', { willReadFrequently: true }); tg.drawImage(im, 0, 0);
      const P = tg.getImageData(0, 0, im.width, im.height).data, L = (x, y) => { const i = (y * im.width + x) * 4; return .2126 * P[i] + .7152 * P[i + 1] + .0722 * P[i + 2]; };
      const col = x => { let t2 = 0, n = 0; for (let y = Math.round(y0 + (y1 - y0) * .2); y < y0 + (y1 - y0) * .8; y += 2){ t2 += L(x, y); n++; } return t2 / n; };
      const row = y => { let t2 = 0, n = 0; for (let x = Math.round(x0 + (x1 - x0) * .2); x < x0 + (x1 - x0) * .8; x += 2){ t2 += L(x, y); n++; } return t2 / n; };
      for (let k = 0; k < 3 && col(x0 + 1) > 40 && col(x0) < col(x0 + 1) * .6; k++) x0++;
      for (let k = 0; k < 3 && col(x1 - 2) > 40 && col(x1 - 1) < col(x1 - 2) * .6; k++) x1--;
      for (let k = 0; k < 3 && row(y0 + 1) > 40 && row(y0) < row(y0 + 1) * .6; k++) y0++;
      for (let k = 0; k < 3 && row(y1 - 2) > 40 && row(y1 - 1) < row(y1 - 2) * .6; k++) y1--; }
    const w = x1 - x0; let h = y1 - y0;
    let c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, x0, y0, w, h, 0, 0, w, h);
    const id = g.getImageData(0, 0, w, h), D = id.data, S0 = new Uint8ClampedArray(D);
    const at = (x, y) => { x = Math.max(0, Math.min(w - 1, x)); y = Math.max(0, Math.min(h - 1, y)); const x0f = Math.floor(x), y0f = Math.floor(y), x1f = Math.min(w - 1, x0f + 1), y1f = Math.min(h - 1, y0f + 1), fx = x - x0f, fy = y - y0f;
      const o = [0, 0, 0]; for (let k = 0; k < 3; k++) o[k] = (S0[(y0f * w + x0f) * 4 + k] * (1 - fx) + S0[(y0f * w + x1f) * 4 + k] * fx) * (1 - fy) + (S0[(y1f * w + x0f) * 4 + k] * (1 - fx) + S0[(y1f * w + x1f) * 4 + k] * fx) * fy; return o; };
    const put = (x, y, o) => { const i = (y * w + x) * 4; D[i] = o[0]; D[i + 1] = o[1]; D[i + 2] = o[2]; D[i + 3] = 255; };
    // the corners: top ones at the display's radius, bottom ones at theirs, each two pixels past the arc's own soft edge
    const corner = (rad, sx, sy) => { if (!(rad > 0)) return; const R = rad + 1, cx = sx > 0 ? R : w - R, cy = sy > 0 ? R : h - R, n = Math.ceil(R);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){ const x = sx > 0 ? i : w - 1 - i, y = sy > 0 ? j : h - 1 - j, dx = x + .5 - cx, dy = y + .5 - cy, dist = Math.hypot(dx, dy);
        if ((sx > 0 ? x + .5 < cx : x + .5 > cx) && (sy > 0 ? y + .5 < cy : y + .5 > cy) && dist > R - 2){ const k = (R - 3.5) / dist; put(x, y, at(cx + dx * k - .5, cy + dy * k - .5)); } } };
    const rt = r.s.round || 0, rb = r.s.roundBottom == null ? 0 : r.s.roundBottom;
    corner(rt, 1, 1); corner(rt, -1, 1); corner(rb, 1, -1); corner(rb, -1, -1);
    // a notch or an island: its box, two pixels wider than read (its own soft edge), filled from what stands round it
    const hole = (hx0, hy0, hx1, hy1) => { hx0 = Math.max(0, Math.floor(hx0)); hy0 = Math.max(0, Math.floor(hy0)); hx1 = Math.min(w, Math.ceil(hx1)); hy1 = Math.min(h, Math.ceil(hy1));
      for (let y = hy0; y < hy1; y++) for (let x = hx0; x < hx1; x++){ const o = [0, 0, 0]; let tw = 0;
        const add = (sx, sy, dd) => { if (sx < 0 || sy < 0 || sx >= w || sy >= h) return; const wt = 1 / (dd * dd), i = (sy * w + sx) * 4; o[0] += S0[i] * wt; o[1] += S0[i + 1] * wt; o[2] += S0[i + 2] * wt; tw += wt; };
        add(hx0 - 1, y, x - hx0 + 1); add(hx1, y, hx1 - x); add(x, hy0 - 1, y - hy0 + 1); add(x, hy1, hy1 - y);
        if (tw) put(x, y, [o[0] / tw, o[1] / tw, o[2] / tw]); } };
    /* a notch hangs from the top edge: each of its rows runs on from the wallpaper at its left to the wallpaper at
       its right (what stands under a notch is often something else: the iPhone 13's blue disc begins there, and
       filled from below the notch came out blue in a turquoise sky); only its last rows lean toward what is below */
    const notchFill = (hx0, hx1, hy1) => { hx0 = Math.max(1, Math.floor(hx0)); hx1 = Math.min(w - 1, Math.ceil(hx1)); hy1 = Math.min(h - 1, Math.ceil(hy1));
      for (let y = 0; y < hy1; y++) for (let x = hx0; x < hx1; x++){ const t = (x - hx0 + 1) / (hx1 - hx0 + 1), a = (y * w + hx0 - 1) * 4, b2 = (y * w + hx1) * 4, u = (hy1 * w + x) * 4, kv = Math.max(0, 1 - (hy1 - y) / 3) * .6;
        put(x, y, [0, 1, 2].map(k => (S0[a + k] * (1 - t) + S0[b2 + k] * t) * (1 - kv) + S0[u + k] * kv)); } };
    // a notch is wider where it meets the edge than where it was read (its shoulders flare): a third of its depth more, each side
    if (r.s.notch){ const n = r.s.notch, nx = n.cx - x0 - n.w / 2, m = Math.max(3, Math.round(n.h * .35)); notchFill(nx - m, nx + n.w + m, n.h - (y0 - r.s.quad[0][1]) + 2); }
    if (r.s.island){ const s = r.s.island, ix = s.cx - x0 - s.w / 2, iy = s.cy - y0 - s.h / 2; hole(ix - 2, iy - 2, ix + s.w + 2, iy + s.h + 2); }
    g.putImageData(id, 0, 0);
    /* and the strip a notch hangs in is left off altogether (about 4% of an iPhone's wallpaper, under 3% of a
       MacBook's): what a notch hides cannot be read, and even filled from beside it a faint band showed */
    if (r.s.notch){ const t = Math.min(h - 1, Math.ceil(r.s.notch.h - (y0 - r.s.quad[0][1]) + 2)), c2 = document.createElement('canvas'); c2.width = w; c2.height = h - t;
      c2.getContext('2d').drawImage(c, 0, t, w, h - t, 0, 0, w, h - t); c = c2; h = h - t; }
    const me = { w, h, cv: c };
    const same = out.find(o => o.kind === 'original' && o.covers.test(r.n)) || out.find(o => o.kind === 'lifted' && r.group && o.group === r.group)
      || out.find(o => o.kind === 'lifted' && (o.col === r.col || !o.col || !r.col) && Math.abs(o.w / o.h - w / h) < .3 && alike(o, me));   // two renders that name different colours are two wallpapers (the teal and the blue MacBook Air fans are both mostly black)
    if (same){ same.from.push(r.n); if (same.kind === 'lifted' && w * h > same.w * same.h){ same.cv = c; same.w = w; same.h = h; same.src = r.n; } continue; }
    out.push({ key: null, name: r.fam + (r.col ? ', ' + r.col : ''), fam: r.fam, col: r.col, group: r.group, kind: 'lifted', w, h, cv: c, src: r.n, from: [r.n] });
  }
  /* the picker's swatch: 192 px on the long side (a 2560 original is not loaded until it is picked) */
  const thumbOf = cv => { const k = 192 / Math.max(cv.width, cv.height), t = document.createElement('canvas');
    t.width = Math.round(cv.width * k); t.height = Math.round(cv.height * k); const g = t.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.drawImage(cv, 0, 0, t.width, t.height); return t.toDataURL('image/webp', .8); };
  for (const o of out){ o.webp = o.cv.toDataURL('image/webp', .92); o.thumb = thumbOf(o.cv); if (up && o.kind === 'lifted') o.png = o.cv.toDataURL('image/png'); delete o.cv; delete o.covers; delete o.group; delete o.fam; delete o.col; }
  let png = null;
  if (sheet){ const T = 170, cols = 8, s = document.createElement('canvas'); s.width = cols * T; s.height = Math.ceil(out.length / cols) * (T + 16);
    const sg = s.getContext('2d'); sg.fillStyle = '#ddd'; sg.fillRect(0, 0, s.width, s.height);
    for (let i = 0; i < out.length; i++){ const o = out[i], im = await load(o.webp), k = (T - 8) / Math.max(o.w, o.h), x = (i % cols) * T, y = Math.floor(i / cols) * (T + 16);
      sg.drawImage(im, x + (T - o.w * k) / 2, y + (T - o.h * k) / 2, o.w * k, o.h * k); sg.fillStyle = '#000'; sg.font = '10px sans-serif';
      sg.fillText((o.kind === 'original' ? '★ ' : '') + o.name.slice(0, 24) + ' ' + o.w + 'x' + o.h, x + 2, y + T + 11); }
    png = s.toDataURL('image/png'); }
  return { out, png };
}, { originals, renders, sheet: !!sheetAt, up: !!UP });

/* keys: the family and the colour, numbered where one family has several */
const used = new Set();
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const o of res.out){ if (o.key) { used.add(o.key); continue; }
  let k = slug(o.name), n = 2; while (used.has(k)) k = slug(o.name) + '-' + n++; used.add(k); o.key = k; }
if (UP){
  for (const o of res.out.filter(o => o.kind === 'lifted')){
    const inP = `${tmp}/${o.key}.png`, outP = `${tmp}/${o.key}-up.png`, scale = o.w >= 330 ? 3 : 4;
    writeFileSync(inP, Buffer.from(o.png.split(',')[1], 'base64'));
    let how = 'stills model';
    try { execFileSync(UP, [inP, outP, String(scale), '--stills'], { stdio: 'ignore' }); }
    catch (e) { if (e.status !== 4) throw e; execFileSync(UP, [inP, outP, String(scale)], { stdio: 'ignore' }); how = 'built-in model'; }   // 4: this Mac has no stills model (it is never fetched here)
    const enc = await p.evaluate(async data => { const im = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = data; });
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return { w: im.width, h: im.height, webp: c.toDataURL('image/webp', .9) }; },
      'data:image/png;base64,' + readFileSync(outP).toString('base64'));
    o.native = [o.w, o.h]; o.enlarged = `${scale}x, ${how}`; o.w = enc.w; o.h = enc.h; o.webp = enc.webp;
  }
}
await b.close();
mkdirSync(OUT + 'thumbs', { recursive: true });
for (const d of [OUT, OUT + 'thumbs/']) for (const f of readdirSync(d)) if (f.endsWith('.webp')) unlinkSync(d + f);
for (const o of res.out){ writeFileSync(`${OUT}${o.key}.webp`, Buffer.from(o.webp.split(',')[1], 'base64'));
  writeFileSync(`${OUT}thumbs/${o.key}.webp`, Buffer.from(o.thumb.split(',')[1], 'base64')); }
const doc = { _doc: 'Apple\'s own wallpapers, for lighting a device\'s display in an ad (never an ad\'s full background; the owner, 2026-12-05: "Apple\'s own, on screens"). original: from the Mac\'s own Desktop Pictures at 2560 px; lifted: off a storefront render (from: every render showing it; src: the one it was lifted from), at its own pixels. Written by scripts/lift_wallpapers.mjs.',
  wallpapers: res.out.map(o => ({ key: o.key, name: o.name, kind: o.kind, w: o.w, h: o.h, src: `assets/wallpapers/apple/${o.key}.webp`, thumb: `assets/wallpapers/apple/thumbs/${o.key}.webp`, ...(o.src ? { lifted: o.src } : {}), ...(o.native ? { native: o.native, enlarged: o.enlarged } : {}), from: o.from })) };
writeFileSync(ROOT + 'assets/wallpapers/apple.json', JSON.stringify(doc, null, 1));
if (sheetAt) writeFileSync(sheetAt, Buffer.from(res.png.split(',')[1], 'base64'));
console.log(`${res.out.length} wallpapers: ${res.out.filter(o => o.kind === 'original').length} originals, ${res.out.filter(o => o.kind === 'lifted').length} lifted` + (UP ? `, ${res.out.filter(o => o.native).length} enlarged (${[...new Set(res.out.filter(o => o.native).map(o => o.enlarged))].join('; ')})` : ''));
