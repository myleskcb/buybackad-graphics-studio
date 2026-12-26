#!/usr/bin/env node
/* THE PHONES' 3D TURN (DESIGN-LAW 201): each best-selling phone in the videos turned from Apple's own 3D
   model instead of the drawn slab, once it turns away from its photograph.

   The owner, 2026-12-10, asking for "the highest quality videos", chose "3D phones", then "best sellers"
   first. A turning phone was a slab: the photograph of its back on a box, the sides painted, the screen
   black, the camera bump flat on the back. Apple publishes a "View in AR" model of each phone (the model
   files live in iCloud Drive, never in this repository); this renders one at every
   STEP degrees of turn on the Mac, matches its colour to the phone's photograph, and writes the pictures the
   engine turns through (motion/engine.js TURN3D, loaded by turn3dReady before a video is drawn):

     motion/turn3d/<phone id>/000.webp ... one picture per STEP degrees of yaw, 0 the screen to the lens,
                                           180 the back; every picture the same box, centred on the body,
                                           so the turn's axis is the picture's centre
     motion/turn3d.json                   { step, phones: { <id>: { n, hDev, w, h, rev, gains, ... } } }
                                           hDev: the body's height, back on, in the pictures' pixels; rev:
                                           the pictures' hash, linked as ?v=rev (they are held 30 days,
                                           _headers), the manifest kept outside their folder so it is not

   How a picture is made: rendered at twice the size and taken down (the lenses and the edges crisp), in a
   softer room than the stills' (--env 1.6, --room 0.2: a strong room greys a coloured metal), then each
   channel scaled so the back's lower glass averages what the photograph's does (Apple's models are paler
   and greyer than the phones' photographs: the 16 Pro Max Desert rendered #c1b1a6 against #af957d). The
   engine still draws the photograph where the back faces the lens (it is sharper than any render).

   usage:  node scripts/build_turn3d.mjs [id ...]          (all of PHONES when none is named)
     RENDER_USDZ=<binary>  the renderer, compiled from scripts/render_usdz.swift (swiftc -O ... -o <binary>);
                           without it the script compiles scripts/render_usdz.swift itself
     MODELS=<dir>          the model folder (default: iCloud Drive webuy-3d-models)
     CHECK=<dir>           also writes a sheet per phone to look at: the photograph, the matched back and
                           eight turns (default .render/turn3d-check)
   Needs ffmpeg and cwebp. */
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

import {models, catalogId} from '../motion/cinema/models.js';
const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'motion/turn3d');
const MODELS = process.env.MODELS || join(homedir(), 'Library/Mobile Documents/com~apple~CloudDocs/webuy-3d-models');
const CHECK = process.env.CHECK ?? join(ROOT, '.render/turn3d-check');
const STEP = 3, RENDER = 2120, SIZE = 1060, ENV = 1.6, ROOM = 0.2;

/* The best sellers (the owner, 2026-11-22: the 16 Pro Max sells most, push the 17 Pro Max,
   the 18 Pro Max comes up), in every finish a model exists in. The 17 Pro's file is Cosmic Orange only (no
   finishes in it), so use --pro17 and PRO17_PANELS for the two extra finishes. Two-size files hold the Pro beside the Pro
   Max: `drop` leaves the other size out. */
// 2022 and 2023 files open on the cameras. Turn them round before
// sampling the glass or the screen gets treated as the back.
const PHONES = {
  '15-pro-black': { yaw: 180, method: 4, model: 'iphone-15-pro/2023/iphone_15_pro_black_titanium_5G.usdz' },
  '15-pro-blue': { yaw: 180, method: 4, model: 'iphone-15-pro/2023/iphone_15_pro_blue_titanium_5G.usdz' },
  '15-pro-natural': { yaw: 180, method: 4, model: 'iphone-15-pro/2023/iphone_15_pro_natural_titanium_5G.usdz' },
  '15-pro-white': { yaw: 180, method: 4, model: 'iphone-15-pro/2023/iphone_15_pro_white_titanium_5G.usdz' },
  '16-pro-black': { model: 'iphone-16-pro/2024/iphone-16-pro-no-sim-black-titanium.usdz' },
  '16-pro-desert': { model: 'iphone-16-pro/2024/iphone-16-pro-no-sim-desert-titanium.usdz' },
  '16-pro-natural': { model: 'iphone-16-pro/2024/iphone-16-pro-no-sim-natural-titanium.usdz' },
  '16-pro-white': { model: 'iphone-16-pro/2024/iphone-16-pro-no-sim-white-titanium.usdz' },
  '14-pro-max-black': { yaw: 180, method: 4, model: 'iphone-14-pro/2022/iphone_14_pro_max_space_black_5G.usdz' },
  '14-pro-max-gold': { yaw: 180, method: 4, model: 'iphone-14-pro/2022/iphone_14_pro_max_gold_5G.usdz' },
  '14-pro-max-purple': { yaw: 180, method: 4, model: 'iphone-14-pro/2022/iphone_14_pro_max_deep_purple_5G.usdz' },
  '14-pro-max-silver': { yaw: 180, method: 4, model: 'iphone-14-pro/2022/iphone_14_pro_max_silver_5G.usdz' },
  '15-pro-max-black': { yaw: 180, method: 4, model: 'iphone-15-pro/2023/iphone_15_pro_max_black_titanium_5G.usdz' },
  '15-pro-max-blue': { yaw: 180, method: 4, model: 'iphone-15-pro/2023/iphone_15_pro_max_blue_titanium_5G.usdz' },
  '15-pro-max-natural': { yaw: 180, method: 4, model: 'iphone-15-pro/2023/iphone_15_pro_max_natural_titanium_5G.usdz' },
  '15-pro-max-white': { yaw: 180, method: 4, model: 'iphone-15-pro/2023/iphone_15_pro_max_white_titanium_5G.usdz' },
  '16-pro-max-black': { model: 'iphone-16-pro/2024/iphone-16-pro-max-no-sim-black-titanium.usdz' },
  '16-pro-max-desert': { model: 'iphone-16-pro/2024/iphone-16-pro-max-no-sim-desert-titanium.usdz' },
  '16-pro-max-natural': { model: 'iphone-16-pro/2024/iphone-16-pro-max-no-sim-natural-titanium.usdz' },
  '16-pro-max-white': { model: 'iphone-16-pro/2024/iphone-16-pro-max-no-sim-white-titanium.usdz' },
  ...Object.fromEntries(['17-pro','17-pro-max'].flatMap(body=>
    ['cosmic-orange','deep-blue','silver'].map(color=>[body+'-'+color,{
      model:'iphone-17-pro/2025/iphone-17-pro-e-sim.usdz',
      drop:body==='17-pro'?'jqrLJsSCRSFSMip':'RQNEPvSqUMnJxkk',
      yaw:body==='17-pro'?180:0,
      panel:color==='cosmic-orange'?null:color
    }]))),
  ...Object.fromEntries(['iphone-16','iphone-16-plus'].flatMap(body=>
    models[body].map(color=>[catalogId(body+'-'+color),{
      model:'iphone-16/2024/'+body+'-'+color+'-no-sim.usdz',method:4,box:[460,950]
    }]))),
  ...Object.fromEntries(['iphone-17','iphone-air'].flatMap(body=>
    models[body].map(color=>[catalogId(body+'-'+color),{
      model:body+'/2025/'+body+'-e-sim.usdz',yaw:body==='iphone-air'?90:0,
      phone25:body+'-'+color,method:4
    }]))),
  '18-pro-max-burgundy': { model: 'iphone-18-pro/2026/iphone-18-pro-e-sim.usdz', drop: 'UBGArkKGrAMRRnj', finish: 'Burgundy' },
  '18-pro-max-glacier': { model: 'iphone-18-pro/2026/iphone-18-pro-e-sim.usdz', drop: 'UBGArkKGrAMRRnj', finish: 'Glacier' },
  '18-pro-max-silver': { model: 'iphone-18-pro/2026/iphone-18-pro-e-sim.usdz', drop: 'UBGArkKGrAMRRnj', finish: 'Silver' },
};

const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28, ...opts });
const ff = args => run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

function renderer() {
  if (process.env.RENDER_USDZ) return process.env.RENDER_USDZ;
  const src = join(ROOT, 'scripts/render_usdz.swift');
  if (!existsSync(src)) throw new Error('No renderer: set RENDER_USDZ or restore scripts/render_usdz.swift');
  const bin = join(tmpdir(), 'render_usdz-turn3d');
  run('swiftc', ['-O', src, '-o', bin]);
  return bin;
}

/** The box round everything not see-through, [x1, x2, y1, y2], over one picture or a glob of them. */
function boxOf(log) {
  let b = null;
  for (const m of log.matchAll(/x1:(\d+) x2:(\d+) y1:(\d+) y2:(\d+)/g)) {
    const [x1, x2, y1, y2] = m.slice(1).map(Number);
    b = b ? [Math.min(b[0], x1), Math.max(b[1], x2), Math.min(b[2], y1), Math.max(b[3], y2)] : [x1, x2, y1, y2];
  }
  if (!b) throw new Error('nothing drawn');
  return b;
}
function box(input, glob = false) {
  // ffmpeg writes the bbox lines on stderr
  const out = execFileSync('sh', ['-c', `ffmpeg -hide_banner ${glob ? "-pattern_type glob" : ""} -i '${input}' -vf alphaextract,bbox=min_val=4 -f null - 2>&1`], { encoding: 'utf8', maxBuffer: 1 << 26 });
  return boxOf(out);
}
/** The mean colour (sRGB, 0..255) of a box of a picture: the lower glass of a back, below the logo. */
function meanOf(file, b) {
  const w = b[1] - b[0] + 1, h = b[3] - b[2] + 1;
  const crop = [Math.round(b[0] + .15 * w), Math.round(b[2] + .70 * h), Math.round(.70 * w), Math.round(.23 * h)];
  const raw = run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', file, '-vf', `crop=${crop[2]}:${crop[3]}:${crop[0]}:${crop[1]},format=rgb24,scale=1:1:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  return [raw[0], raw[1], raw[2]];
}
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');

const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PHONES);
const panels = process.env.PRO17_PANELS || join(ROOT, 'scratch_seventeen', 'panels');
const panels25 = process.env.PHONE25_PANELS || join(ROOT,'scratch_air17','panels');
for (const id of want) {
  const phone = PHONES[id]?.phone25;
  if (phone && !existsSync(join(panels25, phone+'.jpg'))) {
    throw Error('Missing '+phone+'.jpg. Set PHONE25_PANELS to the private 17 and Air panel folder.');
  }
  const panel = PHONES[id]?.panel;
  if (panel && !existsSync(join(panels, panel + '.jpg'))) {
    throw Error('Missing ' + panel + '.jpg. Set PRO17_PANELS to the private 17 Pro panel folder first.');
  }
}
const bin = renderer();
const manifestFile = join(ROOT, 'motion/turn3d.json');
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : { step: STEP, phones: {} };
manifest.step = STEP;

for (const id of want) {
  const spec = PHONES[id];
  if (!spec) { console.log(`${id}: not one of PHONES`); continue; }
  const t0 = Date.now(), tmp = mkdtempSync(join(tmpdir(), 'turn3d-' + id + '-'));
  const n = Math.round(360 / STEP), yaws = Array.from({ length: n }, (_, i) => i * STEP);
  run(bin, [join(MODELS, spec.model), join(tmp, 'f'), String(RENDER), ...yaws.map(y => `y${String(y).padStart(3, '0')}:${(y + (spec.yaw || 0)) % 360}:0:0`),
    `--env=${ENV}`, `--room=${ROOM}`, ...(spec.drop ? [`--drop=${spec.drop}`] : []), ...(spec.finish ? [`--finish=${spec.finish}`] : []),
    ...(spec.phone25 ? ["--phone25="+spec.phone25,"--panel="+join(panels25,spec.phone25+".jpg")] : []),
    ...(spec.panel ? ["--pro17="+spec.panel,"--panel="+join(panels,spec.panel+".jpg")] : [])]);
  // the back, taken down, against the photograph: the gains that bring its glass to the photograph's colour
  const back = join(tmp, 'back.png');
  ff(['-i', join(tmp, 'f-y180.png'), '-vf', `scale=${SIZE}:${SIZE}:flags=lanczos`, back]);
  const bb = box(back), photo = join(ROOT, 'motion/phones', id + '.webp'), pb = box(photo);
  const r = meanOf(back, bb), p = meanOf(photo, pb);
  const gains = r.map((v, i) => Math.max(.4, Math.min(2, p[i] / Math.max(1, v))));
  // every turn, taken down and matched
  mkdirSync(join(tmp, 'g'), { recursive: true });
  const lut = `lutrgb=r='clipval*${gains[0].toFixed(4)}':g='clipval*${gains[1].toFixed(4)}':b='clipval*${gains[2].toFixed(4)}':a='val'`;
  ff(['-framerate', '30', '-pattern_type', 'glob', '-i', join(tmp, 'f-y*.png'), '-vf', `format=rgba,scale=${SIZE}:${SIZE}:flags=lanczos,${lut}`, '-start_number', '0', join(tmp, 'g', '%03d.png')]);
  // one box for every turn, centred on the turn's axis (half way between the back's middle and the
  // screen's: a half turn about it carries one onto the other) and the body's middle up and down
  const all = box(join(tmp, 'g', '*.png'), true), front = box(join(tmp, 'g', '000.png'));
  const bc = (bb[0] + bb[1] + 1) / 2, fc = (front[0] + front[1] + 1) / 2, ax = (bc + fc) / 2, swing = bc - ax, cy = (bb[2] + bb[3] + 1) / 2;
  if (Math.abs(swing) > 1.5) console.log(`${id}: the body's middle is ${swing.toFixed(1)} px off the turn's axis: it would swing as it turns`);
  const hw = Math.ceil(Math.max(ax - all[0], all[1] + 1 - ax)) + 2, hh = Math.ceil(Math.max(cy - all[2], all[3] + 1 - cy)) + 2;
  // Give the paired viewer matching margins. Both phones share the same turn axis.
  if (spec.box && (2*hw>spec.box[0] || 2*hh>spec.box[1])) throw Error(id+" exceeds the comparison frame");
  const [cw,ch]=spec.box || [2*hw,2*hh];
  const crop = [Math.round(ax - cw/2), Math.round(cy - ch/2), cw, ch];
  if (crop[0] < 0 || crop[1] < 0 || crop[0] + crop[2] > SIZE || crop[1] + crop[3] > SIZE) throw new Error(`${id}: the turn does not fit the render (${crop})`);
  const dir = join(OUT, id); mkdirSync(dir, { recursive: true });
  const pack = promisify(execFile), names = Array.from({ length: n }, (_, i) => String(i).padStart(3, '0'));
  for (let k = 0; k < n; k += 8) await Promise.all(names.slice(k, k + 8).map(name =>
    pack('cwebp', ['-quiet', '-q', '90', '-alpha_q', '100', '-m', String(spec.method ?? 6), '-crop', ...crop.map(String), join(tmp, 'g', name + '.png'), '-o', join(dir, name + '.webp')])));
  let bytes = 0; const sum = createHash('sha1');
  for (const name of names) { const b = readFileSync(join(dir, name + '.webp')); bytes += b.length; sum.update(b); }
  const rev = sum.digest('hex').slice(0, 10);
  manifest.phones[id] = { n, hDev: bb[3] - bb[2] + 1, w: crop[2], h: crop[3], rev, gains: gains.map(g => +g.toFixed(4)), model: spec.model.split('/').pop(), ...(spec.finish ? { finish: spec.finish } : {}), ...(spec.yaw ? { yaw: spec.yaw } : {}),
    render: hex(r), photo: hex(p), swing: +swing.toFixed(1), bytes };
  writeFileSync(manifestFile, JSON.stringify(manifest, null, 1) + '\n');
  if (CHECK) {
    // the photograph beside the matched back, the bodies the same height, then eight turns, on grey
    mkdirSync(CHECK, { recursive: true });
    const H = 560, Hr = Math.round(H * crop[3] / (bb[3] - bb[2] + 1)), sel = [180, 0, 30, 45, 60, 90, 120, 150, 210].map(d => Math.round(d / STEP));
    const ins = [photo, ...sel.map(k => join(dir, String(k).padStart(3, '0') + '.webp'))];
    const parts = ins.map((_, k) => `[${k}:v]scale=-1:${k ? Hr : H},format=rgba[s${k}];color=c=0xdcdcdc:s=16x16[c${k}];[c${k}][s${k}]scale2ref[b${k}][t${k}];[b${k}][t${k}]overlay,format=rgb24,pad=iw+12:${Hr}:6:(oh-ih)/2:0xdcdcdc[f${k}]`);
    ff([...ins.flatMap(f => ['-i', f]), '-filter_complex', parts.join(';') + ';' + ins.map((_, k) => `[f${k}]`).join('') + `hstack=inputs=${ins.length}`, '-frames:v', '1', join(CHECK, id + '.png')]);
  }
  rmSync(tmp, { recursive: true, force: true });
  console.log(`${id.padEnd(26)} ${n} turns, ${(bytes / 1e6).toFixed(2)} MB, box ${crop[2]}x${crop[3]}, back ${bb[3] - bb[2] + 1} px tall, body ${swing.toFixed(1)} px off the axis; render ${hex(r)} → photo ${hex(p)} (gains ${gains.map(g => g.toFixed(2)).join(' ')}) · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
