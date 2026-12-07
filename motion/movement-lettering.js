// THE MOVEMENTS' LETTERING (DESIGN-LAW 194, docs/STYLE-MOVEMENTS.md): the headline treatments the
// movement looks wear, painted for the engine's inkSprite (engine.js), which hands any treatment it does
// not know to movementInk. None of them is drawn by a shuffle: a look carries one only once the owner
// approves the look (MOVEMENT_REVIEW, movement-themes.js), so every seed draws what it drew before.
//
//   cartoon        inflated bubble letters: a thick keyline, a hard shadow, a fill lit from above and
//                  shaded with its hue turning (yellow to orange), a gloss, each letter bouncing
//   comic          comic-book title lettering: black keyline, Ben-Day dots shading the foot, hard offset
//   brutal         neo-brutalist: flat fill, black keyline, a hard black shadow set down and right
//   riso           two spot inks out of register, multiplied where they cross, the drum's dropout
//   scrawl         neo-expressionist marker caps, every letter its own angle, a scrawled underline
//   iridescent     thin-film colour across the word (colour-science.js), held off the ground, a streak
//   rainbow        a rainbow across the word, every band held to read on the ground
//   rainbow_stack  the seventies stack: copies in rainbow bands set down behind the letters
//   deco           Art Deco: a gold fill, an inline of the ground, a fine gold ring round each letter
//   ransom         a punk zine's ransom note: every letter on its own torn scrap, tilted
//   psy_rings      psychedelic: rings of vibrating colour round the letters (never the fill: rule 194)
import { iridescent, rainbow, holdFor, shadeShift, oklch, fromOklch, apca, addStops, hexToRgb } from "./colour-science.js";

export const MOVEMENT_FX = ["cartoon", "comic", "brutal", "riso", "scrawl", "iridescent", "rainbow", "rainbow_stack", "deco", "ransom", "psy_rings"];
/** What a treatment's own outline adds round each letter, both sides together, in ems (engine.js
 *  FX_OUTLINE), so the tracking opens enough that keylines never fuse two letters. */
export const MOVEMENT_OUTLINE = { cartoon: .2, comic: .14, brutal: .08, deco: .11, psy_rings: .34, rainbow_stack: .06 };
/** Treatments whose letters carry their own ground (a scrap, a keyline thick enough to be one): the engine's
 *  dark-type rule counts them as plates (engine.js harmonise onPlate), and a movement look's full ad keeps its
 *  letters' own colour with them (fullad.js fullStyle) instead of trading it for black or white. */
export const MOVEMENT_PLATED = ["ransom", "cartoon", "comic", "brutal"];

const hash = (i, k, s = 1) => { const v = Math.sin(i * 12.9898 + k * 78.233 + s * 3.17) * 43758.5453; return v - Math.floor(v); };
const lumOf = hex => { const [r, g, b] = hexToRgb(hex || "#000000"); return (.2126 * r + .7152 * g + .0722 * b) / 255; };

/** Paints treatment fx with the sprite's own tools (A, from inkSprite); false for one it does not know. */
export function movementInk(fx, A) {
  if (!MOVEMENT_FX.includes(fx)) return false;
  const { ctx, each, fillAll, strokeAll, noShadow, chars, size, pad, asc, desc, inkW, by, p, ink, darkInk, accent, shadowCol, shade, contrastOf, rrect } = A;
  const W = ctx.canvas.width, H = ctx.canvas.height, T = ctx.getTransform();
  /** A layer the size of the sprite, under the sprite's own transform (its skew), drawn back at the end. */
  const layer = () => { const c = A.canvas ? A.canvas(W, H) : Object.assign(document.createElement("canvas"), { width: W, height: H }); const x = c.getContext("2d"); x.setTransform(T); x.font = ctx.font; x.textBaseline = "alphabetic"; x.lineJoin = "round"; x.miterLimit = 2; return { c, x }; };
  const put = (L, op = "source-over") => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = op; ctx.drawImage(L.c, 0, 0); ctx.restore(); };
  /** Each letter drawn about its own middle, with a bounce, a tilt and a scale of its own (always the
   *  same for the same letter in the same place). */
  const eachJ = (x, amt, fn) => each((ch, cx, cy, col, i) => {
    const w = x.measureText(ch).width, dy = (i % 2 ? 1 : -1) * size * .045 * amt + (hash(i, ch.charCodeAt(0)) - .5) * size * .03 * amt;
    const rot = (hash(i, ch.charCodeAt(0), 2) - .5) * .16 * amt + (i % 2 ? .025 : -.025) * amt, sc = 1 + (hash(i, ch.charCodeAt(0), 3) - .5) * .08 * amt;
    x.save(); x.translate(cx + w / 2, cy + dy); x.rotate(rot); x.scale(sc, sc); fn(ch, -w / 2, 0, col, i, w); x.restore();
  });
  const keyOf = () => p.keyline || (darkInk ? "#ffffff" : (lumOf(p.ground) < .25 ? "#0b0614" : fromOklch(.2, .06, oklch(p.ground).h)));
  switch (fx) {
    case "cartoon": {
      // inflated letters: the shadow, the keyline, the fill lit from above, a gloss; all bouncing
      const key = keyOf(), d = size * .075, lw = size * .2;
      const S = layer(); S.x.fillStyle = key; S.x.strokeStyle = key; S.x.lineWidth = lw;
      eachJ(S.x, 1, (ch, x, y) => { S.x.translate(d * .55, d); S.x.strokeText(ch, x, y); S.x.fillText(ch, x, y); });
      const K = layer(); K.x.strokeStyle = key; K.x.lineWidth = lw; eachJ(K.x, 1, (ch, x, y) => K.x.strokeText(ch, x, y));
      const F = layer();
      eachJ(F.x, 1, (ch, x, y, col) => { const g = F.x.createLinearGradient(0, y - asc, 0, y + desc * .2); g.addColorStop(0, shadeShift(col, .12)); g.addColorStop(.5, col); g.addColorStop(1, shadeShift(col, -.14)); F.x.fillStyle = g; F.x.fillText(ch, x, y); });
      F.x.globalCompositeOperation = "source-atop"; F.x.fillStyle = "rgba(255,255,255,.72)";
      eachJ(F.x, 1, (ch, x, y, col, i, w) => { F.x.beginPath(); F.x.ellipse(x + w * .32, y - asc * .7, w * .2, asc * .085, -.45, 0, Math.PI * 2); F.x.fill(); });
      put(S); put(K); put(F); return true;
    }
    case "comic": {
      // a comic title: Ben-Day dots shading each letter's foot, a black keyline, a hard offset in the deep colour
      const key = "#111111", d = size * .07, lw = size * .12, deep = p.plate && contrastOf(p.plate, p.ground) > 1.6 ? p.plate : shade(accent, -.4);
      ctx.save(); ctx.translate(d, d); strokeAll(key, lw); fillAll(deep); ctx.restore();
      strokeAll(key, lw);
      const F = layer(); each((ch, x, y, col) => { F.x.fillStyle = col; F.x.fillText(ch, x, y); });
      F.x.globalCompositeOperation = "source-atop";
      const s = Math.max(3, size * .075);
      each((ch, x, y, col) => {
        F.x.fillStyle = shadeShift(col, -.2); const w = F.x.measureText(ch).width;
        for (let yy = y - asc * .55; yy < y + desc * .3; yy += s) for (let xx = x - s; xx < x + w + s; xx += s) {
          const t = (yy - (y - asc * .55)) / (asc * .55 + desc * .3), off = (Math.round(yy / s) % 2) * s / 2;
          F.x.beginPath(); F.x.arc(xx + off, yy, s * .48 * Math.min(1, .25 + t), 0, Math.PI * 2); F.x.fill();
        }
      });
      put(F); return true;
    }
    case "brutal": {
      const key = "#0a0a0a", d = size * .085, lw = size * .08;
      ctx.save(); ctx.translate(d, d); strokeAll(key, lw); fillAll(key); ctx.restore();
      strokeAll(key, lw); fillAll(); return true;
    }
    case "riso": {
      // the second ink set down and right by a hair, the first over it; multiplied, so the overlap is the
      // two inks together; specks of both knocked out where the drum ran dry
      const second = (p.inks && p.inks[1]) || (contrastOf(accent, ink) > 1.4 ? accent : shade(ink, .4)), d = size * .045;
      ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.translate(d, d * .55); fillAll(second); ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = "multiply"; fillAll(); ctx.restore();
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "destination-out";
      const n = Math.round(W * H / (size * size) * 60);
      for (let i = 0; i < n; i++) { ctx.globalAlpha = .25 + .5 * hash(i, 7); ctx.fillRect(hash(i, 1) * W, hash(i, 2) * H, size * .012 * (1 + hash(i, 3)), size * .012 * (1 + hash(i, 4))); }
      ctx.restore(); return true;
    }
    case "scrawl": {
      // marker caps set by hand: every letter its own tilt and height, a scrawled double underline
      eachJ(ctx, 1.8, (ch, x, y, col) => { ctx.fillStyle = col; ctx.fillText(ch, x, y); });
      const ul = contrastOf(accent, p.ground) >= 2 ? accent : ink;
      ctx.save(); ctx.strokeStyle = ul; ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let k = 0; k < 2; k++) {
        ctx.lineWidth = size * (k ? .035 : .055); ctx.beginPath();
        const y0 = by + desc * (.25 + k * .5), x0 = pad - size * .05 + k * size * .2, x1 = pad + inkW * (k ? .8 : 1.02);
        ctx.moveTo(x0, y0 + size * .02);
        for (let s = 1; s <= 8; s++) ctx.lineTo(x0 + (x1 - x0) * s / 8, y0 + (hash(s, k, 9) - .5) * size * .05 - s * size * .004);
        ctx.stroke();
      }
      ctx.restore(); return true;
    }
    case "iridescent": {
      // the film's colours across the word, held away from the ground so they read on it, a white streak
      // where the light catches, the shadow laid behind afterwards
      const stops = holdFor(iridescent(18, darkInk ? "beetle" : "foil"), p.ground, 60, { asGround: true });
      const g = ctx.createLinearGradient(pad, pad, pad + inkW, pad + asc * 1.6); addStops(g, stops);
      const F = layer(); F.x.fillStyle = g; each((ch, x, y) => F.x.fillText(ch, x, y));
      F.x.globalCompositeOperation = "source-atop";
      const s = F.x.createLinearGradient(0, pad, 0, pad + asc + desc); s.addColorStop(0, "rgba(255,255,255,0)"); s.addColorStop(.28, "rgba(255,255,255,.6)"); s.addColorStop(.4, "rgba(255,255,255,0)");
      F.x.fillStyle = s; F.x.fillRect(-W, -H, W * 3, H * 3);
      F.x.globalCompositeOperation = "destination-over"; F.x.shadowColor = shadowCol; F.x.shadowBlur = size * .1; F.x.shadowOffsetY = size * .04; F.x.fillStyle = darkInk ? "#ffffff" : "#000000";
      each((ch, x, y) => F.x.fillText(ch, x, y));
      put(F); return true;
    }
    case "rainbow": {
      const stops = holdFor(rainbow(14, { kind: darkInk ? "deep" : "vivid", from: 15, span: 290 }), p.ground, 60, { asGround: true });
      const g = ctx.createLinearGradient(pad, 0, pad + inkW, 0); addStops(g, stops);
      ctx.shadowColor = shadowCol; ctx.shadowBlur = size * .1; ctx.shadowOffsetY = size * .04; fillAll(g); noShadow(); return true;
    }
    case "rainbow_stack": {
      // five copies in rainbow bands, the furthest first, each set down and right of the one in front
      const bands = rainbow(5, { kind: "vivid", from: 20, span: 230 }), d = Math.max(2, size * .045);
      for (let k = bands.length; k >= 1; k--) { ctx.save(); ctx.translate(d * k * .8, d * k); fillAll(bands[k - 1].hex); ctx.restore(); }
      fillAll(); return true;
    }
    case "deco": {
      // a fine gold ring round each letter, the ground showing between, the gold fill, an inline
      const gold = p.gold || (oklch(accent).h > 60 && oklch(accent).h < 110 ? accent : "#d4af37");
      strokeAll(gold, size * .11); strokeAll(p.ground, size * .07);
      const g = ctx.createLinearGradient(0, pad, 0, pad + asc);
      [[0, shadeShift(gold, .2)], [.45, gold], [.52, shadeShift(gold, -.22)], [.62, shadeShift(gold, .14)], [1, shadeShift(gold, -.1)]].forEach(([o, c2]) => g.addColorStop(o, c2));
      fillAll(g);
      ctx.save(); ctx.globalCompositeOperation = "source-atop"; strokeAll(p.ground, Math.max(1, size * .02)); ctx.restore();
      fillAll(g); ctx.save(); ctx.globalCompositeOperation = "source-atop"; strokeAll(p.ground, Math.max(1, size * .018)); ctx.restore();
      return true;
    }
    case "ransom": {
      // every letter on its own scrap of paper, torn, tilted, in the zine's few papers; the letter in
      // whichever ink reads best on its scrap
      const papers = p.scraps || ["#ffffff", "#111111", accent, "#efe6cf", "#ffe600"];
      eachJ(ctx, 1.3, (ch, x, y, col, i, w) => {
        const paper = papers[(i * 7 + ch.charCodeAt(0)) % papers.length], mx = size * .09, top = y - asc * .82 - mx, bot = y + mx * .7, l = x - mx, r = x + w + mx;
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = size * .05; ctx.shadowOffsetY = size * .02; ctx.fillStyle = paper; ctx.beginPath(); ctx.moveTo(l, top);
        for (let s = 1; s <= 5; s++) ctx.lineTo(l + (r - l) * s / 5, top + (hash(i, s, 4) - .5) * size * .05);
        for (let s = 1; s <= 4; s++) ctx.lineTo(r + (hash(i, s, 5) - .5) * size * .05, top + (bot - top) * s / 4);
        for (let s = 4; s >= 0; s--) ctx.lineTo(l + (r - l) * s / 5, bot + (hash(i, s, 6) - .5) * size * .05);
        ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.fillStyle = [col, "#111111", "#ffffff"].sort((a, b) => Math.abs(apca(b, paper)) - Math.abs(apca(a, paper)))[0];
        ctx.fillText(ch, x, y);
      });
      return true;
    }
    case "psy_rings": {
      // rings of colour round the letters, each a neighbour of the next in hue at one lightness, so they buzz
      const R = p.inks && p.inks.length >= 3 ? p.inks : [accent, p.plate || shade(accent, -.3), p.light || "#ffffff"];
      strokeAll(R[2], size * .34); strokeAll(R[1], size * .24); strokeAll(R[0], size * .14); fillAll(); return true;
    }
  }
  return false;
}
