// The export's shutter: every frame of an exported video drawn as a camera records it (DESIGN-LAW 197).
// Shared by the export (motion/export.js) and the motion audit (motion/motion-audit.js), so the audit
// measures exactly what the export delivers.

import { EXPORT_QUALITY } from "./engine.js";

/** The export's shutter (DESIGN-LAW 197). The owner, 2026-12-09: "cleaner smoother animation", "less
 *  jittery frames". A frame drawn at one moment shows a fast move as a sharp copy that jumps to the next
 *  frame's copy, which at 30 frames a second reads as a strobe; the motion audit found it in 49 of 51
 *  ads (the headline, the number, the picture, the sticker). A camera records each frame over the time
 *  its shutter is open, so a moving thing is a smear and the frames join. Every exported frame is the
 *  mean of `moments` moments spread over `open` of the frame's time, centred on the frame (a half-frame
 *  shutter, the film camera's 180 degrees). Where nothing moves the moments are the same picture and the
 *  mean is that picture to the last level (each moment is laid over the mean so far at 1/(k+1): a pixel
 *  that agrees stays exactly what it was), so a still part of a frame, and every still, is unchanged.
 *  The phones and the number's reels blur themselves (the engine's own shutter, a little over half the
 *  frame), so they are drawn once for the frame and laid down by every moment: nothing is blurred twice,
 *  and the moments are spent on the rest. `open` is that same half and a bit. */
export const SHUTTER = { moments: 2, open: .55, step: 30, most: 48 };

const PROBE = 96;      // the long side, in pixels, each moment is read at to see how far it moved

/** A small copy of a canvas's luma, to compare two moments of the shutter (2x2 blocks: grain and
 *  single-pixel sparkle average out, an edge that moves does not). */
function probeOf(st, src) {
  const x = st.px; x.drawImage(src, 0, 0, st.w, st.h);
  const d = x.getImageData(0, 0, st.w, st.h).data, L = new Float32Array(st.w * st.h);
  for (let i = 0, j = 0; i < L.length; i++, j += 4) L[i] = .2126 * d[j] + .7152 * d[j + 1] + .0722 * d[j + 2];
  return L;
}
function stepOf(st, A, B) {
  let most = 0;
  for (let y = 0; y + 1 < st.h; y += 2) for (let x = 0; x + 1 < st.w; x += 2) {
    const i = y * st.w + x, v = (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + st.w] - B[i + st.w]) + Math.abs(A[i + st.w + 1] - B[i + st.w + 1])) / 4;
    if (v > most) most = v;
  }
  return most;
}

/** Draw the frame at t as the shutter records it. scratch: a canvas the ad's size, kept between calls.
 *  A moving ground (rule 175) is moved to the frame's moment once (prepareFrame(t), by the caller), and
 *  every moment draws it there: a clip's frame cannot be read between its frames.
 *
 *  Each moment is a whole frame drawn, so the moments are spent where the picture moves: a frame starts
 *  with `moments` (two), each read small (PROBE) and compared with the one before; where two are further
 *  apart than SHUTTER.step (luma levels in a 2x2 block of the small copy: about 3 px of a sharp edge at
 *  1080, which nobody sees inside a smear) the frame is drawn again with the moments scaled up to fit, at most SHUTTER.most (a headline
 *  sliding in from off the picture crosses 50 px in half a frame; six fixed moments put six copies of it
 *  8 px apart, which the audit counted as choppy). A still frame costs two moments, a fast one up to 48.
 *  Measured on a 6 s ad at 1080 in a headless Chrome with no graphics card: 6.8 s to export at one moment
 *  a frame, 70 s at six or more on every frame, 31 to 42 s with this. Returns the moments it drew. */
export function drawShuttered(ad, ctx, scratch, t, dt, { quality = EXPORT_QUALITY, moments = SHUTTER.moments, open = SHUTTER.open, adapt = true } = {}) {
  if (moments <= 1 || open <= 0) { ad.frame(ctx, t, quality, dt); return 1; }
  let st = null;
  if (adapt) {
    st = drawShuttered.probe;
    const k = PROBE / Math.max(ctx.canvas.width, ctx.canvas.height), w = Math.max(8, Math.round(ctx.canvas.width * k)), h = Math.max(8, Math.round(ctx.canvas.height * k));
    if (!st || st.w !== w || st.h !== h) {
      const c = scratch.ownerDocument ? scratch.ownerDocument.createElement("canvas") : new OffscreenCanvas(w, h);
      c.width = w; c.height = h;
      st = drawShuttered.probe = { w, h, px: c.getContext("2d", { willReadFrequently: true }) };
    }
  }
  const pass = n => {
    const slice = dt * open / n, sx = scratch.getContext("2d");
    let prev = null, most = 0;
    for (let k = 0; k < n; k++) {
      const ts = Math.max(0, t + ((k + .5) / n - .5) * dt * open);
      const into = k === 0 ? ctx : sx;
      ad.frame(into, ts, quality, slice);
      // the step between two moments, read at the shutter's opening and at its close (a move within half
      // a frame is near enough even; reading every moment back stalls a graphics card each time)
      if (st && (k < 2 || k >= n - 2)) { const L = probeOf(st, into.canvas); if (prev && (k === 1 || k === n - 1)) most = Math.max(most, stepOf(st, prev, L)); prev = L; }
      if (k === 0) continue;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1 / (k + 1);
      ctx.drawImage(scratch, 0, 0); ctx.restore();
    }
    return most;
  };
  // two moments where the frame barely moves; where it moves further than `step` between two of them,
  // drawn again with as many as the move needs (twice at most: a step measured far apart can be under
  // what it is once the moments are closer, the move's edges having crossed a whole probe pixel)
  // the phones and the number's reels blur themselves across the whole shutter, drawn once for the frame
  // (Ad.frame reads ad._shutter): the same blur a frame drawn at one moment had, so the moments here are
  // spent on what does not blur itself, and two moments of a phone flying in do not read as a jump
  ad._shutter = { t, dt, quality };
  // a move carries on from one frame to the next, so a frame starts from most of what the frame before
  // needed (drawing a frame twice costs more than a few spare moments), falling back as it slows
  const prev = ad._shutterN && Math.abs(ad._shutterN.t - (t - dt)) < dt / 2 ? ad._shutterN.n : 0;
  let n = Math.min(SHUTTER.most, Math.max(moments, Math.round(prev * .7))), most;
  try {
    most = pass(n);
    for (let again = 0; st && again < 2 && most > SHUTTER.step && n < SHUTTER.most; again++) {
      n = Math.min(SHUTTER.most, Math.max(n + 2, Math.ceil(n * most / SHUTTER.step)));
      most = pass(n);
    }
  } finally { ad._shutter = null; }
  ad._shutterN = { t, n };
  return n;
}
