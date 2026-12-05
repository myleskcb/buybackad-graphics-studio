// THE MOVEMENTS' GROUNDS (DESIGN-LAW 191, docs/STYLE-MOVEMENTS.md). The owner, 2026-12-05: "more
// styles.. like cartoon lettering/theme ... pop styling... minimal", "these are designer styled",
// "avant garde.. neo expressionist.. what else? comic styles the 80s dot patterns? what other famous
// styles could we apply to our themes..", "recognizable".
//
// Each ground is a movement's public grammar, never one artist's work or a brand's: Ben-Day dots and
// a comic panel; Memphis confetti; Bauhaus primaries; a Constructivist wedge; a De Stijl grid; an Art
// Deco fan; Op Art stripes; a psychedelic swirl; neo-expressionist brushwork; a punk zine's photocopy;
// a risograph's two inks; a cartoon sky; neo-brutalist blocks; a tonal field; thin-film iridescence;
// a designer gradient with grain; rainbow arcs. Painted in the theme's palette (themes.js: inks,
// shapes, gradient, film where a ground needs more than the six roles), the busiest marks toward the
// edges and corners and the middle calm, where the words and the product stand (rule 158), like the
// style grounds beside them (style-grounds.js hands any kind it does not paint on to this module).
import { canvas, rgba, mix, lum, noiseTile } from "./engine.js";
import { ramp, rainbow, iridescent, GRADIENTS, holdFor, oklch, fromOklch, maxChroma, hexToRgb, relLum } from "./colour-science.js";

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const shade = (h, k) => mix(h, k < 0 ? "#000000" : "#ffffff", Math.abs(k));
const pickOf = (r, a) => a[Math.floor(r() * a.length) % a.length];
const smooth = (e0, e1, v) => { const t = clamp((v - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

export const MOVEMENT_GROUNDS = ["benday", "memphis_scatter", "bauhaus_shapes", "constructivist", "de_stijl", "deco_fan", "op_stripes",
  "psy_swirl", "neo_strokes", "zine_xerox", "riso_overprint", "cartoon_sky", "brutal_blocks", "tonal_field", "iridescent_film",
  "prism_field", "rainbow_arcs"];

function grain(x, W, H, r, amp = 22, alpha = .3, op = "source-over") {
  const n = noiseTile(256, (r() * 1e6) | 0, amp);
  x.save(); x.globalAlpha = alpha; x.globalCompositeOperation = op; x.fillStyle = x.createPattern(n, "repeat"); x.fillRect(0, 0, W, H); x.restore();
}
/** How far (0 middle .. 1 edge) a point is from the calm middle round the product: marks are kept
 *  where this is high, so the busiest of a ground sits at its edges. */
function edginess(px, py, W, H, sc) {
  const [cx, cy] = sc || [W / 2, H * .55];
  return clamp(Math.hypot((px - cx) / (W * .5), (py - cy) / (H * .5)) / 1.05, 0, 1);
}
/** n points scattered with a minimum gap, kept toward the edges (edginess over keep). */
function scatter(r, W, H, sc, n, gap, keep = .42) {
  const pts = [];
  for (let tries = 0; pts.length < n && tries < n * 60; tries++) {
    const px = r() * W, py = r() * H;
    if (edginess(px, py, W, H, sc) < keep) continue;
    if (pts.some(q => Math.hypot(q[0] - px, q[1] - py) < gap)) continue;
    pts.push([px, py]);
  }
  return pts;
}
/** A lookup table of 256 RGB colours from ramp stops. */
function lut(stops) {
  const out = new Uint8ClampedArray(256 * 3), n = stops.length;
  for (let i = 0; i < 256; i++) {
    const x = i / 255 * (n - 1), k = Math.min(n - 2, Math.floor(x)), f = x - k;
    const a = hexToRgb(stops[k].hex), b = hexToRgb(stops[k + 1].hex);
    for (let c = 0; c < 3; c++) out[i * 3 + c] = a[c] + (b[c] - a[c]) * f;
  }
  return out;
}
/** A field painted pixel by pixel at n across (fn(u, v) -> index 0..1 into the table) and scaled up
 *  smooth, the way the pair gradients are (decor.js pairGradientGround). */
function paintField(x, W, H, n, table, fn) {
  const m = Math.max(2, Math.round(n * H / W)), c = canvas(n, m), cx = c.getContext("2d"), id = cx.createImageData(n, m);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const t = clamp(fn((i + .5) / n, (j + .5) / m), 0, 1), k = Math.round(t * 255) * 3, o = (j * n + i) * 4;
    id.data[o] = table[k]; id.data[o + 1] = table[k + 1]; id.data[o + 2] = table[k + 2]; id.data[o + 3] = 255;
  }
  cx.putImageData(id, 0, 0);
  x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, W, H); x.restore();
}
/** A hand-drawn line: the path through pts with a little tremor, as a pen or a marker draws it. */
function shaky(x, pts, r, wob) {
  x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2 + (r() - .5) * wob, my = (ay + by) / 2 + (r() - .5) * wob;
    x.quadraticCurveTo(mx, my, bx + (r() - .5) * wob * .4, by + (r() - .5) * wob * .4);
  }
}
/** A loaded brush along a path: a body of the colour, its edge broken, bristle streaks inside it. Painted on
 *  a layer of its own and laid down whole: the streaks are cut out of the stroke, never out of the ground
 *  (cut from the ground they left it see-through, and the delivered picture differed from it at the edges). */
function brush(x, pts, col, w, r) {
  const L = canvas(x.canvas.width, x.canvas.height), b = L.getContext("2d");
  b.setTransform(x.getTransform()); b.lineCap = "round"; b.lineJoin = "round";
  for (let k = 0; k < 5; k++) { b.strokeStyle = rgba(col, k ? .35 : .92); b.lineWidth = w * (k ? .7 + r() * .45 : .82); b.save(); b.translate((r() - .5) * w * .18, (r() - .5) * w * .18); shaky(b, pts, r, w * .25); b.stroke(); b.restore(); }
  b.globalCompositeOperation = "destination-out";
  for (let k = 0; k < 7; k++) { b.strokeStyle = `rgba(0,0,0,${.18 + r() * .3})`; b.lineWidth = Math.max(1, w * .04); b.save(); b.translate((r() - .5) * w * .7, (r() - .5) * w * .7); shaky(b, pts, r, w * .2); b.stroke(); b.restore(); }
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(L, 0, 0); x.restore();
}
/** A puffy cartoon cloud: circles in a row, a keyline round the lot, a shade under its belly. */
function cloud(x, cx, cy, s, fill, line, belly) {
  const bumps = [[-.55, .1, .34], [-.22, -.18, .44], [.18, -.24, .4], [.52, .02, .34], [0, .14, .38]];
  const path = () => { x.beginPath(); for (const [u, v, rr] of bumps) { x.moveTo(cx + u * s + rr * s, cy + v * s); x.arc(cx + u * s, cy + v * s, rr * s, 0, TAU); } };
  x.save(); x.lineJoin = "round";
  x.strokeStyle = line; x.lineWidth = s * .11; path(); x.stroke();
  x.fillStyle = fill; path(); x.fill();
  x.save(); path(); x.clip(); x.fillStyle = belly; x.beginPath(); x.ellipse(cx, cy + s * .42, s * 1.1, s * .3, 0, 0, TAU); x.fill(); x.restore();
  x.fillStyle = "rgba(255,255,255,.9)"; x.beginPath(); x.ellipse(cx - s * .28, cy - s * .3, s * .12, s * .07, -.5, 0, TAU); x.fill();
  x.restore();
}
/** A four-point sparkle (never a spiked price disc: rule 6). */
function sparkle(x, cx, cy, s, col) {
  x.fillStyle = col; x.beginPath();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? s * .22 : s; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath(); x.fill();
}
/** A box with a black keyline and a hard black shadow set down and right (neo-brutalism, comics). */
function hardBox(x, bx, by, bw, bh, fill, line, off, rad = 0) {
  const rr = (X, Y) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, bw, bh, rad); else x.rect(X, Y, bw, bh); };
  x.fillStyle = line; rr(bx + off, by + off); x.fill();
  x.fillStyle = fill; rr(bx, by); x.fill();
  x.strokeStyle = line; x.lineWidth = off * .45; rr(bx, by); x.stroke();
}

/** Paints a movement ground; false for a kind this module does not know. */
export function movementGround(kind, x, st, p, W, H, sc, r) {
  if (!MOVEMENT_GROUNDS.includes(kind)) return false;
  const U = Math.min(W, H), D = Math.hypot(W, H), [cx, cy] = sc || [W / 2, H * .55];
  const shapes = p.shapes || [p.accent, p.plate, p.light, p.ink];
  const inks = p.inks || [p.accent, p.plate];
  switch (kind) {
    case "benday": {
      // a comic panel: newsprint, Ben-Day dots on a 45-degree screen swelling toward one corner, a second
      // screen in the other ink from the opposite corner, speed lines round the edges, a black panel line
      x.fillStyle = p.light; x.fillRect(0, 0, W, H);
      const screens = [[inks[0], r() < .5 ? [0, 0] : [W, 0], Math.PI / 4], [inks[1] || shade(inks[0], -.2), null, Math.PI / 12]];
      screens[1][1] = [W - screens[0][1][0], H];
      x.save(); x.globalCompositeOperation = "multiply";
      screens.forEach(([col, [ox, oy], ang], si) => {
        const s = U * (si ? .034 : .03), ca = Math.cos(ang), sa = Math.sin(ang), reach = D * (si ? .62 : .78);
        x.fillStyle = col;
        for (let a = -D; a < D; a += s) for (let b = -D; b < D; b += s) {
          const px = W / 2 + a * ca - b * sa, py = H / 2 + a * sa + b * ca;
          if (px < -s || py < -s || px > W + s || py > H + s) continue;
          const d = Math.hypot(px - ox, py - oy) / reach, calm = smooth(.18, .5, edginess(px, py, W, H, sc));
          const rad = s * .54 * clamp(1 - d, 0, 1) ** .8 * (.35 + .65 * calm);
          if (rad < s * .06) continue;
          x.beginPath(); x.arc(px, py, rad, 0, TAU); x.fill();
        }
      });
      x.restore();
      // speed lines: thin black wedges from the panel's edge toward the product, stopping well short of it
      x.save(); x.fillStyle = rgba(p.ink, .9); const n = 46, a0 = r() * TAU;
      for (let k = 0; k < n; k++) {
        if (r() < .3) continue;
        const a = a0 + k / n * TAU, w = TAU / n * (.12 + r() * .18), R0 = U * (.62 + r() * .18);
        x.beginPath(); x.moveTo(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0);
        x.lineTo(cx + Math.cos(a - w) * D, cy + Math.sin(a - w) * D); x.lineTo(cx + Math.cos(a + w) * D, cy + Math.sin(a + w) * D); x.closePath(); x.fill();
      }
      x.restore();
      const m = U * .014; x.strokeStyle = p.ink; x.lineWidth = U * .012; x.strokeRect(m, m, W - 2 * m, H - 2 * m);
      grain(x, W, H, r, 14, .18); return true;
    }
    case "memphis_scatter": {
      // Memphis: a pastel field, a big blob anchoring one corner, confetti of triangles, squiggles,
      // zigzags, rings, dot grids and sticks scattered round the edges in the palette and black
      x.fillStyle = p.ground; x.fillRect(0, 0, W, H);
      const corner = pickOf(r, [[0, 0], [W, 0], [0, H], [W, H]]);
      x.fillStyle = shapes[0]; x.beginPath(); x.arc(corner[0], corner[1], U * .28, 0, TAU); x.fill();
      x.fillStyle = rgba(p.ink, .9);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(corner[0] + (corner[0] ? -1 : 1) * (U * .05 + i * U * .03), corner[1] + (corner[1] ? -1 : 1) * (U * .3 + j * U * .03), U * .0055, 0, TAU); x.fill(); }
      const pts = scatter(r, W, H, sc, 30, U * .12, .5), lw = U * .012;
      pts.forEach(([px, py], i) => {
        const col = shapes[(i + 1) % shapes.length], s = U * (.035 + r() * .03), rot = r() * TAU;
        x.save(); x.translate(px, py); x.rotate(rot); x.lineCap = "round"; x.lineJoin = "round";
        switch (i % 7) {
          case 0: x.fillStyle = col; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * .9, s * .6); x.lineTo(-s * .9, s * .6); x.closePath(); x.fill(); break;
          case 1: x.strokeStyle = p.ink; x.lineWidth = lw; x.beginPath(); for (let k = 0; k <= 24; k++) { const u = (k / 24 - .5) * s * 3; x.lineTo(u, Math.sin(k / 24 * TAU * 1.5) * s * .35); } x.stroke(); break;
          case 2: x.strokeStyle = col; x.lineWidth = lw * 1.2; x.beginPath(); x.arc(0, 0, s * .7, 0, TAU); x.stroke(); break;
          case 3: x.strokeStyle = p.ink; x.lineWidth = lw; x.beginPath(); for (let k = 0; k <= 6; k++) x.lineTo((k - 3) * s * .4, k % 2 ? s * .3 : -s * .3); x.stroke(); break;
          case 4: x.fillStyle = col; x.beginPath(); x.roundRect ? x.roundRect(-s * 1.1, -s * .16, s * 2.2, s * .32, s * .16) : x.rect(-s * 1.1, -s * .16, s * 2.2, s * .32); x.fill(); break;
          case 5: x.fillStyle = col; x.beginPath(); x.arc(0, 0, s * .8, 0, Math.PI); x.fill(); x.strokeStyle = p.ink; x.lineWidth = lw * .7; x.beginPath(); x.moveTo(-s * .8, 0); x.lineTo(s * .8, 0); x.stroke(); break;
          default: x.fillStyle = col; x.beginPath(); x.arc(0, 0, s * .3, 0, TAU); x.fill();
        }
        x.restore();
      });
      // terrazzo specks: tiny chips of every colour over the whole field, few in the middle
      for (let k = 0; k < 220; k++) { const px = r() * W, py = r() * H; if (edginess(px, py, W, H, sc) < .35 && r() < .8) continue; x.fillStyle = rgba(pickOf(r, shapes), .75); x.save(); x.translate(px, py); x.rotate(r() * TAU); x.fillRect(-U * .004, -U * .0025, U * .008, U * .005); x.restore(); }
      return true;
    }
    case "bauhaus_shapes": {
      // Bauhaus: cream paper, a great circle cropped by the frame, a quarter disc, a bar and a black rule:
      // red, yellow, blue and black, every shape flat, the composition asymmetric and the middle open
      x.fillStyle = p.ground; x.fillRect(0, 0, W, H);
      const [red, yellow, blue] = [shapes[0], shapes[1], shapes[2]], flip = r() < .5, fx = v => flip ? W - v : v;
      x.fillStyle = red; x.beginPath(); x.arc(fx(W * .02), H * .08, U * .36, 0, TAU); x.fill();
      x.fillStyle = blue; x.beginPath(); x.moveTo(fx(W), H); x.arc(fx(W), H, U * .38, flip ? -Math.PI / 2 : Math.PI, flip ? 0 : Math.PI * 1.5); x.closePath(); x.fill();
      x.fillStyle = yellow; x.fillRect(flip ? 0 : W - U * .1, H * .14, U * .1, H * .42);
      x.fillStyle = p.ink; x.fillRect(flip ? W * .52 : W * .06, H * .9, W * .42, U * .016);
      x.beginPath(); x.arc(fx(W * .86), H * .1, U * .03, 0, TAU); x.fill();
      x.strokeStyle = p.ink; x.lineWidth = U * .006; x.beginPath(); x.moveTo(fx(W * .04), H * .62); x.lineTo(fx(W * .3), H * .98); x.stroke();
      x.fillStyle = blue; x.beginPath(); x.moveTo(fx(W * .9), H * .36); x.lineTo(fx(W * .98), H * .5); x.lineTo(fx(W * .82), H * .5); x.closePath(); x.fill();
      grain(x, W, H, r, 12, .16); return true;
    }
    case "constructivist": {
      // Constructivism: paper, everything on one hard diagonal, a red wedge driving in from a corner,
      // black bars beside it, a red disc, thin rules
      x.fillStyle = p.ground; x.fillRect(0, 0, W, H);
      const ang = -(.38 + r() * .2), ca = Math.cos(ang), sa = Math.sin(ang), red = shapes[0], blk = p.ink;
      x.fillStyle = red; x.beginPath(); x.moveTo(-W * .05, H * 1.05); x.lineTo(W * .62, H * 1.05); x.lineTo(-W * .05, H * .38); x.closePath(); x.fill();
      x.save(); x.translate(W * .72, H * .18); x.rotate(ang);
      x.fillStyle = blk; x.fillRect(-U * .5, -U * .045, U * 1.1, U * .07); x.fillRect(-U * .3, U * .06, U * .8, U * .025);
      x.fillStyle = red; x.fillRect(-U * .1, -U * .11, U * .55, U * .03);
      x.restore();
      x.fillStyle = blk; x.beginPath(); x.arc(W * .88, H * .84, U * .1, 0, TAU); x.fill();
      x.fillStyle = red; x.beginPath(); x.arc(W * .88, H * .84, U * .055, 0, TAU); x.fill();
      x.strokeStyle = blk; x.lineWidth = U * .004;
      for (let k = 0; k < 3; k++) { const oy = H * (.04 + k * .022); x.beginPath(); x.moveTo(W * .04, oy + W * .5 * -sa * 0); x.lineTo(W * .04 + U * .3 * ca, oy + U * .3 * sa); x.stroke(); }
      grain(x, W, H, r, 22, .26); return true;
    }
    case "de_stijl": {
      // De Stijl: white planes in a black grid, a few cells in red, yellow and blue, the lines thick and
      // the big middle cell left white for the product
      x.fillStyle = p.ground; x.fillRect(0, 0, W, H);
      const vx = [W * (.1 + r() * .08), W * (.84 + r() * .06)], hy = [H * (.12 + r() * .06), H * (.86 + r() * .05)];
      if (r() < .6) vx.splice(1, 0, W * (.04 + r() * .03)); if (r() < .6) hy.push(H * (.95 + r() * .02));
      const xs = [0, ...vx.sort((a, b) => a - b), W], ys = [0, ...hy.sort((a, b) => a - b), H];
      const cols = [shapes[0], shapes[1], shapes[2]];
      let ci = Math.floor(r() * 3);
      for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
        const edge = i === 0 || j === 0 || i === xs.length - 2 || j === ys.length - 2, big = (xs[i + 1] - xs[i]) > W * .5 && (ys[j + 1] - ys[j]) > H * .5;
        if (big || !edge || r() < .45) continue;
        x.fillStyle = cols[ci++ % 3]; x.fillRect(xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j]);
      }
      x.fillStyle = p.ink; const lw = U * .022;
      vx.forEach(v => x.fillRect(v - lw / 2, 0, lw, H)); hy.forEach(v => x.fillRect(0, v - lw / 2, W, lw));
      return true;
    }
    case "deco_fan": {
      // Art Deco: a deep ground, a gold fan of rays rising from the foot, stepped gold frame lines
      const gold = p.accent, gl = shade(gold, .45), gd = shade(gold, -.45);
      const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, shade(p.ground, .06)); gr.addColorStop(1, shade(p.ground, -.25));
      x.fillStyle = gr; x.fillRect(0, 0, W, H);
      const fx0 = W / 2, fy0 = H * 1.02, n = 34;
      for (let k = 0; k < n; k++) {
        const a = Math.PI + (k + .5) / n * Math.PI, w = (k % 2 ? .18 : .42) * Math.PI / n, R0 = U * .18;
        const g2 = x.createLinearGradient(fx0, fy0, fx0 + Math.cos(a) * D, fy0 + Math.sin(a) * D);
        g2.addColorStop(0, rgba(gl, .5)); g2.addColorStop(.5, rgba(gold, .35)); g2.addColorStop(1, rgba(gd, .1));
        x.fillStyle = g2; x.beginPath(); x.moveTo(fx0 + Math.cos(a) * R0, fy0 + Math.sin(a) * R0);
        x.lineTo(fx0 + Math.cos(a - w) * D, fy0 + Math.sin(a - w) * D); x.lineTo(fx0 + Math.cos(a + w) * D, fy0 + Math.sin(a + w) * D); x.closePath(); x.fill();
      }
      x.strokeStyle = gold; for (let k = 0; k < 3; k++) { x.lineWidth = U * (k === 1 ? .006 : .003); x.beginPath(); x.arc(fx0, fy0, U * (.16 + k * .028), Math.PI, TAU); x.stroke(); }
      // the stepped frame: two gold lines, their corners notched in three steps
      const step = (m, s) => { x.beginPath(); x.moveTo(m + 3 * s, m); x.lineTo(W - m - 3 * s, m);
        for (const [X, Y, dx, dy] of [[W - m, m, -1, 1], [W - m, H - m, -1, -1], [m, H - m, 1, -1], [m, m, 1, 1]]) { /* drawn per corner below */ }
        x.closePath(); };
      x.lineWidth = U * .004; x.strokeStyle = gold;
      for (const [m, s] of [[U * .03, U * .022], [U * .046, U * .016]]) {
        x.beginPath();
        const cs = [[m, m, 1, 1], [W - m, m, -1, 1], [W - m, H - m, -1, -1], [m, H - m, 1, -1]];
        cs.forEach(([X, Y, dx, dy], i) => {
          const pts = [[X, Y + dy * 3 * s], [X + dx * s, Y + dy * 3 * s], [X + dx * s, Y + dy * 2 * s], [X + dx * 2 * s, Y + dy * 2 * s], [X + dx * 2 * s, Y + dy * s], [X + dx * 3 * s, Y + dy * s], [X + dx * 3 * s, Y]];
          const ordered = i % 2 ? pts : pts;
          ordered.forEach(([px, py], k) => (i === 0 && k === 0 ? x.moveTo(px, py) : x.lineTo(px, py)));
        });
        x.closePath(); x.stroke();
      }
      void step;
      grain(x, W, H, r, 10, .14); return true;
    }
    case "op_stripes": {
      // Op Art: black and white rings round the product, bent by a slow wave so they swell and pinch;
      // the outermost bands take the accent
      const ink = p.ink && lum(p.ink) < .5 ? p.ink : "#0b0b0b", paper = p.light || "#f6f6f2";
      const table = lut([{ hex: paper }, { hex: paper }, { hex: ink }, { hex: ink }]), k = 3 + Math.floor(r() * 3), ph = r() * TAU;
      const per = .055 + r() * .02, ux = cx / W, uy = cy / H, asp = H / W;
      paintField(x, W, H, Math.min(900, W), table, (u, v) => {
        const dx = u - ux, dy = (v - uy) * asp, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
        const warp = d + .022 * Math.sin(k * th + ph) * Math.min(1, d * 4) + .012 * Math.sin(d * 18);
        const f = (warp / per) % 1, e = .03 / Math.max(.4, per * 18);
        return smooth(.5 - e, .5 + e, f) - smooth(1 - e, 1, f) + smooth(0, e, f) * 0;
      });
      x.save(); x.globalCompositeOperation = "multiply";
      const rg = x.createRadialGradient(cx, cy, U * .55, cx, cy, D * .7); rg.addColorStop(0, "rgba(255,255,255,0)"); rg.addColorStop(1, rgba(p.accent, 1));
      x.fillStyle = rg; x.fillRect(0, 0, W, H); x.restore();
      return true;
    }
    case "psy_swirl": {
      // a psychedelic poster: a spiral of bands in colours of one lightness, so neighbours buzz where they
      // meet (the one place the house lets colours vibrate: never under the words, which sit on a plate)
      const cols = (p.inks && p.inks.length > 2 ? p.inks : [p.accent, p.plate, p.light, p.ground]);
      const stops = []; for (let k = 0; k <= 8; k++) stops.push({ hex: cols[k % cols.length] }, { hex: cols[k % cols.length] });
      const table = lut(stops), arms = 2 + Math.floor(r() * 3), tw = 5 + r() * 4, ux = cx / W, uy = cy / H, asp = H / W, rot = r() * TAU;
      paintField(x, W, H, Math.min(900, W), table, (u, v) => {
        const dx = u - ux, dy = (v - uy) * asp, d = Math.hypot(dx, dy) + 1e-4, th = Math.atan2(dy, dx) + rot;
        const s = ((th / TAU) * arms + Math.log(d) * tw / 4 + 8) % 1;
        return (Math.floor(s * 9) + .5) / 9;
      });
      grain(x, W, H, r, 14, .16); return true;
    }
    case "neo_strokes": {
      // neo-expressionism: raw canvas, big loaded strokes in primaries and black dragged across the
      // edges, drips, a scrawl and a few crude marks (crosses, a loop, an arrow, tally marks)
      x.fillStyle = p.ground; x.fillRect(0, 0, W, H);
      grain(x, W, H, r, 26, .35);
      x.save(); x.globalAlpha = .06; x.strokeStyle = p.ink; x.lineWidth = 1;
      for (let k = -H; k < W; k += U * .012) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + H, H); x.stroke(); }
      x.restore();
      const edgePath = () => {
        const side = Math.floor(r() * 4), t0 = r(), pts = [];
        for (let k = 0; k < 5; k++) {
          const t = clamp(t0 + (k - 2) * .16 + (r() - .5) * .05, -.1, 1.1), off = U * (.04 + r() * .08);
          pts.push(side === 0 ? [t * W, off] : side === 1 ? [W - off, t * H] : side === 2 ? [t * W, H - off] : [off, t * H]);
        }
        return pts;
      };
      const cols = shapes;
      for (let k = 0; k < 6; k++) {
        const pts = edgePath(), col = cols[k % cols.length], w = U * (.05 + r() * .07);
        brush(x, pts, col, w, r);
        if (r() < .55) { const [dx, dy] = pts[2]; x.fillStyle = rgba(col, .85); for (let d = 0; d < 3; d++) { const ddx = dx + (r() - .5) * w, len = U * (.04 + r() * .12); x.fillRect(ddx, dy, U * .006, len); x.beginPath(); x.arc(ddx + U * .003, dy + len, U * .007, 0, TAU); x.fill(); } }
      }
      x.strokeStyle = p.ink; x.lineCap = "round"; x.lineWidth = U * .009;
      const marks = scatter(r, W, H, sc, 7, U * .16, .62);
      marks.forEach(([mx, my], i) => {
        const s = U * (.04 + r() * .025);
        if (i % 4 === 0) { shaky(x, [[mx - s, my - s], [mx + s, my + s]], r, s * .2); x.stroke(); shaky(x, [[mx + s, my - s], [mx - s, my + s]], r, s * .2); x.stroke(); }
        else if (i % 4 === 1) { x.beginPath(); for (let a = 0; a <= TAU * 1.15; a += .3) x.lineTo(mx + Math.cos(a) * s * (1 + (r() - .5) * .25), my + Math.sin(a) * s * .7 * (1 + (r() - .5) * .25)); x.stroke(); }
        else if (i % 4 === 2) { shaky(x, [[mx - s, my], [mx + s, my]], r, s * .15); x.stroke(); shaky(x, [[mx + s * .5, my - s * .4], [mx + s, my], [mx + s * .5, my + s * .4]], r, s * .1); x.stroke(); }
        else for (let t = 0; t < 4; t++) { shaky(x, [[mx - s + t * s * .45, my - s * .6], [mx - s + t * s * .45 + s * .05, my + s * .6]], r, s * .1); x.stroke(); }
      });
      const zz = scatter(r, W, H, sc, 2, U * .4, .7);
      zz.forEach(([zx, zy]) => { const pts = []; for (let k = 0; k < 9; k++) pts.push([zx + (k - 4) * U * .028, zy + (k % 2 ? 1 : -1) * U * .03]); x.lineWidth = U * .006; shaky(x, pts, r, U * .01); x.stroke(); });
      return true;
    }
    case "zine_xerox": {
      // a punk zine's photocopy: grey-white paper, toner speckle, the copier's dark edge, torn scraps
      // taped down, a coarse halftone in one corner, one strip of fluoro
      x.fillStyle = p.ground; x.fillRect(0, 0, W, H);
      const vg = x.createRadialGradient(W / 2, H / 2, U * .35, W / 2, H / 2, D * .62); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.32)");
      x.fillStyle = vg; x.fillRect(0, 0, W, H);
      const hc = pickOf(r, [[0, H], [W, H], [W, 0]]), hs = U * .022;
      x.fillStyle = p.ink;
      for (let a = 0; a < W; a += hs) for (let b = 0; b < H; b += hs) { const d = Math.hypot(a - hc[0], b - hc[1]) / (U * .5); if (d > 1) continue; x.beginPath(); x.arc(a, b, hs * .5 * (1 - d) ** .7, 0, TAU); x.fill(); }
      const scrap = (sx, sy, sw, sh, rot, col) => {
        x.save(); x.translate(sx, sy); x.rotate(rot);
        x.fillStyle = "rgba(0,0,0,.25)"; x.beginPath(); x.rect(-sw / 2 + U * .006, -sh / 2 + U * .008, sw, sh); x.fill();
        x.fillStyle = col; x.beginPath(); x.moveTo(-sw / 2, -sh / 2);
        for (let k = 0; k <= 12; k++) x.lineTo(-sw / 2 + sw * k / 12, -sh / 2 + (r() - .5) * U * .008);
        for (let k = 0; k <= 10; k++) x.lineTo(sw / 2 + (r() - .5) * U * .008, -sh / 2 + sh * k / 10);
        for (let k = 12; k >= 0; k--) x.lineTo(-sw / 2 + sw * k / 12, sh / 2 + (r() - .5) * U * .008);
        x.closePath(); x.fill();
        x.fillStyle = "rgba(255,246,190,.55)"; x.fillRect(-sw * .18, -sh / 2 - U * .02, sw * .36, U * .045);
        x.restore();
      };
      scatter(r, W, H, sc, 4, U * .3, .6).forEach(([sx, sy], i) => scrap(sx, sy, U * (.2 + r() * .14), U * (.1 + r() * .08), (r() - .5) * .3, i % 2 ? "#ffffff" : shade(p.ground, -.08)));
      x.save(); x.translate(W * (r() < .5 ? .12 : .88), H * (.2 + r() * .6)); x.rotate((r() - .5) * .5); x.fillStyle = rgba(p.accent, .9); x.fillRect(-U * .2, -U * .035, U * .4, U * .07); x.restore();
      for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(0,0,0,${.1 + r() * .5})`; x.fillRect(r() * W, r() * H, U * .002 * (1 + r() * 2), U * .002 * (1 + r() * 2)); }
      grain(x, W, H, r, 40, .32); return true;
    }
    case "riso_overprint": {
      // a risograph: two spot inks on paper, each on its own drum, so they sit a hair out of register and
      // multiply where they overlap; a halftone in one, the inks' grain where the drum ran dry
      x.fillStyle = p.light || "#f4efe4"; x.fillRect(0, 0, W, H);
      const layer = (col, draw) => { const c = canvas(W, H), l = c.getContext("2d"); l.fillStyle = col; draw(l); l.globalCompositeOperation = "destination-out"; l.globalAlpha = .55; l.fillStyle = l.createPattern(noiseTile(256, (r() * 1e6) | 0, 60), "repeat"); l.fillRect(0, 0, W, H); return c; };
      const a = layer(inks[0], l => {
        l.beginPath(); l.arc(W * (r() < .5 ? .1 : .9), H * .16, U * .3, 0, TAU); l.fill();
        const s = U * .026; for (let i = 0; i * s < W; i++) for (let j = 0; j * s < H * .35; j++) { const t = j * s / (H * .35); l.beginPath(); l.arc(i * s, H - j * s, s * .5 * (1 - t), 0, TAU); l.fill(); }
      });
      const b = layer(inks[1], l => {
        l.beginPath(); const ax = r() < .5 ? W * .04 : W * .7; l.moveTo(ax, H); l.lineTo(ax, H * .62); l.arc(ax + U * .13, H * .62, U * .13, Math.PI, TAU); l.lineTo(ax + U * .26, H); l.fill();
        l.fillRect(W * .62, H * .04, U * .32, U * .07); l.beginPath(); l.arc(W * .14, H * .45, U * .07, 0, TAU); l.fill();
      });
      x.save(); x.globalCompositeOperation = "multiply"; x.drawImage(a, 0, 0); x.drawImage(b, U * .007, -U * .005); x.restore();
      grain(x, W, H, r, 18, .2); return true;
    }
    case "cartoon_sky": {
      // a cartoon sky: flat cel bands of blue, a burst of lighter rays from a corner, puffy clouds with a
      // keyline and a shaded belly, and sparkles
      const sky = p.ground, bands = [shade(sky, -.12), sky, shade(sky, .18), shade(sky, .34)];
      bands.forEach((c2, i) => { x.fillStyle = c2; x.fillRect(0, H * i / bands.length, W, H / bands.length + 1); });
      const ox = r() < .5 ? 0 : W, oy = 0;
      x.fillStyle = "rgba(255,255,255,.14)";
      for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, w = .09; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.cos(a - w) * D * 1.5, oy + Math.sin(a - w) * D * 1.5); x.lineTo(ox + Math.cos(a + w) * D * 1.5, oy + Math.sin(a + w) * D * 1.5); x.closePath(); x.fill(); }
      const line = p.ink && lum(p.ink) < .3 ? p.ink : "#1b1033";
      scatter(r, W, H, sc, 4, U * .34, .66).forEach(([qx, qy]) => cloud(x, qx, qy, U * (.07 + r() * .04), "#ffffff", line, shade(sky, .55)));
      scatter(r, W, H, sc, 6, U * .12, .55).forEach(([qx, qy]) => sparkle(x, qx, qy, U * (.016 + r() * .016), r() < .5 ? "#ffffff" : p.accent));
      return true;
    }
    case "brutal_blocks": {
      // neo-brutalism: a flat field on a fine black grid, flat blocks with black keylines and hard black
      // shadows set down and right, a ring and a sparkle
      x.fillStyle = p.ground; x.fillRect(0, 0, W, H);
      x.strokeStyle = rgba(p.ink, .16); x.lineWidth = Math.max(1, U * .002);
      for (let gx = 0; gx < W; gx += U * .07) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
      for (let gy = 0; gy < H; gy += U * .07) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
      const off = U * .016, line = "#0a0a0a";
      scatter(r, W, H, sc, 5, U * .28, .62).forEach(([bx, by], i) => {
        const bw = U * (.16 + r() * .12), bh = U * (.08 + r() * .1), col = shapes[i % shapes.length];
        if (i === 2) { x.fillStyle = line; x.beginPath(); x.arc(bx + off, by + off, bh * .7, 0, TAU); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(bx, by, bh * .7, 0, TAU); x.fill(); x.strokeStyle = line; x.lineWidth = off * .45; x.stroke(); }
        else hardBox(x, bx - bw / 2, by - bh / 2, bw, bh, col, line, off, U * .018);
      });
      return true;
    }
    case "tonal_field": {
      // minimal and tonal: one hue in three depths, a great arch and a disc a single step from the field
      const G = oklch(p.ground), at = dL => fromOklch(clamp(G.L + dL, .05, .97), Math.min(G.C, maxChroma(clamp(G.L + dL, .05, .97), G.h)), G.h);
      x.fillStyle = p.ground; x.fillRect(0, 0, W, H);
      const up = G.L < .5 ? .05 : -.05, R = U * .3, ax = r() < .5 ? W * .3 : W * .7;
      x.fillStyle = at(up); x.beginPath(); x.moveTo(ax - R, H); x.lineTo(ax - R, H * .48); x.arc(ax, H * .48, R, Math.PI, TAU); x.lineTo(ax + R, H); x.fill();
      x.fillStyle = at(up * 2); x.beginPath(); x.arc(ax > W / 2 ? W * .2 : W * .8, H * .2, U * .07, 0, TAU); x.fill();
      x.fillStyle = at(-up * .6); x.fillRect(0, H * .9, W, H * .1);
      grain(x, W, H, r, 8, .12); return true;
    }
    case "iridescent_film": {
      // thin-film iridescence: a film whose thickness wanders smoothly over the frame, its colour read off
      // Newton's order (colour-science.js iridescent), a white streak where the light catches it
      const preset = p.film || (lum(p.ground) < .3 ? "oil" : "foil"), stops = iridescent(48, preset), table = lut(stops);
      const k1 = r() * TAU, k2 = r() * TAU, f1 = 1.4 + r() * 1.2, f2 = 2.2 + r() * 1.6, ang = r() * Math.PI;
      paintField(x, W, H, 220, table, (u, v) => {
        const d = .5 * (u * Math.cos(ang) + v * Math.sin(ang)) + .22 * Math.sin(f1 * u * TAU + k1 + 1.7 * Math.sin(f2 * v * TAU + k2)) + .14 * Math.cos(f2 * v * TAU * .7 + k2);
        const w = ((d % 1) + 1) % 1; return w < .5 ? w * 2 : 2 - w * 2;
      });
      if (preset === "oil") { x.save(); x.globalCompositeOperation = "multiply"; const rg = x.createRadialGradient(cx, cy, U * .1, cx, cy, D * .6); rg.addColorStop(0, "#ffffff"); rg.addColorStop(1, shade(p.ground, .2)); x.fillStyle = rg; x.fillRect(0, 0, W, H); x.restore(); }
      x.save(); x.globalCompositeOperation = "soft-light";
      for (let k = 0; k < 3; k++) { const y0 = H * (.15 + .3 * k + (r() - .5) * .1), sh = x.createLinearGradient(0, y0 - U * .2, W * .3, y0 + U * .25); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(.5, "rgba(255,255,255,.85)"); sh.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = sh; x.fillRect(0, 0, W, H); }
      x.restore();
      grain(x, W, H, r, 10, .12); return true;
    }
    case "prism_field": {
      // a designer gradient: one of the named OKLCH paths (colour-science.js GRADIENTS) laid over a soft
      // mesh, held so the words' ink reads on all of it, and a film grain that hides any banding
      const keys = Object.keys(GRADIENTS), key = p.gradient && GRADIENTS[p.gradient] ? p.gradient : pickOf(r, keys);
      const G = GRADIENTS[key], ink = p.ink || "#ffffff";
      const stops = holdFor(ramp(G.stops, 40, { way: G.way, vivid: G.vivid, even: true }), ink), table = lut(stops);
      const blobs = Array.from({ length: 4 }, () => ({ u: r(), v: r(), s: .25 + r() * .3, w: (r() - .4) * .9 })), ang = r() * Math.PI, asp = H / W;
      paintField(x, W, H, 160, table, (u, v) => {
        let t = .5 + .55 * ((u - .5) * Math.cos(ang) + (v - .5) * asp * Math.sin(ang));
        for (const b of blobs) t += b.w * Math.exp(-((u - b.u) ** 2 + ((v - b.v) * asp) ** 2) / (b.s * b.s)) * .45;
        return t;
      });
      grain(x, W, H, r, 34, .22, "overlay"); return true;
    }
    case "rainbow_arcs": {
      // rainbow arcs out of a corner of the frame, bands equal to the eye (colour-science.js rainbow): pastel
      // on a light ground, neon on a dark one, the gaps in the ground's own colour
      const dark = lum(p.ground) < .35, kind2 = dark ? "neon" : (p.rainbow || "even");
      const R = rainbow(7, { kind: kind2, from: 20, span: 280, L: .74 });
      x.fillStyle = p.ground; x.fillRect(0, 0, W, H);
      const ox = r() < .5 ? -U * .05 : W + U * .05, oy = H + U * .05, bw = U * .045;
      R.slice().reverse().forEach((s, i) => { const rr = U * (.62 - i * .065); x.fillStyle = p.ground; x.beginPath(); x.arc(ox, oy, rr + bw * .18, 0, TAU); x.fill(); x.fillStyle = s.hex; x.beginPath(); x.arc(ox, oy, rr, 0, TAU); x.fill(); });
      x.fillStyle = p.ground; x.beginPath(); x.arc(ox, oy, U * (.62 - 7 * .065), 0, TAU); x.fill();
      const ox2 = ox < 0 ? W + U * .02 : -U * .02, oy2 = -U * .02;
      R.forEach((s, i) => { x.strokeStyle = s.hex; x.lineWidth = bw * .55; x.beginPath(); x.arc(ox2, oy2, U * (.18 + i * .035), 0, TAU); x.stroke(); });
      grain(x, W, H, r, 10, .12); return true;
    }
  }
  return false;
}
