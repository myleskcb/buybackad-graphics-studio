#!/usr/bin/env node
/**
 * Bake finish-specific desktops into the flat storefront cutouts used for
 * both stills and motion. No external images, browser fetches or runtime layers.
 * Run from a checkout with the original import in its Git history, Playwright
 * and libwebp's cwebp/dwebp. Preview first, then --write or --check.
 *
 *   node scripts/build_mac_cutouts.mjs --out <preview-directory>
 *   node scripts/build_mac_cutouts.mjs --write
 *   node scripts/build_mac_cutouts.mjs --check
 */
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { values: { write, check, out } } = parseArgs({ options: {
  write: { type: 'boolean' }, check: { type: 'boolean' }, out: { type: 'string' }
} });
assert([write, check, out].filter(Boolean).length === 1, 'Choose --check, --write or --out <preview-directory>');
const preview = out && resolve(out);
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
assert(!preview || preview !== process.cwd(), 'Use a separate preview folder');
const originals = 'e0c0db4c3a38cfc184f455123a388f2d674942fe';
const jobs = new Map();
// Measured visible display bounds, including the partial edge pixels. Some
// storefront cutouts have off-centre feet, so don't centre on the image.
const pro = 'book-pro-16-space-black';
function add(id, face, x, y, w, h) {
  const frames = jobs.get(id) || [];
  // Include the fractional edge. The notch, its camera and the rounded
  // top corners are recovered from the original at this exact crop.
  const edge = face.startsWith('book-') || face === 'wpCoast' ? 1 : 0;
  frames.push({ face, x: x-edge, y: y-edge, w: w+2*edge, h: h+2*edge });
  jobs.set(id, frames);
}
for (const [finish, x13, x15] of [
  ['midnight', 51, 51], ['silver', 51, 51], ['sky-blue', 52, 52],
  ['space-gray', 57, 51], ['starlight', 52, 52]
]) {
  // No Space Gray face in Cinema. Pair it with the cooler dark Air fan.
  const color = finish === 'space-gray' ? 'midnight' : finish;
  add('macbook-air-13--' + finish, 'book-air-13-' + color, x13, 10, 407, 265);
  const size = color === 'sky-blue' ? 13 : 15; // Cinema shares the sky-blue map.
  add('macbook-air-15--' + finish, 'book-air-' + size + '-' + color, x15, 10, 458, 296);
}
for (const finish of ['silver', 'space-gray', 'space-black']) {
  add('macbook-pro-14--' + finish, pro, 55, 8, 421, 274);
  add('macbook-pro-16--' + finish, pro, finish === 'silver' ? 53 : 56, 8, 482, 312);
}
add('device-macbook-air', 'book-air-13-silver', 37, 7, 296, 193);
add('device-macbook-pro', pro, 39, 6, 303, 196);
add('family-macbook-pro--silver', pro, 55, 8, 421, 274);
add('cat-macbook', pro, 55, 8, 421, 274);
for (const finish of ['blue', 'green', 'orange', 'pink', 'purple', 'silver', 'yellow'])
  add('imac-24-m1--' + finish, finish, 13, 13, 419, 236);
add('family-imac--blue', 'blue', 13, 11, 419, 235);

// The shelves use their own cropped product sheets. Keep the M1 laptops,
// M5, Neo and M4 iMac sheets with their existing distinct artwork.
for (const [model, year] of [['m2', '2022'], ['m3', '2024'], ['m4', '2025']]) {
  add('sheet-mba-13-' + model + '-' + year, 'book-air-13-silver', 51, 10, 401, 261);
  add('sheet-mba-15-' + model + '-' + (model === 'm2' ? '2023' : year), 'book-air-15-silver', 51, 10, 458, 296);
}
for (const suffix of ['2021', '2023', 'm3-2023', 'm3pro-2023', 'm4-2024', 'm4pro-2024'])
  add('sheet-mbp-14-' + suffix, pro, 55, 8, 421, 274);
for (const suffix of ['2021', '2023', 'm3pro-2023', 'm4pro-2024'])
  add('sheet-mbp-16-' + suffix, pro, 51, 7, 461, 298);
add('sheet-mbp-13-m2-2022', 'wpCoast', 59, 19, 385, 241);
add('sheet-imac-24-m1-2021', 'silver', 11, 11, 419, 235);
add('sheet-imac-24-m3-2023', 'silver', 11, 11, 419, 235);
add('set-macbook-pair', pro, 104, 15, 808, 523);
add('set-macbook-pair', 'book-air-13-silver', 1145, 19, 802, 521);
add('set-mac-row', pro, 42, 16, 326, 212);
add('set-mac-row', 'book-air-13-silver', 462, 18, 324, 211);

// Use libwebp directly to keep unpremultiplied RGB on partially transparent
// aluminium and the alpha channel bit-for-bit intact through the round trip.
function decode(input) {
  const pam = execFileSync('dwebp', ['-quiet', '-pam', '-o', '-', '--', '-'], { input, maxBuffer: 8 << 20 });
  const header = pam.subarray(0, pam.indexOf('ENDHDR\n') + 7).toString();
  const [width, height, depth] = [...header.matchAll(/(?:WIDTH|HEIGHT|DEPTH) (\d+)/g)].map(m => +m[1]);
  assert.equal(depth, 4);
  const pixels = pam.subarray(header.length);
  assert.equal(pixels.length, width * height * depth);
  return { pam, pixels, width, height };
}

async function screen(page, { face, w, h }) {
  const url = face.startsWith('book-') ? 'data:image/webp;base64,' +
    readFileSync('motion/cinema/faces/' + face + '.webp').toString('base64') : '';
  const bytes = await page.evaluate(async ({ url, face, w, h }) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    if (url) {
      const image = new Image();
      image.src = url;
      await image.decode();
      // Same perpendicular panel projection as motion/cinema/displays.js.
      const ratio = 278.202 / Math.hypot(163.726, 59.823);
      const width = image.width * .88 * .994;
      const sw = Math.min(width, width / ratio * w / h), sh = sw * h / w;
      ctx.drawImage(image, (image.width - sw) / 2, image.height * .38 - sh / 2, sw, sh, 0, 0, w, h);
    } else if (face === 'wpCoast') {
      ctx.drawImage(window.MAC_WALLPAPERS.paint(face, 3*w, 3*h), 0, 0, w, h);
    } else {
      ctx.drawImage(window.MAC_WALLPAPERS.hello(face, 3*w, 3*h), 0, 0, w, h);
    }
    const data = ctx.getImageData(0, 0, w, h).data;
    let result = '';
    for (let i = 0; i < data.length; i += 16384)
      result += String.fromCharCode(...data.subarray(i, i + 16384));
    return btoa(result);
  }, { url, face, w, h });
  return Buffer.from(bytes, 'base64');
}

function fill({ width, height, pixels }, art, id, { x, y, w, h, face }) {
  const old = Buffer.from(pixels);
  assert(x > 0 && y > 0 && x + w < width && y + h < height, id);
  const offset = (u, v) => 4 * ((y + v) * width + x + u);
  const peak = (u, v) => {
    const i = offset(u, v);
    return Math.max(old[i], old[i+1], old[i+2]);
  };
  // The common blue desktop was printed under the very same black glass,
  // corner radii and camera notches. Measure coverage in its antialiased
  // border against nearby lit blue pixels. Never paint a synthetic notch.
  const notch = face.startsWith('book-');
  const laptop = notch || face === 'wpCoast';
  const pad = w > 650 ? 6 : 3;
  const safe = Math.round(h * .05);
  let changes = 0;
  for (let v = 0; v < h; ++v) for (let u = 0; u < w; ++u) {
    const i = offset(u, v), j = 4 * (u + w * v);
    assert(old[i+3] >= 254 && art[j+3] === 255, id);
    if (old[i+3] !== 255) continue; // Fractional corner on the Mac row
    const edge = Math.min(u, w-1-u);
    const center = Math.abs(u - w/2);
    if (notch && v <= h * .022 && center < w * .041) continue;
    const cut = v <= safe && ((notch && center < w * .08) || edge < safe);
    let coverage = 1;
    if (laptop && (cut || edge < pad || v < pad || v >= h-pad)) {
      const light = peak(u, v);
      if (light <= 20) continue;
      const ref = peak(Math.min(w-pad-1, Math.max(pad, u)), Math.min(h-pad-1, Math.max(safe, v)));
      coverage = Math.min(1, (light - 12) / Math.max(1, ref - 18));
    }
    for (let k = 0; k < 3; ++k)
      pixels[i+k] = Math.round(coverage * art[j+k] + (1 - coverage) * 3);
    changes++;
  }
  assert(changes > w*h*.94, id + ' unlit');
}

async function composite(page, source, id, frames) {
  const image = decode(source);
  const { pam, pixels, width } = image;
  const old = Buffer.from(pixels);
  for (const frame of frames) fill(image, await screen(page, frame), id, frame);
  const result = execFileSync('cwebp', ['-quiet', '-lossless', '-exact', '-m', '5', '-o', '-', '--', '-'], { input: pam, maxBuffer: 8 << 20 });
  const saved = decode(result);
  assert(saved.pixels.equals(pixels), id + ' WebP round trip');
  for (let i = 0; i < old.length; i += 4) {
    assert.equal(old[i+3], saved.pixels[i+3], id + ' alpha');
    if (old[i] === pixels[i] && old[i+1] === pixels[i+1] && old[i+2] === pixels[i+2]) continue;
    const u = (i/4) % width, v = Math.floor(i/4 / width);
    const frame = frames.find(({ x, y, w, h }) => u >= x && u < x+w && v >= y && v < y+h);
    assert(frame, id + ' bezel');
    if (frame.face.startsWith('book-'))
      assert(v-frame.y > frame.h*.02 || Math.abs(u-frame.x-frame.w/2) > frame.w*.04, id + ' notch');
  }
  return result;
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.evaluate(() => { window.GROUNDS = { register() {} }; });
  await page.addScriptTag({ path: 'mac-wallpapers.js' });
  if (preview) mkdirSync(preview, { recursive: true });
  const results = [];
  for (const [id, frames] of jobs) {
    const file = 'assets/cutouts/qs-' + id + '.webp';
    const source = execFileSync('git', ['show', originals + ':' + file]);
    const data = await composite(page, source, id, frames);
    if (check) assert(readFileSync(file).equals(data), file + ' is out of date');
    if (preview) writeFileSync(resolve(preview, 'qs-' + id + '.webp'), data);
    results.push({ file, source, data });
  }
  if (write) {
    for (const { file, source, data } of results) {
      const current = readFileSync(file);
      assert(current.equals(source) || current.equals(data), file + ' already changed');
    }
    for (const { file, data } of results) writeFileSync(file, data);
  }
  console.log((write ? 'Wrote ' : check ? 'Verified ' : 'Previewed ') + results.length + ' Mac cutouts');
} finally {
  await browser.close();
}
