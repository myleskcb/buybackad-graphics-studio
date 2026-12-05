#!/usr/bin/env node
/* THE RELEASE PHOTOGRAPHS, CUT OUT AND INTO THE LIBRARY (2026-12-05).

   The owner: "iphone photos", "angles", "duos..", "we need to keep it updated and all new releases for all
   categories", "more variety and high quality". Downloads approved the same day (at most 150 photos, about
   60 MB); fetched by scripts/fetch_release_photos.mjs and by hand from a CC0 set shot at the iPhone 17 and
   iPhone Duo launches at Apple The Exchange TRX, Kuala Lumpur (Ahmad Ali Karim, public domain dedication),
   read by eye on contact sheets, each subject lifted by scripts/lift_subject.swift (macOS Vision).

   Here each chosen cut-out: the store's display post trimmed off below the device (from the bottom, the rows
   narrower than half the device's own width), at its own pixels up to 1600 on the long side (never
   upscaled), as WebP, into assets/cutouts/<id>.webp, credited in assets/cutouts/ATTRIBUTION.json (CC0 needs
   no credit on an ad; it is kept for the record) and named in assets/asset-names.json. Colour and exposure
   are as photographed (the store's warm light): relighting is its own pass (scripts/relight_cutout.mjs).

   usage: node scripts/import_release_cutouts.mjs <staging dir>   (it holds release-photos/candidates.json and lifted/) */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const ROOT = new URL('../', import.meta.url).pathname;
const req = createRequire(ROOT + 'package.json'); const pp = req('puppeteer-core'); const puppeteer = pp.default || pp;
const STAGE = process.argv[2]; if (!STAGE) { console.error('usage: node scripts/import_release_cutouts.mjs <staging dir>'); process.exit(2); }

/* [lifted file, id, what it shows, trim the post] */
const PICKS = [
  ['iphone-17-1-1', 'photo-iphone-17-black-back', 'iPhone 17 in black, back', true],
  ['iphone-17-7-1', 'photo-iphone-17-white-back', 'iPhone 17 in white, back', true],
  ['iphone-17-6-1', 'photo-iphone-17-sage-back', 'iPhone 17 in sage, back', true],
  ['iphone-17-4-1', 'photo-iphone-17-lavender-back', 'iPhone 17 in lavender, back', true],
  ['iphone-17-5-1', 'photo-iphone-17-mist-blue-back', 'iPhone 17 in mist blue, back', true],
  ['iphone-17-pro-max-1-1', 'photo-iphone-17-pro-max-silver-back', 'iPhone 17 Pro Max in silver, back', true],
  ['iphone-17-pro-max-2-1', 'photo-iphone-17-pro-max-cosmic-orange-back', 'iPhone 17 Pro Max in cosmic orange, back', true],
  ['iphone-17-pro-max-4-1', 'photo-iphone-17-pro-max-deep-blue-back', 'iPhone 17 Pro Max in deep blue, back', true],
  ['iphone-17-pro-max-6-3', 'photo-iphone-17-pro-max-front-off', 'iPhone 17 Pro Max, front, screen off', true],
  ['iphone-17-pro-max-7-2', 'photo-iphone-17-pro-max-front-turned', 'iPhone 17 Pro Max, front, turned, lock screen', false],
  ['iphone-17-pro-max-8-3', 'photo-iphone-17-pro-max-front-wallpaper', 'iPhone 17 Pro Max, front, Apple\'s own wallpaper', true],
  ['iphone-air-1-1', 'photo-iphone-air-sky-blue-back', 'iPhone Air in sky blue, back', true],
  ['iphone-air-2-1', 'photo-iphone-air-light-gold-back', 'iPhone Air in light gold, back', true],
  ['iphone-air-4-1', 'photo-iphone-air-cloud-white-back', 'iPhone Air in cloud white, back', true],
  ['iphone-17-2-1', 'photo-iphone-air-space-black-back', 'iPhone Air in space black, back', true],
  ['iphone-air-5-1', 'photo-iphone-air-profile', 'iPhone Air, side on: how thin it is', true],
  ['iphone-duo-2-1', 'photo-iphone-duo-star-white-back', 'iPhone Duo in star white, closed, back', true],
  ['iphone-duo-5-1', 'photo-iphone-duo-night-sky-back', 'iPhone Duo in night sky, closed, back', true],
  ['iphone-duo-3-1', 'photo-iphone-duo-closed-front', 'iPhone Duo, closed, the outer screen', true],
  ['iphone-duo-4-1', 'photo-iphone-duo-open-back', 'iPhone Duo, open, from behind', true],
  ['iphone-duo-6-1', 'photo-iphone-duo-open-home', 'iPhone Duo, open flat, home screen', false],
  ['iphone-duo-7-1', 'photo-iphone-duo-tent', 'iPhone Duo standing as a tent, clock and weather', false],
  ['rog-xbox-ally-1-1', 'photo-gaming-rog-xbox-ally-x', 'ROG Xbox Ally X', false],
  ['switch-2-1-3', 'photo-gaming-switch-2', 'Nintendo Switch 2, handheld', false],
  ['sony-a7-v-1-1', 'photo-camera-sony-a7-v', 'Sony a7 V, body', false],
];
const cands = JSON.parse(readFileSync(`${STAGE}/release-photos/candidates.json`, 'utf8'));
const srcOf = lifted => cands.find(c => c.file === lifted.replace(/-\d+$/, '') + '.jpg');
const items = PICKS.map(([lifted, id, what, trim]) => {
  const f = `${STAGE}/lifted/${lifted}.png`; if (!existsSync(f)) { console.warn('missing', f); return null; }
  return { lifted, id, what, trim, data: 'data:image/png;base64,' + readFileSync(f).toString('base64') };
}).filter(Boolean);

const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
const out = await p.evaluate(async items => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const res = [];
  for (const it of items){
    const im = await load(it.data), W = im.width, H = im.height;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, W, H).data;
    const widthAt = y => { let a = -1, z = -1; for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 128){ if (a < 0) a = x; z = x; } return a < 0 ? 0 : z - a + 1; };
    let bottom = H;
    if (it.trim){
      const ws = []; for (let y = Math.round(H * .2); y < H * .8; y += 2) ws.push(widthAt(y)); ws.sort((a, b) => a - b);
      const body = ws[ws.length >> 1];
      let y = H - 1; while (y > H * .5 && widthAt(y) < body * .5) y--;
      bottom = y + 1;
    }
    // the box of what is left, and the picture at up to 1600 on its long side
    let x0 = W, x1 = 0, y0 = H;
    for (let y = 0; y < bottom; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 8){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; }
    const w = x1 - x0 + 1, h = bottom - y0, k = Math.min(1, 1600 / Math.max(w, h));
    const o = document.createElement('canvas'); o.width = Math.round(w * k); o.height = Math.round(h * k);
    const og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height);
    res.push({ id: it.id, w: o.width, h: o.height, cut: H - bottom, webp: o.toDataURL('image/webp', .9) });
  }
  return res;
}, items);
await b.close();

const ATT = JSON.parse(readFileSync(ROOT + 'assets/cutouts/ATTRIBUTION.json', 'utf8'));
const NAMES = JSON.parse(readFileSync(ROOT + 'assets/asset-names.json', 'utf8'));
for (const o of out){
  const it = items.find(i => i.id === o.id), src = srcOf(it.lifted) || {};
  writeFileSync(`${ROOT}assets/cutouts/${o.id}.webp`, Buffer.from(o.webp.split(',')[1], 'base64'));
  ATT[o.id] = { license: src.license || 'CC0', artist: String(src.artist || '').replace(/\s+/g, ' ').trim(), page: src.page || '',
    note: `cut from "${String(src.title || '').replace(/^File:/, '')}" by scripts/lift_subject.swift and scripts/import_release_cutouts.mjs (2026-12-05): ${it.what}${o.cut ? '; the store\'s display post trimmed' : ''}; as photographed, in the store's light` };
  NAMES[o.id] = it.what;
  console.log(`${o.id}  ${o.w}x${o.h}${o.cut ? '  post trimmed ' + o.cut + ' px' : ''}`);
}
writeFileSync(ROOT + 'assets/cutouts/ATTRIBUTION.json', JSON.stringify(ATT, null, 2));
writeFileSync(ROOT + 'assets/asset-names.json', JSON.stringify(NAMES, null, 1) + '\n');
console.log(out.length + ' cut-outs');
