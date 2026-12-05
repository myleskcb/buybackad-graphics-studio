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

   usage: node scripts/lift_wallpapers.mjs [--originals <dir>] [--sheet <out.png>]
   writes assets/wallpapers/apple/<key>.webp and assets/wallpapers/apple.json */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
const ROOT = new URL('../', import.meta.url).pathname;
const req = createRequire(ROOT + 'package.json'); const pp = req('puppeteer-core'); const puppeteer = pp.default || pp;
const arg = k => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null;
const ORIG = arg('--originals') || '/System/Library/Desktop Pictures', sheetAt = arg('--sheet');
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
const FAMILY = [[/imac/, 'iMac'], [/macbook-neo/, 'MacBook Neo'], [/macbook-air/, 'MacBook Air'], [/macbook-pro/, 'MacBook Pro'], [/ipad-pro/, 'iPad Pro'],
  [/ipad-air/, 'iPad Air'], [/ipad-mini/, 'iPad mini'], [/ipad/, 'iPad']];
/* one wallpaper at two sizes: the 11- and 13-inch iPad Air (M2 to M4) per colour, the iPad Pro (M4, M5) */
const groupOf = n => { let m = n.match(/ipad-air-1[13]-m[234](?:--(.+))?$/); if (m) return 'air:' + (m[1] || '');
  m = n.match(/ipad-pro-1[13]-m[45]/); if (m) return 'pro-m4';
  m = n.match(/ipad-mini-[67][^-]*(?:-a17-pro)?(?:--(.+))?$/); if (m) return 'mini:' + (m[1] || ''); return null; };
const renders = Object.entries(screens).map(([n, s]) => {
  const fam = (FAMILY.find(([re]) => re.test(n)) || [, 'Apple'])[1], col = (n.split('--')[1] || '').replace(/-/g, ' ');
  const g = n.match(/ipad-air-([345])$/) ? ' (' + ['', '', '', '3rd', '4th', '5th'][+n.match(/ipad-air-([345])$/)[1]] + ' gen)'
    : n.match(/ipad-pro-12-9-(\w+)-gen/) ? ' 12.9-inch (' + n.match(/ipad-pro-12-9-(\w+)-gen/)[1] + ' gen)'
    : n.match(/ipad-mini-6/) ? ' (6th gen)' : n.match(/ipad-mini-7/) ? ' (A17 Pro)' : n.match(/ipad-pro-1[13]-m[45]/) ? ' (M4, M5)'
    : n.match(/ipad-air-1[13]-m/) ? ' (M2 to M4)' : n.match(/ipad-(10|11-a16)/) ? ' (A16)' : n.match(/macbook-air-1[35]-m5/) ? ' (M5)' : n.match(/macbook-pro-1[46]-m5/) ? ' (M5)' : '';
  return { n, s, fam: fam + g, col, group: groupOf(n), data: 'data:image/webp;base64,' + readFileSync(`${ROOT}assets/cutouts/${n}.webp`).toString('base64') };
});

const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
const res = await p.evaluate(async ({ originals, renders, sheet }) => {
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
    const im = await load(r.data), [[x0, y0], [x1], [, y1]] = [r.s.quad[0], r.s.quad[1], r.s.quad[2]], w = x1 - x0, h = y1 - y0;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    /* the corners and the notch: the wallpaper round them, from a copy grown just enough to cover them */
    const rad = r.s.round || 0, nh = r.s.notch ? r.s.notch.h + 2 : 0, m = Math.max(rad * .45, nh) / Math.min(w, h) + .015;
    g.drawImage(im, x0, y0, w, h, -w * m, -h * m, w * (1 + 2 * m), h * (1 + 2 * m));
    g.save(); g.beginPath();
    if (g.roundRect) g.roundRect(0, 0, w, h, rad); else g.rect(0, 0, w, h);
    if (r.s.notch){ const n = r.s.notch, nx = n.cx - x0 - n.w / 2 - 1; g.rect(nx + n.w + 2, 0, -(n.w + 2), n.h + 1); }      // a hole, by winding
    g.clip('evenodd'); g.drawImage(im, x0, y0, w, h, 0, 0, w, h); g.restore();
    const me = { w, h, cv: c };
    const same = out.find(o => o.kind === 'original' && o.covers.test(r.n)) || out.find(o => o.kind === 'lifted' && r.group && o.group === r.group)
      || out.find(o => o.kind === 'lifted' && Math.abs(o.w / o.h - w / h) < .3 && alike(o, me));
    if (same){ same.from.push(r.n); if (same.kind === 'lifted' && w * h > same.w * same.h){ same.cv = c; same.w = w; same.h = h; same.src = r.n; } continue; }
    out.push({ key: null, name: r.fam + (r.col ? ', ' + r.col : ''), fam: r.fam, group: r.group, kind: 'lifted', w, h, cv: c, src: r.n, from: [r.n] });
  }
  /* the picker's swatch: 192 px on the long side (a 2560 original is not loaded until it is picked) */
  const thumbOf = cv => { const k = 192 / Math.max(cv.width, cv.height), t = document.createElement('canvas');
    t.width = Math.round(cv.width * k); t.height = Math.round(cv.height * k); const g = t.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.drawImage(cv, 0, 0, t.width, t.height); return t.toDataURL('image/webp', .8); };
  for (const o of out){ o.webp = o.cv.toDataURL('image/webp', .92); o.thumb = thumbOf(o.cv); delete o.cv; delete o.covers; delete o.group; delete o.fam; }
  let png = null;
  if (sheet){ const T = 170, cols = 8, s = document.createElement('canvas'); s.width = cols * T; s.height = Math.ceil(out.length / cols) * (T + 16);
    const sg = s.getContext('2d'); sg.fillStyle = '#ddd'; sg.fillRect(0, 0, s.width, s.height);
    for (let i = 0; i < out.length; i++){ const o = out[i], im = await load(o.webp), k = (T - 8) / Math.max(o.w, o.h), x = (i % cols) * T, y = Math.floor(i / cols) * (T + 16);
      sg.drawImage(im, x + (T - o.w * k) / 2, y + (T - o.h * k) / 2, o.w * k, o.h * k); sg.fillStyle = '#000'; sg.font = '10px sans-serif';
      sg.fillText((o.kind === 'original' ? '★ ' : '') + o.name.slice(0, 24) + ' ' + o.w + 'x' + o.h, x + 2, y + T + 11); }
    png = s.toDataURL('image/png'); }
  return { out, png };
}, { originals, renders, sheet: !!sheetAt });
await b.close();

/* keys: the family and the colour, numbered where one family has several */
const used = new Set();
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const o of res.out){ if (o.key) { used.add(o.key); continue; }
  let k = slug(o.name), n = 2; while (used.has(k)) k = slug(o.name) + '-' + n++; used.add(k); o.key = k; }
mkdirSync(OUT + 'thumbs', { recursive: true });
for (const d of [OUT, OUT + 'thumbs/']) for (const f of readdirSync(d)) if (f.endsWith('.webp')) unlinkSync(d + f);
for (const o of res.out){ writeFileSync(`${OUT}${o.key}.webp`, Buffer.from(o.webp.split(',')[1], 'base64'));
  writeFileSync(`${OUT}thumbs/${o.key}.webp`, Buffer.from(o.thumb.split(',')[1], 'base64')); }
const doc = { _doc: 'Apple\'s own wallpapers, for lighting a device\'s display in an ad (never an ad\'s full background; the owner, 2026-12-05: "Apple\'s own, on screens"). original: from the Mac\'s own Desktop Pictures at 2560 px; lifted: off a storefront render (from: every render showing it; src: the one it was lifted from), at its own pixels. Written by scripts/lift_wallpapers.mjs.',
  wallpapers: res.out.map(o => ({ key: o.key, name: o.name, kind: o.kind, w: o.w, h: o.h, src: `assets/wallpapers/apple/${o.key}.webp`, thumb: `assets/wallpapers/apple/thumbs/${o.key}.webp`, ...(o.src ? { lifted: o.src } : {}), from: o.from })) };
writeFileSync(ROOT + 'assets/wallpapers/apple.json', JSON.stringify(doc, null, 1));
if (sheetAt) writeFileSync(sheetAt, Buffer.from(res.png.split(',')[1], 'base64'));
console.log(`${res.out.length} wallpapers: ${res.out.filter(o => o.kind === 'original').length} originals, ${res.out.filter(o => o.kind === 'lifted').length} lifted`);
