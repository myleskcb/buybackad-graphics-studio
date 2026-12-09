// COLOUR SCIENCE: the maths under the house's gradients, rainbows, iridescence and contrast
// (DESIGN-LAW 194; docs/COLOR-THEORY.md, "Gradients that travel", "Iridescence", "Contrast that sells").
//
// The owner, 2026-12-05: "learn more color theory, good color matches, good contrasts.. good rainbows?
// irredescent? multi gradients", then "more styles.. like cartoon lettering/theme ... pop styling...
// minimal", "these are designer styled". Rule 5 kept gradients inside one hue because the only
// multi-hue gradients the library had were sRGB blends: navy into orange through brown, blue into
// yellow through grey, a rainbow whose green band is three times its yellow one. None of that is a
// property of travelling hue; it is a property of travelling it in the wrong space and the wrong way
// round. Everything here is pure (no DOM), so the painters, the audits and Node share one answer.
//
//   oklch / fromOklch       colour in OKLCH, back to hex with the chroma eased into gamut (CSS Color 4)
//   cusp / maxChroma        the most colourful a hue can be, and at a given lightness
//   ramp                    a multi-stop gradient sampled in OKLCH: hue the safe way round, vividness
//                           held relative to what each hue can reach, stops spaced by perceived distance
//   rainbow                 even, vivid, pastel, neon and spectral rainbows, equal bands to the eye
//   thinFilm / iridescent   soap-bubble and oil-slick colour from thin-film interference, not guessed
//   GRADIENTS               named designer gradients, each with the ink that reads best on it (words that sit
//                           on one hold it with holdFor: no one ink reads on both a light end and a deep one)
//   wcag / apca / bestInk   contrast as a ratio and as APCA's Lc, the ink that wins on a whole ramp
//   harmony                 the colour schemes, solved in OKLCH and fitted to the screen
//   vibrates / muddy / twin the three faults: complements that buzz, warm hues gone brown, near-twins

const TAU = Math.PI * 2, D = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

// ------------------------------------------------------------------ sRGB, OKLab, OKLCH
export function hexToRgb(hex) {
  let s = String(hex).trim().replace(/^#/, "");
  if (s.length === 3) s = [...s].map(c => c + c).join("");
  return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) || 0);
}
export const toLinear = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
export const fromLinear = v => { v = clamp(v, 0, 1); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)); };
export const rgbToHex = rgb => "#" + rgb.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");

/** Linear sRGB to OKLab (Ottosson 2020). */
export function linToLab([r, g, b]) {
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b);
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b);
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
/** OKLab to linear sRGB, unclipped (a channel outside 0..1 is out of the screen's gamut). */
export function labToLin([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}
export const oklab = hex => linToLab(hexToRgb(hex).map(toLinear));
export function oklch(hex) {
  const [L, a, b] = oklab(hex);
  return { L, C: Math.hypot(a, b), h: (Math.atan2(b, a) / D + 360) % 360 };
}
const lchToLab = (L, C, h) => [L, C * Math.cos(h * D), C * Math.sin(h * D)];
const inGamut = lin => lin.every(v => v >= -1e-4 && v <= 1 + 1e-4);
/** Distance in OKLab: .02 is about the smallest step an eye sees side by side. */
export const deltaE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
export const deltaEHex = (a, b) => deltaE(oklab(a), oklab(b));

/** OKLCH to hex. Out of gamut, the chroma is eased down at the same lightness and hue until clipping
 *  what is left moves the colour by less than a just-noticeable step (CSS Color 4's gamut mapping): a
 *  too-vivid blue stays blue and as light, never the purple or the cyan a per-channel clip makes. */
export function fromOklch(L, C, h) {
  L = clamp(L, 0, 1);
  if (L >= 1) return "#ffffff";
  if (L <= 0) return "#000000";
  const clipHex = lin => rgbToHex(lin.map(fromLinear));
  let lin = labToLin(lchToLab(L, C, h));
  if (inGamut(lin)) return clipHex(lin);
  let lo = 0, hi = C;
  while (hi - lo > 1e-4) {
    const mid = (lo + hi) / 2, cur = labToLin(lchToLab(L, mid, h));
    if (inGamut(cur)) { lo = mid; continue; }
    const clipped = linToLab(cur.map(v => clamp(v, 0, 1)));
    if (deltaE(clipped, lchToLab(L, mid, h)) < .02) { lo = mid; lin = cur; } else hi = mid;
  }
  return clipHex(labToLin(lchToLab(L, lo, h)));
}
/** The most chroma hue h holds at lightness L on an sRGB screen. */
export function maxChroma(L, h) {
  if (L <= 0 || L >= 1) return 0;
  let lo = 0, hi = .4;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (inGamut(labToLin(lchToLab(L, mid, h)))) lo = mid; else hi = mid; }
  return lo;
}
const CUSPS = new Map();
/** A hue's cusp: the lightness at which it is most colourful, and that chroma. Yellow peaks near L .97,
 *  blue near .45: the reason a rainbow at one lightness is either dull or out of gamut. */
export function cusp(h) {
  const k = Math.round(((h % 360) + 360) % 360);
  if (CUSPS.has(k)) return CUSPS.get(k);
  let best = { L: .5, C: 0 };
  for (let L = .2; L <= .995; L += .005) { const C = maxChroma(L, k); if (C > best.C) best = { L, C }; }
  CUSPS.set(k, best);
  return best;
}

// ------------------------------------------------------------------ hue paths
/** The signed turn from hue a to hue b: "shorter", "longer", "cw" (hue rising) or "ccw". */
export function hueTurn(a, b, way = "shorter") {
  const d = ((b - a) % 360 + 360) % 360;                       // 0..360, rising
  if (way === "cw") return d;
  if (way === "ccw") return d ? d - 360 : 0;                  // the same hue is no turn, not a full loop
  const short = d > 180 ? d - 360 : d;
  return way === "longer" ? (short > 0 ? short - 360 : short + 360) : short;
}
/** Where a dark-to-mid path through the yellows and yellow-greens turns brown or olive: hue 70-130
 *  under L .72 (rule 103's muddy floors, in OKLCH). A sweep between a warm and a cool hue goes the
 *  other way round, through red, magenta and violet, which hold their colour at every depth. */
export function mudOnPath(h0, turn, L0, L1) {
  for (let i = 1; i < 24; i++) {
    const t = i / 24, h = ((h0 + turn * t) % 360 + 360) % 360, L = lerp(L0, L1, t);
    if (h >= 70 && h <= 130 && L < .72) return true;
  }
  return false;
}
export function safeTurn(a, b, L0 = .6, L1 = .6) {
  const s = hueTurn(a.h ?? a, b.h ?? b, "shorter");
  if (!mudOnPath(a.h ?? a, s, L0, L1)) return s;
  const l = hueTurn(a.h ?? a, b.h ?? b, "longer");
  return mudOnPath(a.h ?? a, l, L0, L1) ? s : l;
}

// ------------------------------------------------------------------ ramps
/** A stop as given: a hex, or { L, C, h } (C may be "max" or a share of the hue's gamut via rel). */
function asLch(s) {
  if (typeof s === "string") return oklch(s);
  const out = { L: s.L, h: s.h ?? 0, C: s.C ?? 0 };
  if (s.rel != null) out.C = s.rel * maxChroma(s.L, out.h);
  return out;
}
/** A gradient through any number of stops, sampled in OKLCH into n hex colours a canvas can blend
 *  between without leaving the path (sRGB blending between two neighbours n apart is invisible).
 *  opts.way: "safe" (default: the shorter way unless it passes through olive or brown), "shorter",
 *    "longer", "cw", "ccw", or an array of one way per segment.
 *  opts.vivid: hold the share of each hue's gamut (relative chroma) instead of absolute chroma, so a
 *    path from a vivid yellow to a vivid blue stays vivid through green instead of dipping where the
 *    screen can show less: the difference between a rainbow and a muddy one.
 *  opts.even: re-space the samples so each step is the same perceived distance, so no band (green in a
 *    naive rainbow) looks wider than the rest.
 *    The spacing is measured on the path as asked, before gamut mapping: equal for a vivid path (in gamut
 *    by construction), only near-equal for one that asks for more chroma than the screen holds.
 *  opts.ease: a function of t for the whole ramp (e.g. smoothstep for a softer middle).
 *  opts.mud: what a muddy sample does (rule 103's floors): "lift" (default) raises it to where its hue is
 *    still its colour; "turn" first turns it toward copper (hue 40) at its own depth, as a painter's
 *    shadow does, for a dark ramp where a lifted stop would be a pale stripe; "allow" leaves it.
 *  Returns [{ t, hex }] with t in 0..1; n is at least 2. */
export function ramp(stops, n = 32, opts = {}) {
  n = Math.max(2, Math.round(n) || 2);
  const S = stops.map(asLch), segs = S.length - 1, way = opts.way || "safe", vivid = !!opts.vivid;
  if (!segs) return [{ t: 0, hex: fromOklch(S[0].L, S[0].C, S[0].h) }, { t: 1, hex: fromOklch(S[0].L, S[0].C, S[0].h) }];
  const turns = S.slice(0, -1).map((a, i) => {
    const b = S[i + 1], w = Array.isArray(way) ? way[i] : way;
    if (a.C < .02) return 0;                                    // a neutral end takes the other's hue
    if (b.C < .02) return 0;
    return w === "safe" ? safeTurn(a, b, a.L, b.L) : hueTurn(a.h, b.h, w);
  });
  const rel = vivid ? S.map(s => s.C / Math.max(1e-4, maxChroma(s.L, s.h))) : null;
  const at = u => {                                             // u in 0..1 along the stops
    const x = clamp(u, 0, 1) * segs, i = Math.min(segs - 1, Math.floor(x)), t = x - i, a = S[i], b = S[i + 1];
    let h;
    if (a.C < .02 && b.C >= .02) h = b.h; else if (b.C < .02 && a.C >= .02) h = a.h; else h = a.h + turns[i] * t;
    const L = lerp(a.L, b.L, t);
    const C = vivid ? Math.min(lerp(rel[i], rel[i + 1], t), 1) * maxChroma(L, h) : lerp(a.C, b.C, t);
    return { L, C, h: ((h % 360) + 360) % 360 };
  };
  const ease = opts.ease || (t => t);
  let us = Array.from({ length: n }, (_, k) => ease(k / (n - 1)));
  if (opts.even) {
    const fine = 240, pts = Array.from({ length: fine + 1 }, (_, k) => { const c = at(k / fine); return lchToLab(c.L, c.C, c.h); });
    const cum = [0];
    for (let k = 1; k <= fine; k++) cum.push(cum[k - 1] + deltaE(pts[k - 1], pts[k]));
    const total = cum[fine] || 1;
    us = us.map(t => {                                          // the u at which a share t of the distance is covered
      const goal = t * total;
      let k = 1;
      while (k < fine && cum[k] < goal) k++;
      const f = (goal - cum[k - 1]) / Math.max(1e-9, cum[k] - cum[k - 1]);
      return (k - 1 + clamp(f, 0, 1)) / fine;
    });
  }
  return us.map((u, k) => {
    const c = at(u);
    let hex = fromOklch(c.L, c.C, c.h), L = c.L;
    // never a muddy sample (unless opts.mud is "allow"): a warm hue under its floor is lifted to where it is
    // still its colour, so a ramp passes through the yellows only as light as yellow can be; or, "turn",
    // it turns toward copper at its own depth first
    let h = c.h;
    if (opts.mud === "turn") for (let i = 0; i < 40 && muddy(hex) && Math.abs(h - 40) > 2; i++) { h += h > 40 && h < 220 ? -3 : 3; hex = fromOklch(L, Math.min(c.C, maxChroma(L, h)), h); }
    if (opts.mud !== "allow") for (let i = 0; i < 40 && muddy(hex); i++) { L = Math.min(.98, L + .01); hex = fromOklch(L, Math.min(c.C, maxChroma(L, h)), h); }
    return { t: k / (n - 1), hex, L, C: c.C, h };
  });
}
/** Colour stops on a canvas gradient (linear, radial or conic) from a ramp. */
export function addStops(g, rampStops) { for (const s of rampStops) g.addColorStop(s.t, s.hex); return g; }
/** The colour a ramp shows at t (0..1), blended between its two nearest samples in OKLab. */
export function rampAt(rampStops, t) {
  const n = rampStops.length, x = clamp(t, 0, 1) * (n - 1), i = Math.min(n - 2, Math.floor(x)), f = x - i;
  const p = oklab(rampStops[i].hex), q = oklab(rampStops[i + 1].hex);
  return rgbToHex(labToLin([lerp(p[0], q[0], f), lerp(p[1], q[1], f), lerp(p[2], q[2], f)]).map(fromLinear));
}

// ------------------------------------------------------------------ rainbows
/** A rainbow of n colours from hue `from` through `span` degrees (negative runs the other way).
 *  kind "vivid":    every hue near its cusp, lightness following the cusps (yellow light, blue deep),
 *                   smoothed so no band jumps: the classic rainbow, at full strength, bands equal.
 *  kind "even":     one lightness (L), each hue at the same share of its gamut: a calm, even rainbow
 *                   that type of one colour reads on everywhere.
 *  kind "pastel":   L .9, a modest share: sorbet, Y2K, holographic stationery.
 *  kind "neon":     L .78 at full share, meant for a black ground (it glows there and buzzes on white).
 *  kind "deep":     L .5, for white type on top of it.
 *  kind "spectral": the colour of each wavelength 420-650 nm, as a prism shows it, lightness levelled.
 *  Stops are re-spaced to equal perceived distance. */
export function rainbow(n = 24, { kind = "vivid", from = 25, span = 300, L = .72, share = .92 } = {}) {
  if (!["vivid", "even", "pastel", "neon", "deep", "spectral"].includes(kind)) kind = "vivid";
  if (kind === "spectral") {
    const raw = Array.from({ length: 64 }, (_, i) => { const lam = 420 + 230 * i / 63, [X, Y, Z] = cmf(lam); return linToLab(xyzToLin([X, Y, Z])); });
    const stops = raw.map(([, a, b]) => { const h = (Math.atan2(b, a) / D + 360) % 360, C = Math.hypot(a, b); return { L: .7, h, rel: Math.min(1, .55 + 4 * C) }; });
    return ramp(stops.filter((_, i) => i % 3 === 0), n, { way: "shorter", vivid: true, even: true });
  }
  const k = Math.max(3, Math.round(Math.abs(span) / 30)), stops = [];
  for (let i = 0; i <= k; i++) {
    const h = ((from + span * i / k) % 360 + 360) % 360;
    if (kind === "vivid") {
      // the cusp's lightness pulled a third of the way toward .72, so yellow is light but not white
      // and blue is deep but not navy; 95% of the gamut at that lightness
      const c = cusp(h), Lh = lerp(c.L, .72, .35);
      stops.push({ L: Lh, h, rel: .95 });
    } else if (kind === "even") stops.push({ L, h, rel: share });
    else if (kind === "pastel") stops.push({ L: .9, h, rel: .55 });
    else if (kind === "neon") stops.push({ L: .78, h, rel: 1 });
    // a deep rainbow lifts its yellows to where they are still yellow (at L .5 they are olive and khaki)
    else if (kind === "deep") stops.push({ L: h >= 50 && h <= 155 ? .72 : .5, h, rel: .9 });
  }
  return ramp(stops, n, { way: span >= 0 ? "cw" : "ccw", vivid: true, even: true });
}

// ------------------------------------------------------------------ iridescence (thin-film interference)
/** CIE 1931 2° colour matching at wavelength lam (nm): Wyman, Sloan and Shirley's (2013) multi-lobe
 *  fit, within a percent or two of the tables, so no table ships. */
export function cmf(lam) {
  const g = (x, mu, s1, s2) => { const s = x < mu ? s1 : s2; return Math.exp(-.5 * ((x - mu) / s) ** 2); };
  return [
    1.056 * g(lam, 599.8, 37.9, 31) + .362 * g(lam, 442, 16, 26.7) - .065 * g(lam, 501.1, 20.4, 26.2),
    .821 * g(lam, 568.8, 46.9, 40.5) + .286 * g(lam, 530.9, 16.3, 31.1),
    1.217 * g(lam, 437, 11.8, 36) + .681 * g(lam, 459, 26, 13.8),
  ];
}
const xyzToLin = ([X, Y, Z]) => [3.2404542 * X - 1.5371385 * Y - .4985314 * Z, -.969266 * X + 1.8760108 * Y + .041556 * Z, .0556434 * X - .2040259 * Y + 1.0572252 * Z];
let WHITE = null;
/** The light a film d nm thick reflects, as linear sRGB, white-balanced so a perfect mirror is white.
 *  Two-interface Airy reflectance: a film of index nf (1.33 soap, 1.45 oil on water reads alike) in
 *  air, at incidence angle deg; the phase is 4π·nf·d·cosθt / λ, with the half-wave flip at one face.
 *  Thin (under ~100 nm) it is black, then white, amber, magenta, blue, green, and so on in Newton's
 *  order of colours, the bands paling as the film thickens. */
export function thinFilm(d, { nf = 1.33, nOut = 1, nSub = 1, angle = 0 } = {}) {
  const sinT = Math.sin(angle * D) * nOut / nf, cosT = Math.sqrt(1 - sinT * sinT);
  const r1 = (nOut - nf) / (nOut + nf), r2 = (nf - nSub) / (nf + nSub);
  const sum = [0, 0, 0], ref = [0, 0, 0];
  for (let lam = 380; lam <= 780; lam += 5) {
    const delta = 4 * Math.PI * nf * d * cosT / lam;
    const R = (r1 * r1 + r2 * r2 + 2 * r1 * r2 * Math.cos(delta)) / (1 + r1 * r1 * r2 * r2 + 2 * r1 * r2 * Math.cos(delta));
    const c = cmf(lam);
    for (let k = 0; k < 3; k++) { sum[k] += R * c[k]; ref[k] += c[k]; }
  }
  if (!WHITE) WHITE = xyzToLin(ref);
  const lin = xyzToLin(sum);
  return lin.map((v, k) => Math.max(0, v / WHITE[k]));
}
/** Iridescent stops: the film's colours from d0 to d1 nm, read for hue and relative colourfulness, then
 *  redrawn at a lightness band and a strength a design can use (a real film reflects 4-16% of the
 *  light: true to hue, far too dark to print).
 *  preset "soap":  L .70-.90, a bubble's pastel sheen (films 250-750 nm)
 *  preset "oil":   L .30-.62 on a dark ground, saturated teal, magenta and gold bands (300-900 nm)
 *  preset "pearl": L .86-.96, barely coloured, nacre (200-520 nm)
 *  preset "beetle": L .36-.60, a scarab shell: green, teal, blue, violet, magenta (the film from 430 down to 325 nm, nf 1.56, its second order)
 *  preset "foil":  L .78-.92, the holographic-sticker sweep (350-1000 nm), strongest colour */
export const IRIDESCENT_PRESETS = {
  soap: { d0: 250, d1: 750, L: [.7, .9], share: .7, nf: 1.33 },
  oil: { d0: 300, d1: 900, L: [.3, .62], share: .95, nf: 1.45 },
  pearl: { d0: 200, d1: 520, L: [.86, .96], share: .32, nf: 1.5 },
  beetle: { d0: 430, d1: 325, L: [.36, .6], share: .95, nf: 1.56 },
  foil: { d0: 350, d1: 1000, L: [.78, .92], share: .78, nf: 1.38 },
};
export function iridescent(n = 32, preset = "soap", over = {}) {
  const P = { ...(IRIDESCENT_PRESETS[preset] || IRIDESCENT_PRESETS.soap), ...over };
  const raw = Array.from({ length: 96 }, (_, i) => {
    const d = lerp(P.d0, P.d1, i / 95), lab = linToLab(thinFilm(d, { nf: P.nf, angle: P.angle || 0 }));
    return { L: lab[0], C: Math.hypot(lab[1], lab[2]), h: (Math.atan2(lab[2], lab[1]) / D + 360) % 360 };
  });
  const Ls = raw.map(r => r.L), lo = Math.min(...Ls), hi = Math.max(...Ls), Cmax = Math.max(...raw.map(r => r.C)) || 1;
  const stops = raw.map(r => {
    // a film's straw and amber bands drawn dark are brown and olive. On a light film (soap, foil, pearl) they are
    // lifted to where they are gold; a dark film (oil, beetle) has no room to lift them without a pale khaki stripe
    // among its deep bands, so there they turn to copper (hue 40) at their own depth, as an oil slick's bronze does
    const L0 = lerp(P.L[0], P.L[1], hi > lo ? (r.L - lo) / (hi - lo) : .5), yellow = r.h >= 55 && r.h <= 135, light = P.L[1] >= .8;
    const L = yellow && light ? Math.max(L0, .74) : L0, h = yellow && !light ? 40 : r.h;
    // the film's weakest bands are lifted toward its strongest (a real film's grey and bronze bands read as dirt
    // at design size): every band keeps its hue and its order, none falls under 60% of the preset's strength
    return { L, h, rel: clamp(P.share * (.6 + .4 * r.C / Cmax), 0, 1) };
  });
  // every few nanometres the hue may run round the short way only: Newton's order, never a jump
  return ramp(stops.filter((_, i) => i % 3 === 0), n, { way: "shorter", vivid: true, even: true, mud: P.L[1] >= .8 ? "lift" : "turn" });
}

// ------------------------------------------------------------------ contrast
export function relLum(hex) { const [r, g, b] = hexToRgb(hex).map(toLinear); return .2126 * r + .7152 * g + .0722 * b; }
/** WCAG 2's ratio, 1 to 21. */
export function wcag(a, b) { const x = relLum(a), y = relLum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
/** APCA (0.0.98G-4g) lightness contrast Lc of text on a ground: +for dark text on light, -for light on
 *  dark. |Lc| 90 reads at any size, 75 is body text, 60 a headline, 45 display type over 36 px, 30 the
 *  least for a big shape that is not words. Unlike WCAG's ratio it knows that white on a mid orange is
 *  stronger than black on it, and that dark grounds need more difference than light ones. */
export function apca(text, bg) {
  const Y = hex => { const [r, g, b] = hexToRgb(hex).map(v => (v / 255) ** 2.4); return .2126729 * r + .7151522 * g + .072175 * b; };
  const soft = y => y < .022 ? y + (.022 - y) ** 1.414 : y;
  const t = soft(Y(text)), g = soft(Y(bg));
  if (Math.abs(g - t) < .0005) return 0;
  if (g > t) { const s = (g ** .56 - t ** .57) * 1.14; return s < .1 ? 0 : (s - .027) * 100; }
  const s = (g ** .65 - t ** .62) * 1.14;
  return s > -.1 ? 0 : (s + .027) * 100;
}
export const APCA_FLOOR = { body: 75, headline: 60, display: 45, shape: 30 };
/** The ink of the candidates whose weakest point over every colour of the ground (a ramp's stops, or one
 *  hex) is strongest by APCA, with that weakest |Lc| and WCAG ratio. */
export function bestInk(ground, candidates = ["#ffffff", "#111111"]) {
  const G = (Array.isArray(ground) ? ground : [ground]).map(s => s.hex || s);
  let best = null;
  for (const ink of candidates) {
    const lc = Math.min(...G.map(g => Math.abs(apca(ink, g)))), cr = Math.min(...G.map(g => wcag(ink, g)));
    if (!best || lc > best.lc) best = { ink, lc, cr };
  }
  return best;
}

// ------------------------------------------------------------------ harmony
/** A colour scheme round base (hex), solved in OKLCH: every colour at the base's share of its own hue's
 *  gamut, so a scheme is as vivid in its blue as in its yellow, and fitted to the screen.
 *  complementary 180 (split the lightness: one deep, one light, or it vibrates); split ±150 (rule 41's
 *  ±160 is its tighter cousin); triadic ±120 (pop art's red, yellow, blue); square 90s; analogous ±30;
 *  analogous_accent (±30 and the complement, small); tonal (one hue, five depths: the minimal look);
 *  neutral_pop (warm paper, ink, one loud colour); duotone (a deep and a light of two hues 150 apart). */
export function harmony(base, scheme = "split") {
  const b = oklch(base), rel = clamp(b.C / Math.max(1e-4, maxChroma(b.L, b.h)), .15, 1);
  const at = (dh, L = b.L, r = rel) => { const h = (b.h + dh + 360) % 360; return fromOklch(L, r * maxChroma(L, h), h); };
  switch (scheme) {
    case "complementary": return [base, at(180, b.L < .6 ? Math.min(.92, b.L + .35) : Math.max(.3, b.L - .35))];
    case "split": return [base, at(150), at(-150)];
    case "triadic": return [base, at(120), at(-120)];
    case "square": return [base, at(90), at(180), at(270)];
    case "analogous": return [at(-30), base, at(30)];
    case "analogous_accent": return [at(-30), base, at(30), at(180, b.L < .6 ? .85 : .4, 1)];
    case "tonal": return [.22, .38, .55, .75, .93].map(L => fromOklch(L, rel * maxChroma(L, b.h), b.h));
    case "neutral_pop": return [fromOklch(.96, .012, 85), fromOklch(.18, .02, b.h), at(0, b.L, Math.max(rel, .9))];
    case "duotone": return [at(0, .28, .85), at(150, .9, .8)];
    default: return [base];
  }
}

// ------------------------------------------------------------------ the three faults
/** Two colours that buzz when they touch: both vivid, far apart in hue, near in lightness (red type on
 *  green, blue on orange). A pop look may use it on a shape on purpose; never for words. */
export function vibrates(a, b) {
  const p = oklch(a), q = oklch(b), dh = Math.abs(hueTurn(p.h, q.h));
  return p.C > .1 && q.C > .1 && dh > 100 && Math.abs(p.L - q.L) < .1;
}
/** A warm hue too dark to be itself: orange gone rust, gold khaki, yellow olive (rule 103's floors). */
export function muddy(hex) {
  const c = oklch(hex), y = relLum(hex), h = c.h;
  const floor = h >= 35 && h < 45 ? .12 : h >= 45 && h < 65 ? .2 : h >= 65 && h < 105 ? .33 : h >= 105 && h < 120 ? .3 : h >= 120 && h < 140 ? .22 : 0;
  return c.C > .04 && y < floor;
}
/** Two colours that read as one at a glance (a scheme that repeats another): OKLab distance under .06. */
export const twin = (a, b, tol = .06) => deltaEHex(a, b) < tol;

/** A ramp held for one ink: each stop's lightness moved away from the ink, its hue kept and its chroma
 *  refitted, until the ink reads on it at APCA |Lc| floor (60, a headline). The designer's rule for words
 *  over a travelling gradient: let the hue move and hold the value. A ramp from magenta to gold under
 *  white words becomes magenta to a deep amber; under black ones, a pink to a light gold. */
export function holdFor(rampStops, ink, floor = APCA_FLOOR.headline, { asGround = false } = {}) {
  // asGround: the stops are the words and `ink` is the ground they stand on (a rainbow headline)
  const dark = relLum(ink) < .18, lc = hex => Math.abs(asGround ? apca(hex, ink) : apca(ink, hex));
  return rampStops.map(s => {
    const c = s.h != null ? s : { ...oklch(s.hex), t: s.t };
    let L = c.L, h = c.h, hex = s.hex;
    const rel = Math.min(1, c.C / Math.max(1e-4, maxChroma(c.L, c.h)));
    for (let i = 0; i < 80 && lc(hex) < floor; i++) {
      L = clamp(L + (dark ? .01 : -.01), .08, .98);
      hex = fromOklch(L, rel * maxChroma(L, h), h);
      // a warm hue pushed dark turns toward orange and red as a painter's shadow does (hue shifting),
      // never down its own hue into khaki and olive: gold under white words goes amber, then rust-red
      for (let k = 0; k < 30 && muddy(hex) && h > 30 && h < 140; k++) { h -= 3; hex = fromOklch(L, rel * maxChroma(L, h), h); }
    }
    return { ...s, hex, L, C: oklch(hex).C, h };
  });
}

/** A colour shaded the way an illustrator shades: lighter or darker by dL of OKLCH lightness, its hue
 *  turning as it goes (up to 30 degrees): darker toward red or violet, lighter toward yellow or cyan,
 *  whichever is nearer. A yellow letter's foot goes orange, not olive; a blue one's goes violet; a
 *  pink one's top goes peach. Chroma refitted to what the new tone can hold. */
export function shadeShift(hex, dL) {
  const c = oklch(hex);
  if (c.C < .03) return fromOklch(clamp(c.L + dL, 0, 1), c.C, c.h);
  const targets = dL < 0 ? [30, 290] : [100, 195];
  const turn = targets.map(t => hueTurn(c.h, t)).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  const h = c.h + Math.sign(turn) * Math.min(Math.abs(turn), Math.abs(dL) * 120, 30), L = clamp(c.L + dL, .04, .985);
  const rel = Math.min(1, c.C / Math.max(1e-4, maxChroma(c.L, c.h)));
  return fromOklch(L, rel * maxChroma(L, (h + 360) % 360), (h + 360) % 360);
}

/** A ramp's report card: its weakest APCA for the given ink, whether any stop is muddy, the widest
 *  perceived step between neighbours (banding), and the hue it travels. */
export function auditRamp(rampStops, ink) {
  const hexes = rampStops.map(s => s.hex), labs = hexes.map(oklab);
  let step = 0;
  for (let i = 1; i < labs.length; i++) step = Math.max(step, deltaE(labs[i - 1], labs[i]));
  const hs = rampStops.map(s => s.h ?? oklch(s.hex).h);
  let travel = 0;
  for (let i = 1; i < hs.length; i++) travel += Math.abs(hueTurn(hs[i - 1], hs[i]));
  return { lc: ink ? Math.min(...hexes.map(g => Math.abs(apca(ink, g)))) : null, muddy: hexes.filter(muddy).length, step: +step.toFixed(3), travel: Math.round(travel) };
}

// ------------------------------------------------------------------ the gradient library
/** Named gradients a designer would reach for, each a path in OKLCH (stops, the way round each segment)
 *  and the ink that reads on all of it. They travel hue on purpose and never through mud: warm to cool
 *  goes by magenta and violet, a light ramp may pass through the yellows, a dark one never does. */
const g = (label, stops, way = "safe", vivid = true) => ({ label, stops, way, vivid });
export const GRADIENTS = {
  sunset_strip: g("Sunset strip", [{ L: .5, h: 350, rel: .95 }, { L: .64, h: 25, rel: 1 }, { L: .8, h: 60, rel: 1 }, { L: .93, h: 95, rel: .85 }]),
  ultraviolet: g("Ultraviolet", [{ L: .28, h: 275, rel: .9 }, { L: .45, h: 305, rel: 1 }, { L: .66, h: 350, rel: 1 }]),
  aurora: g("Aurora", [{ L: .2, h: 265, rel: .8 }, { L: .5, h: 210, rel: .95 }, { L: .78, h: 160, rel: .9 }, { L: .6, h: 300, rel: .8 }]),
  ocean_drive: g("Ocean drive", [{ L: .78, h: 215, rel: .9 }, { L: .66, h: 285, rel: .85 }, { L: .74, h: 350, rel: .9 }], "safe"),
  citrus: g("Citrus", [{ L: .93, h: 125, rel: .9 }, { L: .9, h: 100, rel: 1 }, { L: .76, h: 60, rel: 1 }, { L: .66, h: 35, rel: 1 }]),
  social_glow: g("Social glow", [{ L: .88, h: 90, rel: .95 }, { L: .74, h: 55, rel: 1 }, { L: .6, h: 15, rel: 1 }, { L: .55, h: 345, rel: 1 }, { L: .45, h: 305, rel: .95 }, { L: .5, h: 270, rel: .9 }], ["ccw", "ccw", "ccw", "ccw", "ccw"]),
  lagoon: g("Lagoon", [{ L: .9, h: 175, rel: .7 }, { L: .72, h: 210, rel: .95 }, { L: .48, h: 255, rel: .95 }]),
  volcano: g("Volcano", [{ L: .3, h: 20, rel: .9 }, { L: .58, h: 35, rel: 1 }, { L: .8, h: 65, rel: 1 }]),
  sorbet: g("Sorbet", [{ L: .9, h: 350, rel: .45 }, { L: .91, h: 50, rel: .5 }, { L: .93, h: 110, rel: .45 }, { L: .9, h: 200, rel: .45 }]),
  electric: g("Electric", [{ L: .42, h: 268, rel: 1 }, { L: .62, h: 245, rel: 1 }, { L: .86, h: 200, rel: .95 }]),
  candy: g("Candy", [{ L: .7, h: 345, rel: 1 }, { L: .66, h: 310, rel: 1 }, { L: .7, h: 275, rel: .95 }]),
  lime_mint: g("Lime mint", [{ L: .94, h: 120, rel: 1 }, { L: .86, h: 160, rel: .9 }, { L: .78, h: 190, rel: .85 }]),
  night_heat: g("Night heat", [{ L: .16, h: 280, rel: .7 }, { L: .38, h: 330, rel: .95 }, { L: .62, h: 30, rel: 1 }]),
  mint_lilac: g("Mint lilac", [{ L: .92, h: 165, rel: .55 }, { L: .86, h: 300, rel: .5 }]),
};
/** A named gradient as n stops, with the ink (white or near-black) that reads on every one of them. */
export function gradient(key, n = 32) {
  const G = GRADIENTS[key];
  if (!G) return null;
  const stops = ramp(G.stops, n, { way: G.way, vivid: G.vivid, even: true });
  return { key, label: G.label, stops, ...bestInk(stops, ["#ffffff", "#141418"]) };
}
