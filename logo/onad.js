/* THE CUSTOMER'S LOGO ON AN AD AND ITS VIDEO (DESIGN-LAW 191).

   The owner, 2026-12-05: "logo implementation into buying ads and videos as a feature for the top plan", "can be
   matching colors (solid or gradient fill) to match the color kit from the theme you choose.. or check box use
   original colors.. or smart colors and shows 2-3 colors from your kit to show what matches".

   One module for both places a logo goes on an ad: Easy Mode's full ad (full-ad-studio.js) and the video maker
   (motion/app.js). Both draw the same badge (the logo's side-by-side lockup on a pill, motion/fullad.js
   st.claim_logo), in one of three colourings:

   - smart (the default): up to three sets made of the KIT's own colours (the logo's pair), each held to the
     engine's contrasts and to standing off the ad, ranked by how well they sit with the ad's theme. The page shows
     each as its swatches, so the customer sees which of their colours match; the first is used until one is tapped.
   - theme: the logo in the ad's own colours (the theme picked, or the look's), every role held as the engine holds
     a pair's (paletteFrom).
   - original: the logo exactly as it was made, its own pair and finish (the checkbox "My logo's own colours").

   Smart and theme take a fill: solid, or gradient (the words a sheen of their own colour, the accent and the plate
   running into the set's next colour that reads as well, the badge a sheen toward its light tone), every stop
   held to the contrast its role needs.

   The badge is anyone's to see on a preview; a download with it is Business's (netlify/lib/plans.mjs logoAds).
   Nothing here decides that: the pages ask the function (/export/check with logo: true). */
import * as E from "./engine.js";

const { contrast, mixHex, lumOf, paletteOf, paletteFrom } = E;

export const KIT_KEY = "pgfx_logo_kit";
export const OPTS_KEY = "pgfx_logo_onad";
export const COLOURINGS = { smart: "Smart match", theme: "The ad's colours", original: "My logo's own" };
export const FILLS = { solid: "Solid", gradient: "Gradient" };
export const DEFAULTS = { on: true, colours: "smart", fill: "solid", pick: 0 };

/** the logo picked in the logo maker, or null */
export function kitDesign() {
  try { const k = JSON.parse(localStorage.getItem(KIT_KEY) || "null"); return k && k.design && k.design.t ? k.design : null; } catch (e) { return null; }
}
/** the customer's choices for the logo on their ads, shared by Easy Mode and the video maker */
export function readOpts() {
  let o = null; try { o = JSON.parse(localStorage.getItem(OPTS_KEY) || "null"); } catch (e) { /* private mode */ }
  return cleanOpts(o);
}
export function saveOpts(o) { try { localStorage.setItem(OPTS_KEY, JSON.stringify(cleanOpts(o))); } catch (e) { /* private mode */ } }
export function cleanOpts(o) {
  const x = o && typeof o === "object" ? o : {};
  return { on: x.on !== false, colours: COLOURINGS[x.colours] ? x.colours : DEFAULTS.colours, fill: FILLS[x.fill] ? x.fill : DEFAULTS.fill, pick: Math.max(0, Math.min(2, x.pick | 0)) };
}

/* ---------- colour ---------- */
const HEX = /^#[0-9a-f]{6}$/i;
const hex = v => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : null);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/** how far apart two colours look, roughly (0 to 441): under 48 reads as one colour on a badge */
const far = (a, b) => { const [r1, g1, b1] = rgb(a), [r2, g2, b2] = rgb(b), r = (r1 + r2) / 2; return Math.sqrt((2 + r / 256) * (r1 - r2) ** 2 + 4 * (g1 - g2) ** 2 + (2 + (255 - r) / 256) * (b1 - b2) ** 2) / 3; };
const same = (a, b) => far(a, b) < 48;
function hueOf(h) {
  const [r, g, b] = rgb(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < .08) return { h: 0, c: d };
  const k = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (k * 60 + 360) % 360, c: d };
}
/** how well two colours sit together, 0 to 1: one hue family, or one of them near grey */
function kin(a, b) {
  const A = hueOf(a), B = hueOf(b);
  if (A.c < .12 || B.c < .12) return .6;
  const dh = Math.min(Math.abs(A.h - B.h), 360 - Math.abs(A.h - B.h));
  return 1 - dh / 180;
}
const away = G => (lumOf(G) < .4 ? "#ffffff" : "#000000");

/** The ad's colours as a set ({ ground, light, ink, accent, plate, plate_ink }): fullStyle writes them on every
 *  full ad's style (st.colors), a house pair's and a video look's alike. */
export function themeOf(st) {
  const c = (st && (st.colors || st)) || {}, out = {};
  for (const k of ["ground", "light", "ink", "accent", "plate", "plate_ink"]) { const v = hex(c[k]); if (v) out[k] = v; }
  if (!out.ground) out.ground = "#101316";
  if (!out.ink) out.ink = away(out.ground);
  if (!out.accent) out.accent = out.ink;
  if (!out.plate) out.plate = out.accent;
  return out;
}

/** The kit's colours: the logo's own pair, as the engine paints it. */
export function kitColours(design) {
  const K = paletteOf(design && design.pair);
  return { K, list: [K.G, K.I, K.A, K.P].filter((c, i, a) => a.findIndex(x => same(x, c)) === i) };
}

/** A set ready for the engine: its roles (paletteFrom), the swatches it shows, and what it is called. */
const setOf = (id, name, c, swatches, theirs = []) => ({ id, name, colors: c, P: paletteFrom(c), swatches: swatches.filter((x, i, a) => x && a.findIndex(y => y && same(x, y)) === i), theirs });

/** SMART: up to three sets from the kit's own colours that read on a badge and stand off the ad, the ones that sit
 *  best with the ad's theme first. Each is new (none is the logo's own set, which is "original"). */
export function smartSets(design, st) {
  const T = themeOf(st), { K, list } = kitColours(design), out = [];
  const best = (on, min, pref, not = []) => pref.find(c => c && contrast(c, on) >= min && !not.some(n => same(n, c))) || null;
  const words = [K.I, K.A, K.P, K.G, K.Q];
  // 1. the kit's colours on the ad's own ground: the badge sits in the ad, the lettering and the edge are yours
  {
    const G = T.ground, I = best(G, 4.5, words), A = I && best(G, 3, [K.A, K.P, K.I, K.G], [I]);
    if (I) out.push(setOf("ground", "Your colours on the ad's ground", { ground: G, light: T.light, ink: I, accent: A || I, plate: A || I, plate_ink: G }, [G, I, A || I], [G]));
  }
  // 2. the kit's ground and lettering with the ad's accent: your badge, the ad's colour running through it
  {
    const G = K.G, I = best(G, 4.5, [K.I, K.Q, away(G)]), A = best(G, 3, [T.accent, T.plate, T.ink], [I]);
    if (I && A && !same(A, K.A)) out.push(setOf("accent", "Yours, with the ad's accent", { ground: G, light: K.L, ink: I, accent: A, plate: A, plate_ink: G }, [G, I, A], [A]));
  }
  // 3. the kit's accent as the badge: a bright tag of your colour, your ground and lettering on it
  {
    const G = !same(K.A, K.I) ? K.A : K.P, I = best(G, 4.5, [K.G, K.I, K.Q, away(G)], [G]), A = I && best(G, 3, [K.G, K.I, K.Q, T.ink], [I, G]);
    if (I && !same(G, K.G)) out.push(setOf("tag", "Your accent as the badge", { ground: G, light: mixHex(G, away(G), .2), ink: I, accent: A || I, plate: A || I, plate_ink: G }, [G, I, A || I]));
  }
  // 4. the kit's lettering colour as the badge, the kit's ground for the words: the logo turned over
  {
    const G = K.I, I = best(G, 4.5, [K.G, K.A, K.P, away(G)], [G]), A = I && best(G, 3, [K.A, K.P, K.G], [I, G]);
    if (I) out.push(setOf("reverse", "Your logo turned over", { ground: G, light: mixHex(G, away(G), .14), ink: I, accent: A || I, plate: A || I, plate_ink: G }, [G, I, A || I]));
  }
  // each scored: the words' contrast (capped), the badge standing off the ad (by its ground or its edge),
  // the set sitting with the theme (its ground and its accent beside the ad's), and how much of the kit it keeps
  for (const s of out) {
    const P = s.P, stand = Math.max(contrast(P.G, T.ground), contrast(P.A, T.ground));
    s.stand = stand;
    s.score = Math.min(contrast(P.I, P.G), 9) / 9 + Math.min(stand, 4) / 4 * 1.4 + (kin(P.A, T.accent) + kin(P.G, T.ground)) * .7
      + list.filter(c => [P.G, P.I, P.A].some(x => same(x, c))).length / Math.max(1, list.length) * .6;
  }
  const seen = [], ranked = out.filter(s => s.stand >= 2.2).sort((a, b) => b.score - a.score)
    .filter(s => { const k = [s.P.G, s.P.I, s.P.A]; if (seen.some(o => o.every((c, i) => same(c, k[i])))) return false; seen.push(k); return true; });
  return ranked.slice(0, 3);
}

/** The set the logo wears for these choices: { P, swatches, name, finish }. */
export function setFor(design, st, opts) {
  const o = cleanOpts(opts);
  if (o.colours === "original") { const P = paletteOf(design.pair); return { id: "original", name: COLOURINGS.original, P, swatches: [P.G, P.I, P.A].filter((x, i, a) => a.findIndex(y => same(x, y)) === i), own: true }; }
  if (o.colours === "smart") { const S = smartSets(design, st); if (S.length) return S[Math.min(o.pick, S.length - 1)]; }
  const T = themeOf(st);
  return setOf("theme", COLOURINGS.theme, T, [T.ground, T.ink, T.accent]);
}

/* ---------- the gradient fill ---------- */
/** A role's gradient: its colour into the set's next colour that reads as well on the ground (or a sheen toward
 *  more contrast), both stops held to min. */
function gradOf(c, G, min, pool, sheenOnly = false) {
  const partner = sheenOnly ? null : pool.find(x => x && !same(x, c) && !same(x, G) && contrast(x, G) >= min);
  let end = partner ? mixHex(c, partner, .72) : mixHex(c, away(G), .32);
  if (contrast(end, G) < min) end = mixHex(c, away(G), .32);
  if (contrast(end, G) < min) return c;
  // the lighter stop on top, as light falls
  return lumOf(end) > lumOf(c) ? { grad: [end, c] } : { grad: [c, end] };
}
/** The engine's roles with the gradient fill: the words a sheen of their own colour, the accent and the plate into
 *  the set's next colour, the ground a sheen toward its light tone that keeps the words at 4.5:1. */
export function gradientRoles(P, pool = []) {
  const all = [P.A, P.P, P.I, ...pool].filter(Boolean);
  let top = mixHex(P.G, P.L || away(P.G), .55);
  for (let t = .55; t > 0 && (contrast(P.I, top) < 4.5 || contrast(P.A, top) < 3); t -= .1) top = mixHex(P.G, P.L || away(P.G), t);
  const G = same(top, P.G) || contrast(P.I, top) < 4.5 ? P.G : { grad: [top, P.G] };
  return { ...P, G, I: gradOf(P.I, P.G, 4.5, all, true), A: gradOf(P.A, P.G, 3, all), P: gradOf(P.P, P.G, 2, all), solid: { G: P.G, I: P.I, A: P.A, P: P.P } };
}

/* ---------- the badge ---------- */
const cache = new Map();
const glyphsAt = new URL("./glyphs/", import.meta.url).href;
/** The badge: the logo's name beside its mark (form "horizontal") on a pill of its ground, edged in its accent,
 *  H tall, as a canvas (motion/fullad.js st.claim_logo). Cached by everything that changes it. */
export function badge(design, st, opts, { H = 320 } = {}) {
  if (!design) return Promise.resolve(null);
  const o = cleanOpts(opts), set = setFor(design, st, o), grad = !set.own && o.fill === "gradient";
  const P = grad ? gradientRoles(set.P, Object.values(set.colors || {})) : set.P;
  const d = { ...design, ...(set.own ? {} : { finish: "flat" }) };
  const key = JSON.stringify([d, set.own ? "own" : [set.P.G, set.P.I, set.P.A, set.P.P, set.P.Q, set.P.L], grad, H]);
  if (!cache.has(key)) cache.set(key, (async () => {
    const faces = {};
    for (const f of E.facesOf(d)) faces[f] = (await import(glyphsAt + f + ".js")).default;
    const r = E.logoSvg(d, faces, { form: "horizontal", bg: false, pad: 0, palette: set.own ? null : P });
    const url = URL.createObjectURL(new Blob([r.svg], { type: "image/svg+xml" }));
    try {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const ih = H * .62, iw = r.w * ih / r.h, W = Math.round(iw + H * .62), c = document.createElement("canvas");
      c.width = W; c.height = H;
      const x = c.getContext("2d"), q = H / 2, edge = Math.max(3, Math.round(H * .029));
      const paint = v => { if (v && typeof v === "object" && v.grad) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, v.grad[0]); g.addColorStop(1, v.grad[1]); return g; } return v; };
      x.beginPath(); x.roundRect ? x.roundRect(edge / 2 + 1, edge / 2 + 1, W - edge - 2, H - edge - 2, q - edge / 2) : x.rect(edge / 2 + 1, edge / 2 + 1, W - edge - 2, H - edge - 2);
      x.fillStyle = paint(P.G); x.fill(); x.lineWidth = edge; x.strokeStyle = paint(P.A); x.stroke();
      x.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
      c.logoSet = { id: set.id, name: set.name, swatches: set.swatches, fill: grad ? "gradient" : "solid" };
      return c;
    } finally { URL.revokeObjectURL(url); }
  })().catch(e => { console.warn("logo on the ad:", e); cache.delete(key); return null; }));
  return cache.get(key);
}

/** The choices as a little form (the same markup in Easy Mode and the video maker; each page styles it):
 *  the switch, the colourings, the smart sets as swatches, the fill. ids are prefixed by `pre`. */
export function formHtml(design, st, opts, { pre = "lg", business = false, logoHref = "../logo/" } = {}) {
  const o = cleanOpts(opts), esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  if (!design) return `<a class="lg-make" href="${esc(logoHref)}">Make a logo for your ads: it takes the badge at the top</a>`;
  const tag = business ? "" : ` <span class="lg-plan" title="Downloading an ad or a video with your logo comes with Business">Business</span>`;
  const smart = o.colours === "smart" ? smartSets(design, st) : [];
  const dots = cs => cs.map(c => `<i style="background:${esc(c)}"></i>`).join("");
  return `<div class="lg-box" id="${pre}-box">
    <label class="lg-on"><input type="checkbox" id="${pre}-on"${o.on ? " checked" : ""}> Your logo on the ad${tag} <a href="${esc(logoHref)}" class="lg-change">change it</a></label>
    <div class="lg-opts"${o.on ? "" : " hidden"}>
      <label class="lg-own"><input type="checkbox" id="${pre}-own"${o.colours === "original" ? " checked" : ""}> My logo's own colours</label>
      <div class="lg-row"${o.colours === "original" ? " hidden" : ""}>
        <div class="lg-seg" role="radiogroup" aria-label="Logo colours">${["smart", "theme"].map(k => `<button type="button" role="radio" data-lg-colours="${k}" aria-checked="${o.colours === k}">${COLOURINGS[k]}</button>`).join("")}</div>
        <div class="lg-seg" role="radiogroup" aria-label="Logo fill">${Object.entries(FILLS).map(([k, v]) => `<button type="button" role="radio" data-lg-fill="${k}" aria-checked="${o.fill === k}">${v}</button>`).join("")}</div>
      </div>
      ${smart.length ? `<div class="lg-sets" role="radiogroup" aria-label="Colours from your kit that match this ad">${smart.map((s, i) => `<button type="button" role="radio" data-lg-pick="${i}" aria-checked="${Math.min(o.pick, smart.length - 1) === i}" title="${esc(s.name)}" aria-label="${esc(s.name)}">${dots(s.swatches)}</button>`).join("")}<span class="lg-note">from your kit, matched to this ad</span></div>` : ""}
    </div>
  </div>`;
}
/** Wires formHtml's controls: every change is saved and handed to `changed(opts)`. */
export function wireForm(root, pre, changed) {
  const q = s => root.querySelector(s), o = readOpts(), done = () => { saveOpts(o); changed(readOpts()); };
  const on = q(`#${pre}-on`); if (on) on.addEventListener("change", () => { o.on = on.checked; done(); });
  const own = q(`#${pre}-own`); if (own) own.addEventListener("change", () => { o.colours = own.checked ? "original" : "smart"; o.pick = 0; done(); });
  root.querySelectorAll("[data-lg-colours]").forEach(b => b.addEventListener("click", () => { o.colours = b.dataset.lgColours; o.pick = 0; done(); }));
  root.querySelectorAll("[data-lg-fill]").forEach(b => b.addEventListener("click", () => { o.fill = b.dataset.lgFill; done(); }));
  root.querySelectorAll("[data-lg-pick]").forEach(b => b.addEventListener("click", () => { o.pick = +b.dataset.lgPick | 0; done(); }));
}
