#!/usr/bin/env node
/* A 3D PHONE'S MEASURES, READ OFF ITS PICTURES: HOW TALL ITS BACK IS, WHERE ITS DISPLAY IS, AND WHAT INK ITS
   LOCK SCREEN TAKES (DESIGN-LAW 204).

   The owner, 2026-12-16, shown a video whose 3D phones landed face up on Apple's wallpaper and nothing
   else: "time and other details?". A turned phone's screen side is the model's own (rule 201): Apple's
   wallpaper, its frame and island, no clock. The engine draws the lock screen's details over it (the
   status bar, the date over the clock, the flashlight and the camera, the home bar: engine.js
   drawLockFace, the same drawing as the full ad's lock screens), in the render's perspective, so it needs
   to know where each render's display is and which ink reads on its wallpaper.

   For each phone in motion/turn3d.json, read off its back square on (the middle picture):
     hDev   the body's height, as the engine scales a turn to its phone (drawTurn3d: h / hDev): where its
            outline stands at half cover, top and foot. The build counted every pixel the soft edge touched
            (903 px on a 16 Pro Max against 898.8), and every turn was drawn half a percent small, a soft
            double edge where it crosses into the back picture (2 px on a phone 400 px tall).
     pivot  how far the body's middle stands off the turn's axis side on (the mean of the quarter and three
            quarter turns): Apple's models turn about a point 2.3 to 2.6 mm off the body's middle in depth,
            12.4 to 14.1 px here, so a turning phone swayed that far sideways and landed off its back
            picture; the engine draws it back onto its middle (drawTurn3d)
     grow   (front - back) / (front + back), the front's height against the back's: the same offset brings the
            screen nearer the lens than the back, 0.55% larger; the engine draws every turn at the back's size
   and off its square-on front (000.webp):
     rect   the display, [left, top, right, bottom] in the pictures' pixels from their centre (the turn's
            axis): the body's outline where it is straight (the middle of its sides, the middle of its top and
            foot), inset by Apple's own bezel, the body's size less the display's (2868 x 1320 at 460 ppi on
            these). Measured by eye against the renders: 13 px across and 12 down on a 16 Pro Max, 14 and 13
            on a 17 or 18 Pro Max, within a pixel of the spec.
     pts    the display's width in iOS points (440 on a Pro Max), so the status bar keeps iOS's own sizes
     ink, deep, footY
            as fullad.js lockScreen reads them off its own wallpaper: white over a deep top, else a deep tone
            of the wallpaper's own colour; the foot's luminance for the glass circles there. White only where
            it stands 2:1 off the wallpaper (Y under .45): lockScreen keeps it up to .68 on the card's own
            colours (the owner's gold, orange and mid blue), but Apple's Silver and Glacier wallpapers, Y .67
            and .52, read 1.5:1 and 1.8:1 under it, and iOS tints a clock on a light wallpaper

   usage:  node scripts/turn3d_screens.mjs [id ...]      (every phone in turn3d.json when none is named)
           node scripts/turn3d_screens.mjs --check       (exit 1 if a phone has no screen, or a stale one)
   Needs ffmpeg. scripts/build_turn3d.mjs runs it after a build. */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const MANIFEST = join(ROOT, 'motion/turn3d.json');

// Apple's published body (width, height) and display (pixels across, down, ppi), by the phone's model
const MODELS = {
  '16-pro-max': { body: [77.6, 163.0], display: [1320, 2868, 460] },
  '17-pro-max': { body: [78.0, 163.4], display: [1320, 2868, 460] },
  '18-pro-max': { body: [78.0, 163.4], display: [1320, 2868, 460] },
};
const modelOf = id => MODELS[Object.keys(MODELS).find(k => id.startsWith(k + '-'))];

const lin8 = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
const toLin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
function oklch([r, g, b]) {
  const [R, G, B] = [r, g, b].map(toLin);
  const l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B),
    s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
  const L = .2104542553 * l + .7936177850 * m - .0040720468 * s, A = 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s,
    Bb = .0259040371 * l + .7827717662 * m - .8086757660 * s;
  return { L, C: Math.hypot(A, Bb), h: (Math.atan2(Bb, A) * 180 / Math.PI + 360) % 360 };
}

const alphaOf = (file, W, H) => {
  const px = execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 26 });
  if (px.length !== W * H * 4) throw new Error(`${file} is not ${W}x${H}`);
  return (x, y) => px[(y * W + x) * 4 + 3] / 255;
};
// where a line of pixels starts and ends at half cover: the uncovered share of every pixel before the first full one
const span = (n, a) => { let s = 0, e = 0;
  for (let i = 0; i < n && a(i) < .99; i++) s += 1 - a(i);
  for (let i = n - 1; i >= 0 && a(i) < .99; i--) e += 1 - a(i);
  return [s, n - e]; };
const frame = (id, k) => join(ROOT, 'motion/turn3d', id, String(k).padStart(3, '0') + '.webp');
/** One phone's measures: its back's height (hDev), the body off the axis (pivot), the front's growth, its screen. */
export async function measure(id, m) {
  const W = m.w, H = m.h, r1 = v => Math.round(v * 10) / 10;
  const height = k => { const A = alphaOf(frame(id, k), W, H), [t, b] = span(H, y => A(Math.floor(W / 2), y)); return b - t; };
  // side on, the body's middle across five rows clear of the camera and the buttons, from the picture's middle
  const middle = k => { const A = alphaOf(frame(id, k), W, H);
    const rows = [.45, .55, .65, .75, .85].map(f => { const [l, r] = span(W, x => A(x, Math.floor(H * f))); return (l + r) / 2 - W / 2; });
    return rows.reduce((a, b) => a + b, 0) / rows.length; };
  const back = height(Math.round(m.n / 2)), front = height(0);
  return { hDev: r1(back), pivot: r1((middle(Math.round(m.n / 4)) - middle(Math.round(3 * m.n / 4))) / 2),
    grow: Math.round((front - back) / (front + back) * 1e5) / 1e5, screen: await screenOf(id, m) };
}
/** One phone's screen, measured off its front. */
export async function screenOf(id, m) {
  const { okHex } = await import(join(ROOT, 'motion/decor.js'));
  const spec = modelOf(id);
  if (!spec) throw new Error(`${id}: no display size for its model (MODELS)`);
  const W = m.w, H = m.h, px = execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', join(ROOT, 'motion/turn3d', id, '000.webp'),
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 26 });
  if (px.length !== W * H * 4) throw new Error(`${id}: 000.webp is not ${W}x${H}`);
  const A = (x, y) => px[(y * W + x) * 4 + 3] / 255;
  // where the outline is, to a fraction of a pixel, along a row or a column in from one end: the uncovered
  // share of every pixel before the first fully covered one (the middle of the sides, clear of the buttons)
  const inset = (n, at) => { let t = 0; for (let i = 0; i < n && at(i) < .99; i++) t += 1 - at(i); return t; };
  const ym = Math.floor(H / 2), xm = Math.floor(W / 2);
  const L = inset(W, i => A(i, ym)), R = W - inset(W, i => A(W - 1 - i, ym));
  const T = inset(H, i => A(xm, i)), B = H - inset(H, i => A(xm, H - 1 - i));
  const [bw, bh] = spec.body, [dw, dh, ppi] = spec.display, k = (B - T) / bh;
  const ix = (bw - dw / ppi * 25.4) / 2 * k, iy = (bh - dh / ppi * 25.4) / 2 * k;
  const r1 = v => Math.round(v * 10) / 10;
  const rect = [L + ix - W / 2, T + iy - H / 2, R - ix - W / 2, B - iy - H / 2].map(r1);
  // the wallpaper under the clock and under the foot, as lockScreen reads its own (luminance in linear light)
  const x0 = rect[0] + W / 2, y0 = rect[1] + H / 2, sw = rect[2] - rect[0], sh = rect[3] - rect[1];
  const mean = (u0, v0, u1, v1, f) => { let t = 0, n = 0;
    for (let y = Math.round(y0 + v0 * sh); y < Math.round(y0 + v1 * sh); y++) for (let x = Math.round(x0 + u0 * sw); x < Math.round(x0 + u1 * sw); x++) {
      const q = (y * W + x) * 4; t += f(px[q], px[q + 1], px[q + 2]); n++; }
    return t / n; };
  const Y = (r, g, b) => .2126 * lin8(r) + .7152 * lin8(g) + .0722 * lin8(b);
  const topY = mean(.15, .02, .85, .27, Y), footY = mean(0, .85, 1, .95, Y);
  const avg = [0, 1, 2].map(c => mean(0, 0, 1, 1, (...v) => v[c]));
  const W0 = oklch(avg), deep = okHex(.27, Math.min(.12, W0.C * .7), W0.h);
  return { rect, pts: dw / 3, ink: topY < .45 ? '#ffffff' : deep, deep, footY: +footY.toFixed(4), topY: +topY.toFixed(4) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2), check = args.includes('--check');
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const ids = args.filter(a => !a.startsWith('--'));
  let bad = 0;
  for (const id of ids.length ? ids : Object.keys(manifest.phones)) {
    const m = manifest.phones[id]; if (!m) { console.log(`${id}: not in turn3d.json`); bad++; continue; }
    const got = await measure(id, m), s = got.screen;
    if (check) {
      const off = Object.keys(got).filter(k => JSON.stringify(m[k]) !== JSON.stringify(got[k]));
      if (off.length) { console.log(`${id}: ${off.map(k => `${k} ${m[k] === undefined ? 'missing' : 'stale'}`).join(', ')}`); bad++; }
      continue;
    }
    Object.assign(m, got);
    const [l, t, r, b] = s.rect;
    console.log(`${id.padEnd(26)} back ${got.hDev} px tall, ${got.pivot} px off the axis side on, front ${(got.grow * 200).toFixed(2)}% larger; display ${(r - l).toFixed(1)} x ${(b - t).toFixed(1)} px (${((r - l) / (b - t)).toFixed(4)}), ink ${s.ink} over Y ${s.topY}, foot Y ${s.footY}`);
  }
  if (check) { console.log(bad ? `${bad} phone(s) need: node scripts/turn3d_screens.mjs` : 'turn3d measures: every phone\'s back and screen measured and current'); process.exit(bad ? 1 : 0); }
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n');
}
