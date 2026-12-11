#!/usr/bin/env node
/* THE VIDEO MAKER'S PHONE BACKS, RENDERED FROM APPLE'S OWN 3D MODELS (2026-12-10).

   The owner: "do we have 3d renders of all?", "can we make that", asked which kind: "Apple's own 3D models",
   "start with theirs then remake in ours", "or use theirs directly if we can". The engine lays its iPhones out
   from straight-on backs (motion/phones/<id>.webp, 900 tall, trimmed to the device, a side button standing
   proud of the rail left in), and turns each into a slab of its model's depth. Most of the 13 to 16 backs were
   painted (index.json repaint: one back photograph painted in each finish with the generation's camera set in);
   these are the real devices, each finish Apple's own, every one in the same studio light, so a set still reads
   as one family (the owner, 2026-10-13: "unify styling for maximum similarity and so they look recognizable").

   spec/apple-phones.json says, per phone id: the model file (in an iCloud Drive folder, never in the
   repository), the turn that shows its back, the node to leave out where a file holds two sizes, the finish
   where it holds several, and the light. Each back is rendered at 1800 by scripts/render_usdz.swift with no
   perspective, cut to the device's outline, its straight sides set on whole pixels (snapRails), and written as
   WebP 900 tall (about 12 KB, as the painted ones).

   Writing into motion/phones also updates index.json: the picture's width and height, repaint false, source
   "apple-ar". A phone already listed keeps its metal (the side colour, measured on its back's rim when it was
   first made; RAIL in motion/engine.js wins for the 17 and 18 Pro); a new one gets its rim measured here.

   A phone the spec holds (hold.ids, with its reason) is never baked.

   usage: node scripts/bake_apple_phones.mjs [--out <dir>] [--only id,id] [--skip id,id]
          (--out: anywhere but motion/phones writes the pictures alone, for review; the index is not touched) */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync, unlinkSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';

const ROOT = new URL('../', import.meta.url).pathname;
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SPEC = JSON.parse(readFileSync(ROOT + 'spec/apple-phones.json', 'utf8'));
const MODELS = SPEC.models.replace(/^~/, homedir());
const OUT = arg('--out') ? arg('--out').replace(/\/$/, '') : ROOT + 'motion/phones';
const INTO_ENGINE = OUT === ROOT + 'motion/phones';
const only = new Set((arg('--only') || '').split(',').filter(Boolean));
// held: backs the engine keeps as they are (spec hold, with its reason), and any named with --skip
const skip = new Set([...((SPEC.hold && SPEC.hold.ids) || []), ...(arg('--skip') || '').split(',').filter(Boolean)]);
mkdirSync(OUT, { recursive: true });

// the renderer, built once (Swift, SceneKit): rebuilt when its source is newer than the build
const TMP = mkdtempSync(join(tmpdir(), 'apple-phones-')), BIN = join(tmpdir(), 'render_usdz');
if (!existsSync(BIN) || statSync(BIN).mtimeMs < statSync(ROOT + 'scripts/render_usdz.swift').mtimeMs)
  execFileSync('swiftc', ['-O', ROOT + 'scripts/render_usdz.swift', '-o', BIN], { stdio: 'inherit' });

/** a WebP's width and height (VP8X, VP8L or VP8 header) */
function webpSize(f) {
  const b = readFileSync(f), kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
/** the rim's colour seen from the back: the median of a thin band just inside the outline, both sides, the
 *  middle half of the height (where no camera or button is) */
function rimOf(f) {
  const pam = execFileSync('dwebp', ['-quiet', '-pam', f, '-o', '-'], { maxBuffer: 1 << 26 });
  const head = pam.toString('latin1', 0, 200), W = +/WIDTH (\d+)/.exec(head)[1], H = +/HEIGHT (\d+)/.exec(head)[1];
  const at = pam.indexOf('ENDHDR\n') + 7, px = (x, y) => at + (y * W + x) * 4, rs = [], gs = [], bs = [];
  for (let y = Math.round(H * .3); y < H * .7; y += 3) {
    let l = 0; while (l < W && pam[px(l, y) + 3] < 200) l++;
    let r = W - 1; while (r > 0 && pam[px(r, y) + 3] < 200) r--;
    for (const x of [l + 1, l + 2, r - 1, r - 2]) { const i = px(x, y); rs.push(pam[i]); gs.push(pam[i + 1]); bs.push(pam[i + 2]); }
  }
  const med = v => v.sort((a, b) => a - b)[v.length >> 1];
  return '#' + [rs, gs, bs].map(v => med(v).toString(16).padStart(2, '0')).join('');
}

/** The straight sides set on whole pixels (2026-12-10). A render's rail falls between pixels, so its outer
 *  column is part see-through; the engine draws a turned phone's side band under the picture and hands over
 *  to the bare picture as it comes flat, and on a dark finish that column then flashed the ground through, a
 *  1 px line the height of the phone (scripts/motion_phone_check.mjs: 309 px in one step on a 12 mini in
 *  Black). The photographed backs end in an opaque column. Here each straight run of each side (the rows or
 *  columns whose first solid pixel is the side's own) is made solid from that pixel in and clear outside it;
 *  the rounded corners and the buttons keep their soft edges. */
function snapRails(buf) {
  const head = buf.toString('latin1', 0, 200), W = +/WIDTH (\d+)/.exec(head)[1], H = +/HEIGHT (\d+)/.exec(head)[1];
  const at = buf.indexOf('ENDHDR\n') + 7, A = (x, y) => at + (y * W + x) * 4 + 3;
  // along one axis: n lines, each of length m; first(line) the first solid (>=128) pixel from that side
  const side = (n, m, idx) => {
    const firsts = []; for (let k = 0; k < n; k++) { let i = 0; while (i < m && buf[idx(k, i)] < 128) i++; firsts.push(i); }
    // the side's own position: the commonest first pixel (a middle value was pulled a pixel off where a button
    // and the US models' mmWave window both stand proud on one side, the 14 Pro Max's, and most rows went unsnapped)
    const tally = new Map(); for (const f of firsts.slice(Math.round(n * .15), Math.round(n * .85))) tally.set(f, (tally.get(f) || 0) + 1);
    const e = [...tally].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
    for (let k = 0; k < n; k++) if (firsts[k] === e) { for (let i = 0; i < e; i++) buf[idx(k, i)] = 0; buf[idx(k, e)] = 255; }
  };
  side(H, W, (y, i) => A(i, y)); side(H, W, (y, i) => A(W - 1 - i, y));        // left and right sides, row by row
  side(W, H, (x, i) => A(x, i)); side(W, H, (x, i) => A(x, H - 1 - i));        // top and bottom, column by column
  return buf;
}

const made = [];
for (const P of SPEC.phones) {
  if ((only.size && !only.has(P.id)) || skip.has(P.id)) continue;
  const src = join(MODELS, P.file); if (!existsSync(src)) { console.warn('no model file:', P.file); continue; }
  const opts = ['--ortho', '--trim', ...SPEC.light, ...(P.drop ? ['--drop=' + P.drop] : []), ...(P.variant ? ['--finish=' + P.variant] : [])];
  execFileSync(BIN, [src, join(TMP, P.id), '1800', `back:${P.yaw}:0:0`, ...opts], { stdio: ['ignore', 'ignore', 'ignore'] });
  const png = join(TMP, P.id + '-back.png'), out = join(OUT, P.id + '.webp');
  // 900 tall without loss, the sides snapped, then one lossy pass (about 12 KB, as the painted backs)
  const flat = join(TMP, P.id + '.webp'), pam = join(TMP, P.id + '.pam');
  execFileSync('cwebp', ['-quiet', '-lossless', '-exact', '-resize', '0', '900', png, '-o', flat]);
  writeFileSync(pam, snapRails(execFileSync('dwebp', ['-quiet', '-pam', flat, '-o', '-'], { maxBuffer: 1 << 26 })));
  execFileSync('cwebp', ['-quiet', '-q', '90', '-alpha_q', '100', '-m', '6', pam, '-o', out]);
  for (const f of [png, flat, pam]) unlinkSync(f);
  const [w, h] = webpSize(out);
  made.push({ ...P, w, h });
  console.log(`${P.id.padEnd(26)} ${w}x${h}  ${(statSync(out).size / 1024).toFixed(1)} KB`);
}

if (INTO_ENGINE && made.length) {
  const file = ROOT + 'motion/phones/index.json', idx = JSON.parse(readFileSync(file, 'utf8'));
  for (const m of made) {
    const e = idx.phones.find(p => p.id === m.id);
    if (e) Object.assign(e, { w: m.w, h: m.h, repaint: false, source: 'apple-ar' });
    else idx.phones.push({ id: m.id, model: m.model, finish: m.finish, metal: rimOf(join(OUT, m.id + '.webp')), w: m.w, h: m.h, repaint: false, ok: true, source: 'apple-ar' });
  }
  writeFileSync(file, JSON.stringify(idx, null, 1) + '\n');
  console.log(`motion/phones/index.json: ${idx.phones.filter(p => p.source === 'apple-ar').length} of ${idx.phones.length} backs now from Apple's models`);
}
console.log(`${made.length} backs into ${OUT}`);
