// Smoothness audit: is a video's motion clean, or jittery, strobing or in pieces? (DESIGN-LAW 197)
//
// The owner, 2026-12-09, after the number that turned in strips: "clean up test and audit all future
// videos so we can make it cleaner smoother animation", "and less jittery frames". Measured off the
// drawn frames, never read off the timeline, in two numbers per patch of the picture (a grid of tiles,
// so a finding says where):
//
//  - jitter: what goes back to where it was on the very next frame. With a = |f(i) - f(i-1)|,
//    b = |f(i+1) - f(i)| and c = |f(i+1) - f(i-1)| (each a tile's mean, in luma levels 0-255, on the
//    picture softened to a letter stroke's size), a thing that moves on makes c as large as a and b (a
//    band of light that passes over a pixel lights it once and moves on: not jitter), and a thing that
//    shakes or flickers comes back, so c is small while a and b are not. The jitter is
//    max(0, min(a, b) - c). It counts only where the same tile comes back on at least 3 of the 5 frames
//    round it (a thing that turns round once, a headline overshooting its place and settling, comes
//    back on the one or two frames at the turn), and a finding needs jitterFrames of them one after
//    another in one place (a slam or a hit is shorter, and two hits are two, not one shake). Softened, because small text scrolling at about half its strokes'
//    spacing a frame (a ticker) comes back to the same pixels while nothing visible shakes.
//    (The first form, the anti-correlation of the two changes, counted a highlight sweeping across the
//    headline as jitter at every pixel.)
//  - choppy: a fast move the export's own moments are too few for, so a paused frame shows copies
//    where a camera would record a smear. The frame is drawn as the export draws it (motion/shutter.js:
//    moments over half the frame's time, more where it moves fast); the reference is the same shutter
//    with three times as many moments, each drawn sharp. The tile's mean absolute difference, in luma
//    levels. With `moments: 1` it measures a frame drawn at one moment (the export before 2026-12-09)
//    against a half-frame reference of SHUTTER_REF moments.
//
// The limits are measured, not chosen (scripts/motion_smooth_check.mjs, which draws them on a set of
// looks): a picture that shakes back and forth every frame (jitter 84) and a fast slide drawn at one
// moment a frame (choppy 45) fail, as every fast entrance did before the shutter (choppy 45 to 107 in
// 49 of 51 seeded ads); through the shutter the same looks measure choppy 16 at most, and a bounce or
// an elastic timed for 30 frames a second, a slam, a glitch at the hit (a fifth of a second) and a
// scrolling ticker do not count as jitter. A neon sign that caught on 14 times a second did (it now
// catches in steps of two frames and more, decor.js).

import { canvas, EXPORT_QUALITY } from "./engine.js";
import { SHUTTER, drawShuttered } from "./shutter.js";

const SHUTTER_REF = 6;      // sharp moments at least in a reference frame
export const MOTION_LIMITS = {
  jitter: 6,          // luma levels of back-and-forth in a tile (softened to a stroke's size)
  choppy: 16,         // luma levels between the frame and the frame a camera would record, in a tile
  minFrames: 3,       // frames running over the choppy limit in one place before it is a finding
  jitterFrames: 4,    // frames running of back-and-forth in one place before it is a finding: a hit is shorter
};
const TILES = 12;     // across the shorter side

/** Luma of a canvas (or anything drawImage takes) at the meter's size. */
function lumaOf(meter, src) {
  const x = meter.ctx; x.drawImage(src, 0, 0, meter.w, meter.h);
  const d = x.getImageData(0, 0, meter.w, meter.h).data, out = new Float32Array(meter.w * meter.h);
  for (let i = 0, j = 0; i < out.length; i++, j += 4) out[i] = .2126 * d[j] + .7152 * d[j + 1] + .0722 * d[j + 2];
  return out;
}

/** The luma softened to the size of a letter's stroke (two passes of a box r wide each way), for the
 *  jitter: small text scrolling past at about half its strokes' spacing a frame (a ticker) comes back
 *  to the same pixels pixel by pixel, while the shapes it makes do not; a shake, a flicker or a thing
 *  in strips moves whole shapes. */
function soften(L, w, h, r = 2) {
  const a = new Float32Array(L.length), b = new Float32Array(L.length), n = 2 * r + 1;
  for (let pass = 0; pass < 2; pass++) {
    const src = pass ? b : L;
    for (let y = 0; y < h; y++) { let acc = 0; const o = y * w;
      for (let x = -r; x <= r; x++) acc += src[o + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { a[o + x] = acc / n; acc += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let acc = 0;
      for (let y = -r; y <= r; y++) acc += a[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { b[y * w + x] = acc / n; acc += a[Math.min(h - 1, y + r + 1) * w + x] - a[Math.max(0, y - r) * w + x]; } }
  }
  return b;
}

/** Fed the frames of a video in order (and, where there are any, the moments half way between them),
 *  it keeps three frames at a small size and adds up jitter and choppiness per tile. The export feeds
 *  it the frames it is encoding, so every video is measured on what it delivers. */
export class MotionMeter {
  constructor(W, H, { px = 288, fps = 30 } = {}) {
    const k = px / Math.max(W, H);
    this.W = W; this.H = H; this.fps = fps;
    this.w = Math.max(16, Math.round(W * k)); this.h = Math.max(16, Math.round(H * k));
    const c = canvas(this.w, this.h); this.ctx = c.getContext("2d", { willReadFrequently: true });
    this.ctx.imageSmoothingQuality = "high";
    const t = Math.min(this.w, this.h) / TILES;
    this.tw = Math.max(4, Math.round(t)); this.cols = Math.ceil(this.w / this.tw); this.rows = Math.ceil(this.h / this.tw);
    this.tileOf = new Uint16Array(this.w * this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.tileOf[y * this.w + x] = Math.floor(y / this.tw) * this.cols + Math.floor(x / this.tw);
    this.area = new Float32Array(this.cols * this.rows); for (let i = 0; i < this.tileOf.length; i++) this.area[this.tileOf[i]]++;
    this.f = []; this.n = 0;
    this.jit = []; this.chop = [];               // per frame: Float32Array per tile
  }
  /** The frame at t, in order. */
  frame(src, t) {
    const raw = lumaOf(this, src), f = this.f, L = soften(raw, this.w, this.h);
    this.last = raw;
    f.push({ L, t }); if (f.length > 3) f.shift();
    if (f.length === 3) {
      const [p, c, n] = f, nt = this.area.length, A = new Float32Array(nt), B = new Float32Array(nt), Cc = new Float32Array(nt), s = new Float32Array(nt);
      for (let i = 0; i < L.length; i++) { const k = this.tileOf[i]; A[k] += Math.abs(c.L[i] - p.L[i]); B[k] += Math.abs(n.L[i] - c.L[i]); Cc[k] += Math.abs(n.L[i] - p.L[i]); }
      for (let k = 0; k < nt; k++) s[k] = Math.max(0, Math.min(A[k], B[k]) - Cc[k]) / this.area[k];
      this.jit.push({ t: c.t, s });
    }
    this.n++;
  }
  /** The reference for the last frame: call shutter(src) once per moment of its shutter, then
   *  shutterDone(t). Each moment is drawn sharp; their mean is what a camera would record. */
  shutter(src) { const L = lumaOf(this, src); if (!this.acc) { this.acc = new Float32Array(L.length); this.accN = 0; } for (let i = 0; i < L.length; i++) this.acc[i] += L[i]; this.accN++; }
  shutterDone(t) {
    if (!this.acc || !this.last) return;
    const L = this.last, R = this.acc, n = this.accN, s = new Float32Array(this.area.length);
    for (let i = 0; i < L.length; i++) s[this.tileOf[i]] += Math.abs(L[i] - R[i] / n);
    for (let k = 0; k < s.length; k++) s[k] /= this.area[k];
    this.chop.push({ t, s }); this.acc = null;
  }

  /** Findings: each tile over a limit on at least minFrames frames, joined where they touch in time,
   *  named by the region it falls in. regions: [{ name, box: [x0, y0, x1, y1] }] at the video's size. */
  report(regions = [], limits = MOTION_LIMITS) {
    const out = [], name = k => {
      const cx = ((k % this.cols) + .5) * this.tw * this.W / this.w, cy = (Math.floor(k / this.cols) + .5) * this.tw * this.H / this.h;
      const r = regions.find(r => r.box && cx >= r.box[0] && cx <= r.box[2] && cy >= r.box[1] && cy <= r.box[3]);
      return r ? r.name : "the picture";
    };
    const boxOf = k => { const sx = this.W / this.w, sy = this.H / this.h, x0 = (k % this.cols) * this.tw, y0 = Math.floor(k / this.cols) * this.tw;
      return [Math.round(x0 * sx), Math.round(y0 * sy), Math.round((x0 + this.tw) * sx), Math.round((y0 + this.tw) * sy)]; };
    const find = (series, kind, limit, sustained = false) => {
      const per = new Map();                     // region -> { frames over, worst, first, last, where the worst was }
      let worst = 0;
      for (let i = 0; i < series.length; i++) {
        const { t, s } = series[i];
        for (let k = 0; k < s.length; k++) {
          // jitter is a back-and-forth that keeps going: the same patch over the limit on at least 3 of
          // the 5 frames round this one. A fast thing that crosses a patch in one frame (a phone spinning
          // in) lights it once and moves on; a thing that turns round once (a headline overshooting its
          // place and settling back) comes back on the one or two frames at the turn. A shake, a flicker
          // or a figure in strips comes back frame after frame.
          if (sustained) { let n = 0; for (let j = Math.max(0, i - 2); j <= Math.min(series.length - 1, i + 2); j++) if (series[j].s[k] > limit) n++; if (n < 3) continue; }
          if (s[k] > worst) worst = s[k];
          if (s[k] <= limit) continue;
          const nm = name(k), e = per.get(nm) || { frames: new Set(), worst: 0, first: t, last: t, tiles: new Set(), at: null };
          e.frames.add(t); e.tiles.add(k); e.first = Math.min(e.first, t); e.last = Math.max(e.last, t);
          if (s[k] > e.worst) { e.worst = s[k]; e.at = { t: +t.toFixed(4), box: boxOf(k) }; }
          per.set(nm, e);
        }
      }
      // a finding is a run of frames one after another in one place, not frames scattered over the video:
      // a slam, a typed figure, a flash each last a frame or two, and two or three of them in a video are
      // not a shake (the run is broken by a frame under the limit)
      const need = sustained ? limits.jitterFrames ?? limits.minFrames : limits.minFrames, gap = 1.5 / this.fps;
      for (const [where, e] of per) {
        const ts = [...e.frames].sort((a, b) => a - b);
        let run = 1, best = ts.length ? 1 : 0;
        for (let i = 1; i < ts.length; i++) { run = ts[i] - ts[i - 1] <= gap ? run + 1 : 1; if (run > best) best = run; }
        if (best >= need) out.push({ kind, where, frames: e.frames.size, run: best, worst: +e.worst.toFixed(1), from: +e.first.toFixed(2), to: +e.last.toFixed(2), tiles: e.tiles.size, at: e.at });
      }
      return +worst.toFixed(1);
    };
    const worstJitter = find(this.jit, "jitter", limits.jitter, true), worstChoppy = find(this.chop, "choppy", limits.choppy);
    out.sort((a, b) => b.frames * b.worst - a.frames * a.worst);
    const say = f => `${f.kind === "jitter" ? "Jittery" : "Choppy"}: ${f.where}, ${f.from.toFixed(1)}-${f.to.toFixed(1)} s (${f.run} frames running, ${f.worst} of ${f.kind === "jitter" ? limits.jitter : limits.choppy} allowed)`;
    return { ok: !out.length, findings: out, says: out.map(say), worstJitter, worstChoppy, frames: this.n, checkedChoppy: this.chop.length > 0,
      series: { jitter: this.jit.map(({ t, s }) => [+t.toFixed(3), +Math.max(...s).toFixed(1)]), choppy: this.chop.map(({ t, s }) => [+t.toFixed(3), +Math.max(...s).toFixed(1)]) } };
  }
}

/** The places an ad's own layout names, for saying where a finding is. */
export function regionsOf(ad) {
  const R = [];
  const full = ad.full && ad.full.rects;
  if (full) for (const [name, box] of Object.entries(full)) if (box) R.push({ name, box });
  const p = ad.pos || {};
  if (ad.num && p.num) R.push({ name: "number", box: [p.num[0], p.num[1], p.num[0] + ad.num.c.width, p.num[1] + ad.num.c.height] });
  if (p.outer) R.push({ name: "headline", box: p.outer });
  else if (p.block) R.push({ name: "headline", box: p.block });
  if (ad.tag && p.tag) R.push({ name: "line under the headline", box: [p.tag[0], p.tag[1], p.tag[0] + ad.tag.width, p.tag[1] + ad.tag.height] });
  return R;
}

const SHARP = { subsFly: 1, subsMove: 1, maxSubs: 1 };

/** Draw an ad's frames as the export draws them (through its shutter, motion/shutter.js) and measure
 *  them. choppy: also draw each frame's reference, `reference` times as many sharp moments over the
 *  same shutter, so what is left is the steps between the export's own moments (a move too fast for
 *  them shows as copies, not a smear). moments: 1 measures a frame drawn at one moment (the export
 *  before 2026-12-09), against a half-frame reference of SHUTTER_REF moments. ad: built at the size to
 *  measure (a small one is enough: px is what is measured). */
export async function auditMotion(ad, { fps = 30, choppy = true, quality = EXPORT_QUALITY, from = 0, to = null, px = 288, moments = SHUTTER.moments, open = SHUTTER.open, reference = 3 } = {}) {
  const W = ad.W, H = ad.H, c = canvas(W, H), x = c.getContext("2d"), scratch = canvas(W, H), dt = 1 / fps;
  const end = to ?? ad.st.duration, meter = new MotionMeter(W, H, { px, fps });
  const span = moments > 1 ? open : .5;
  ad.still = null;
  if (ad.prepareExport) await ad.prepareExport();
  try {
    for (let i = Math.round(from * fps); i / fps <= end - dt / 2; i++) {
      const t = i * dt;
      if (ad.prepareFrame) await ad.prepareFrame(t);
      const used = drawShuttered(ad, x, scratch, t, dt, { quality, moments, open });
      meter.frame(c, t);
      // the reference needs the shutter's whole span, so a frame whose shutter opens before the start has
      // none (the first frame: its moments before 0 are drawn at 0, and against that the export's own
      // blur of the phones, centred on 0, reads as copies)
      if (!choppy || t - dt * span / 2 < 0) continue;
      const R = Math.max(SHUTTER_REF, Math.min(72, used * reference));
      for (let k = 0; k < R; k++) { ad.still = null; ad.frame(x, Math.max(0, t + ((k + .5) / R - .5) * dt * span), SHARP, dt * span / R); meter.shutter(c); }
      meter.shutterDone(t);
      ad.still = null;
    }
  } finally { if (ad.endExport) ad.endExport(); }
  return meter.report(regionsOf(ad));
}
