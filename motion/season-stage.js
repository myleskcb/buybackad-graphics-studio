// FullAd's continuous square layout. A stage selects lighting and choreography.
// All words, product IDs, marks and contact data belong to the calling style.
import { canvas, drawPhone, formatNumber, inkSprite, loadFonts, lum, perksSprite, pointsOf, trim, turn3dReady } from "./engine.js";
import { FONTS } from "./catalog.js";
import { everydayFilm, everydayLayouts } from "./everyday/catalog.js";
import { prepareTurn, turnFor, paintTurn } from "./everyday/portable.js";
import { NEW_YEAR, bursts, fireworks } from "./season.js";
import { fixedOffer } from "./shop-offer.js";
import { ledge, ornament } from "./seasonal-art.js";
import { STAGE_LAYOUTS } from "./stage-layout.js";
import { FILMS, accents, directCues } from "./commercial.js";
import { movement, blocking, environment, animateWords, wordBoxes } from "./commercial-motion.js";
import { HOUSE_COLOURS } from "./house-colours.js";
import { sampleBuffer } from "./music.js";
import { excerpt, scoreCut, scoreStart } from "./song-cut.js";
import { TRACKS } from "./tracks.js";
import {yearFilm,yearLayouts,yearTrack} from "./year-studies.js";
import {chosenBackground,scoreBackground} from "./stage-backgrounds.js";

export const STAGES = [
  // key, name, display face, colourway, ground or clip, treatment, opening cue
  ["parcel", "Satin parcel", "gloock", "red_yellow", "ruby", "", 6],
  ["globe", "First snow", "gloock", "midnight_cyan", "polar", "", 2],
  ["pine", "Evergreen", "gloock", "green_gold", "city_gold", "", 4],
  ["mint", "Peppermint", "shrikhand", "red_yellow", "spiral", "", 1],
  ["box", "Boxing day", "bricolage", "red_yellow", "ruby", "", 6],
  ["snow", "Snow day", "shrikhand", "midnight_cyan", "polar", "", 4],
  ["deco", "Golden hour", "gloock", "black_gold", "phone_light", "ny06", 4],
  ["orbit", "Polar orbit", "unbounded", "midnight_cyan", "neon_street", "ny15", 2],
  ["clock", "Midnight in LA", "barlow-cond", "navy_gold", "city_aerial", "ny01", 3],
  ["lights", "Starlight", "unbounded", "purple_gold", "neon_street", "ny04", 1],
  ["toast", "Champagne", "gloock", "black_gold", "city_gold", "ny03", 4],
  ["frost", "Winter finale", "gloock", "navy_gold", "polar", "ny16", 1],
].map(([key, name, face, palette, ground, festive, shot]) => ({
  key,
  name,
  face,
  palette,
  ground,
  festive,
  shot,
  season: festive ? "new_year" : "christmas",
  clip: ["ruby", "polar", "spiral"].includes(ground) ? "" : "clip_" + ground,
}));
export const stageSubjects = ["iphone", "ipad", "mac", "macdesk"];
export function stageFor(st) {
  if (!st?.season_stage || st.aspect !== "1:1" || (st.subject && !stageSubjects.includes(st.subject))) return;
  const day=everydayFilm(st.season_stage);
  if (day) return { ...day, clip:chosenBackground(day,st), ...(st.stage_type==="house"?{house:true,face:"barlow-cond"}:{}) };
  const year=yearFilm(st.season_stage);
  if (year) return {
    ...year, native: true,
    clip: chosenBackground(year, st),
    festive: !fixedOffer(st) && NEW_YEAR.some((v) => v.id === st.stage_effect) ? st.stage_effect : year.festive,
    ...(st.stage_type === "house" ? {house:true, face:"barlow-cond"} : {}),
  };
  const scene = STAGES.find((v) => v.key === st.season_stage) || FILMS.find((v) => v.key === st.season_stage);
  let s = scene && st.stage_type === "house" ? { ...scene, face: "barlow-cond", house: true } : scene;
  if (s && fixedOffer(st)) s = { ...s, native: true, clip: "" };
  // Dated campaigns can pair a set with any of the sixteen New Year scores.
  if (s && !s.kind && st.season === "new_year" && NEW_YEAR.some((v) => v.id === st.festive))
    return { ...s, season: "new_year", festive: st.festive };
  return s;
}
const label = "schibsted",
  images = {},
  pending = {},
  ready = new Set(),
  attacks = new Map();
const attackKey = (s, st, track) => scoreStart(s, track) ? [track, s.musicStart, st.duration].join(":") : track;
async function prepareFilm(s, st) {
  if (!s.kind) return;
  if (s.accessory) {
    const directory = "../assets/cutouts/";
    await Promise.all([art(s.accessory, directory), art(s.companion, directory)]);
  }
  const track = st.cue_track || st.track;
  const key = attackKey(s, st, track);
  if (!attacks.has(key) && (yearTrack(track) || TRACKS.some(t => t.id === track))) {
    const audio = await sampleBuffer("tracks/" + track);
    if (audio) attacks.set(key, accents(scoreCut(audio, s, track, st.duration)));
  }
}
async function art(key, directory = "./stage-art/") {
  if (images[key]) return;
  if (!pending[key])
    pending[key] = (async () => {
      const img = new Image();
      img.src = new URL(directory + key + ".webp", import.meta.url).href;
      try {
        await img.decode();
        images[key] = img;
      } finally {
        delete pending[key];
      }
    })();
  return pending[key];
}
export async function stageReady(st) {
  const s = stageFor(st);
  if (!s) return;
  const faces = [s.face, label];
  await Promise.all([
    !s.native && art("trims"),
    ...(!s.native && ["ruby", "polar"].includes(s.ground) ? [art(s.ground)] : []),
    prepareFilm(s, st),
    s.everyday && prepareTurn(st),
    loadFonts(faces),
    !st.subject || st.subject === "iphone" ? turn3dReady(st.phones) : null,
  ]);
  for (const id of faces) {
    const [fam, wt] = FONTS[id];
    if (
      ![...document.fonts].some(
        (f) => f.family.replace(/"/g, "") === fam && f.status === "loaded" && String(f.weight) === String(wt),
      )
    )
      throw Error("Stage font unavailable: " + id);
  }
  ready.add(s.native ? "native:" + s.key : s.key);
}
const tau = 2 * Math.PI,
  clamp = (x) => Math.max(0, Math.min(1, x)),
  quad = (x) => 1 - (1 - clamp(x)) ** 3;
function smooth(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
function rand(i) {
  const a = Math.sin(i * 41.491 + 5) * 23220;
  return a - Math.floor(a);
}
const crops = {
  red: [9, 40, 397, 359],
  foil: [436, 16, 370, 357],
  pine: [832, 72, 419, 268],
  cane: [36, 424, 342, 409],
  snowman: [456, 397, 317, 442],
  tree: [888, 391, 305, 449],
  ball: [42, 840, 347, 410],
  ice: [426, 844, 396, 407],
  star: [832, 847, 415, 395],
};
function bitmapTrim(c, kind, x, y, w, ang = 0, shadow = 0) {
  const src = crops[kind];
  if (!src || w <= 0) return;
  const h = (w * src[3]) / src[2];
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  if (shadow) {
    c.shadowColor = "#0f0009a6";
    c.shadowBlur = shadow;
    c.shadowOffsetY = shadow * 0.63;
    c.shadowOffsetX = shadow * 0.22;
  }
  c.drawImage(images.trims, ...src, -w / 2, -h / 2, w, h);
  c.restore();
}
function oval(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, tau);
  c.fill();
}
function grad(c, x, y, X, Y, colors) {
  const f = c.createLinearGradient(x, y, X, Y);
  colors.forEach((a, i) => f.addColorStop(i / (colors.length - 1), a));
  return f;
}
const brass = ["#a75c10", "#fadd94", "#fff8dc", "#e6ad49", "#a65b11", "#f9dc82"],
  velvet = ["#4f0011", "#d51529", "#ff4d67", "#b90522", "#650218", "#a51126"];
function halo(c, x, y, r, fill, aspect = 1) {
  c.save();
  c.translate(x, y);
  c.scale(1, aspect);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, fill);
  g.addColorStop(1, fill.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(-r, -r, r * 2, r * 2);
  c.restore();
}
function lens(c, x, y, r, f) {
  halo(c, x, y, r * 2, f + "66");
  c.save();
  c.translate(x, y);
  c.fillStyle = f;
  c.beginPath();
  c.moveTo(0, -r);
  for (let i = 1; i <= 4; i++) c.quadraticCurveTo(0, 0, Math.sin((tau * i) / 4) * r, -Math.cos((tau * i) / 4) * r);
  c.fill();
  c.restore();
}
// A band follows the physical width of the back. The upper 59% is protected.
// Partners never have a second bow. The tie faces the key light.
// Shop stages use the studio's vector ornaments. Their geometry follows the
// product pose, just like the optional artwork on the general-purpose stage.
function drawTrim(c, kind, x, y, w, ang = 0, shadow = 0, t) {
  if (w <= 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  c.scale(w / 100, w / 100);
  c.shadowColor = "#0c02114a";
  c.shadowBlur = shadow;
  c.shadowOffsetY = shadow * 0.6;
  const path = (d, color) => {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  };
  if (["cane", "tree", "snowman"].includes(kind)) {
    ornament(c, kind, 0, 0, kind === "tree" ? 68 : 57, t);
  } else if (kind === "ball") {
    c.fillStyle = grad(c, -8, 0, 8, 0, brass);
    c.fillRect(-8, -51, 16, 16);
    const g = c.createRadialGradient(-17, -22, 2, 0, 3, 44);
    ["#fff9dd", "#fe4055", "#b4001e", "#670019", "#ed2447"].forEach((v, i) => g.addColorStop([0, 0.12, 0.5, 0.87, 1][i], v));
    oval(c, 0, 3, 44, 44, g);
    oval(c, -15, -19, 5, 3, "#ffffffca");
  } else if (kind === "star") {
    const point = (i) => [Math.sin((i * tau) / 10) * (i % 2 ? 24 : 50), -Math.cos((i * tau) / 10) * (i % 2 ? 24 : 50)];
    for (let i = 0; i < 10; i++)
      path("M0 0L" + point(i) + " " + point(i + 1) + "Z", grad(c, 0, 0, ...point(i), i % 2 ? brass.slice(0, 3) : brass.slice(2)));
  } else if (kind === "ice") {
    c.lineCap = "round";
    c.lineWidth = 4.2;
    c.strokeStyle = grad(c, 0, -50, 0, 50, ["#97e9ff", "#ffffff", "#85bded"]);
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6);
      c.stroke(new Path2D("M0 0V-46M-11 -37L0 -26L11 -37M-8 -21L0 -13L8 -21"));
    }
  } else if (kind === "pine") {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      path("M0 9Q13 3 15 -17Q26 -9 50 -17Q42 -5 45 7Q25 6 23 20Q14 11 0 9", grad(c, 0, -10, 0, 23, ["#2ba770", "#03492d"]));
      c.restore();
    }
    for (const [X, Y] of [
      [-9, 5],
      [9, 5],
      [0, -8],
    ])
      oval(c, X, Y, 9, 9, grad(c, 0, Y - 9, 0, Y + 9, velvet));
  } else {
    const shades = kind === "foil" ? brass : velvet;
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      path("M0 -3Q17 11 38 32L23 29L20 43L0 7Z", grad(c, 6, 4, 32, 35, shades));
      path("M0 -2C35 -47 51 -39 49 -5C48 20 16 12 0 4Z", grad(c, 14, -26, 38, 12, shades));
      path("M7 0Q45 -22 46 -3Q43 12 7 0", grad(c, 8, -7, 8, 9, [shades[0], shades[4], shades[2]]));
      c.restore();
    }
    path("M-10 -10Q0 -16 10 -10L9 9Q0 13 -9 9Z", grad(c, -11, 0, 11, 0, shades));
  }
  c.restore();
}
function trimFor(s, t) {
  return s.native ? (c, kind, x, y, w, angle, shadow) => drawTrim(c, kind, x, y, w, angle, shadow, t) : bitmapTrim;
}

// Two scrolling planes with fixed building profiles. Keep lights above
// the offer, and move the near plane faster than the horizon.
function skyline(c, t, dark, hot, ink) {
  const towers = [145, 188, 118, 203, 261, 173, 207, 130, 168, 240, 202, 146, 219, 137, 192, 166];
  halo(c, 497, 390, 590, hot + "74", 0.42);
  for (const plane of [0, 1]) {
    const shift = t * (plane ? 22 : 8);
    for (let j = 0; j < 20; j++) {
      const x = 76 * j - shift,
        h = towers[(j + plane * 7) % towers.length] * (plane ? 0.61 : 1),
        y = 460 - h;
      c.fillStyle = plane ? dark : dark + "b8";
      c.fillRect(x, y, 72, h);
      if (j % 5 === 4) c.fillRect(x + 7, y - 19, 45, 22);
      c.fillStyle = hot + (plane ? "be" : "70");
      c.fillRect(x, y, 72, 2);
      for (let row = 1; row < h / 18; row++)
        for (let col = 0; col < 4; col++) {
          if ((col + row * 3 + j * 5) % 9 > 3) continue;
          c.fillStyle = (col % 2 ? ink : hot) + (plane ? "a8" : "69");
          c.fillRect(x + col * 16 + 6, y + row * 17, 10, 4);
        }
    }
  }
  c.fillStyle = grad(c, 0, 400, 0, 472, [dark + "00", dark]);
  c.fillRect(0, 400, 1000, 80);
}
function winterSet(c, t, ice, dark, hot) {
  halo(c, 500, 260, 570, ice ? "#46bfffce" : "#ed163ccb", 0.78);
  if (ice) {
    for (let i = 0; i < 2; i++) {
      c.save();
      c.translate(-t * (i ? 6 : 3), i * 47);
      c.fillStyle = grad(c, 0, 220, 0, 460, [i ? "#c8efff" : "#75bbe6", dark]);
      c.fill(
        new Path2D(
          i
            ? "M0 316L120 250L290 384L604 320L899 233L1100 345V470H0Z"
            : "M0 332L175 205L305 307L399 240L614 322L800 182L1100 349V470H0Z",
        ),
      );
      c.restore();
    }
    c.fillStyle = grad(c, 0, 425, 0, 545, ["#efffff", "#8fd3ee", dark]);
    c.fill(new Path2D("M0 435 Q247 395 508 443 T1000 425V545 H0Z"));
  } else {
    for (const x of [85, 182, 818, 915]) halo(c, x, 198, 54, hot + "49", 6);
    pedestal(c, 500, 481, 456, velvet);
  }
}
function sash(c, p, pose, t, kind, prop) {
  const [x, y, scale, angle, flip, , alpha] = pose,
    co = -Math.cos(flip);
  if (co < 0.3 || !kind) return;
  const w = p.w * scale * co,
    h = p.h * scale;
  c.save();
  c.translate(x, y);
  c.rotate((-angle * tau) / 360);
  c.translate(0, h * 0.265);
  c.globalAlpha *= clamp(alpha) * smooth((co - 0.3) / 0.22);
  const bh = w * 0.117,
    palette = kind === "foil" ? velvet : brass;
  c.shadowColor = "#15000e88";
  c.shadowBlur = w * 0.024;
  c.shadowOffsetY = w * 0.02;
  c.fillStyle = grad(c, 0, -bh / 2, 0, bh / 2, palette);
  c.fillRect(-w * 0.509, -bh / 2, w * 1.018, bh);
  c.shadowColor = "transparent";
  for (const side of [-1, 1]) {
    c.fillStyle = "#fff5bead";
    c.fillRect(-w * 0.5, bh * 0.38 * side, w, bh * 0.032);
  }
  const sw = ((t * 1.06) % 1.9) - 1;
  const g = grad(c, w * sw - bh, 0, w * sw + bh, 0, ["#ffffff00", "#ffffff95", "#ffffff00"]);
  c.fillStyle = g;
  c.fillRect(-w * 0.49, -bh * 0.5, w * 0.98, bh);
  prop(c, kind, 0.1 * w, 0.015 * w, w * (kind === "red" ? 0.56 : 0.46), -0.135, w * 0.036);
  c.restore();
}
function flurry(c, t, amount, front) {
  for (let i = 0; i < amount; i++) {
    let a = rand(i + 320),
      x = rand(i) * 1110 - 55 + 17 * Math.sin(t * 1.37 + i * 7);
    const y = ((rand(i + 54) + t * (0.05 + 0.074 * a)) % 1) * 1110 - 55;
    if (front && x > 202 && x < 798) continue;
    const r = front ? 5 + 6 * a : 1.3 + a * a * 3.5;
    oval(c, x, y, r, r, front ? "#f8ffff61" : "#ffffffbe");
  }
}
function garland(c, t, color, n = 40) {
  for (let i = 0; i < n; i++) {
    const y = rand(i) * 800,
      x = i % 2 ? 997 - rand(i + 73) * 266 : rand(i + 73) * 249;
    const r = 1.6 + Math.pow(rand(i + 33), 2) * 13;
    c.save();
    c.globalAlpha = 0.2 + 0.63 * (0.5 + 0.5 * Math.sin(2.4 * t + i));
    halo(c, x, y, r * 2.1, color + "a8");
    oval(c, x, y, r * 0.6, r * 0.6, color + "88");
    c.restore();
  }
}
function hanging(prop, c, t, kind, x, y, w, i) {
  const a = 0.092 * Math.cos(t * 2.92 + i) * Math.exp(-t * 0.49);
  c.save();
  c.translate(x, -16);
  c.rotate(a);
  c.fillStyle = grad(c, -1, 0, 1, 0, brass);
  c.fillRect(-1.5, 0, 3, y - w * 0.41);
  prop(c, kind, 0, y, w, -0.4 * a, w * 0.045);
  c.restore();
}
function pedestal(c, x, y, w, color) {
  const h = w * 0.083;
  c.fillStyle = grad(c, x - w, y, x + w, y, color);
  c.fillRect(x - w, y, w * 2, 510);
  oval(c, x, y + 12, w, h, "#c38227");
  oval(c, x, y + 5, w, h, "#ffe2a0");
  oval(c, x, y, w, h, grad(c, x, y - h, x, y + h, [color[1], color[0], color[1]]));
}
function peppermint(c, t) {
  c.fillStyle = "#ffefda";
  c.fillRect(0, 0, 1000, 1000);
  c.save();
  c.translate(500, 350);
  c.rotate(0.053 * t);
  for (let i = 0; i < 18; i++) {
    c.rotate(tau / 18);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(465, -20, 900, 430);
    c.lineTo(824, 606);
    c.quadraticCurveTo(460, 67, 0, 0);
    c.fillStyle = "#da1238";
    c.fill();
  }
  c.restore();
  halo(c, 500, 340, 510, "#fff2dbec");
}
function bubbles(c, t) {
  for (let i = 0; i < 86; i++) {
    let x = rand(i) * 1020 + 9 * Math.sin(t * 3 + i),
      y = 760 - ((rand(i + 102) + t * (0.049 + 0.115 * rand(i + 23))) % 1) * 820;
    const r = 2 + 19 * rand(i + 54) ** 3;
    c.save();
    c.strokeStyle = "#f7cf8b8a";
    c.lineWidth = 1.5;
    const g = c.createRadialGradient(x - r * 0.31, y - r * 0.32, 0, x, y, r);
    g.addColorStop(0, "#fff6c644");
    g.addColorStop(0.74, "#fbb13a04");
    g.addColorStop(1, "#fed58887");
    oval(c, x, y, r, r, g);
    c.stroke();
    oval(c, x - 0.36 * r, y - 0.55 * r, 0.25 * r, 0.125 * r, "#fff4cebd");
    c.restore();
  }
}
function dial(c, t, x, y, r, ratio) {
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 60; i++) {
    c.fillStyle = i % 5 ? "#ffe4a499" : "#fff2bc";
    let w = i % 5 ? 2 : 6;
    c.fillRect(-w / 2, -r, w, i % 5 ? 12 : 27);
    c.rotate(tau / 60);
  }
  c.beginPath();
  c.arc(0, 0, r + 12, 0, tau);
  c.lineWidth = 2;
  c.strokeStyle = "#ebb455";
  c.stroke();
  c.rotate(tau * (1 - 0.22 * (1 - ratio)));
  c.fillStyle = "#f9cd74";
  c.fillRect(-2, -r + 32, 4, 42);
  c.restore();
}
function box(c, x, y, w, h) {
  c.save();
  c.translate(x, y);
  c.fillStyle = grad(c, -w / 2, 0, w / 2, 0, ["#5a0012", "#cc112a", "#a20019", "#731123"]);
  c.fillRect(-w / 2, 0, w, h);
  c.fillStyle = grad(c, -w * 0.07, 0, w * 0.07, 0, brass);
  c.fillRect(-w * 0.07, 0, w * 0.14, h);
  c.fillStyle = "#ff9293";
  c.fillRect(-w / 2, 0, w, 3);
  c.restore();
}
function glass(c, x, y, r, front) {
  c.save();
  c.translate(x, y);
  const g = c.createRadialGradient(0, 0, r * 0.78, 0, 0, r);
  const color = front ? "#efffff" : "#93d8fc";
  g.addColorStop(0, color + "00");
  g.addColorStop(0.82, color + "23");
  g.addColorStop(0.97, color + "67");
  g.addColorStop(1, color + "ba");
  oval(c, 0, 0, r, r, g);
  if (front)
    for (let [a, b, w] of [
      [3.69, 4.27, 8],
      [3.55, 4, 3],
      [5.92, 6.55, 4],
      [4.92, 5.24, 4],
    ]) {
      c.beginPath();
      c.strokeStyle = "#ffffffbc";
      c.lineWidth = w;
      c.lineCap = "round";
      c.arc(0, 0, r - (w === 8 ? 18 : 30), a, b);
      c.stroke();
    }
  c.restore();
}
function band(c, t, front, lift = 0) {
  c.save();
  c.translate(500, 395 - lift);
  c.rotate(-0.28);
  let v = front ? 0 : Math.PI;
  const g = grad(c, -370, 0, 370, 0, ["#9092ff", "#4ae9ff", "#fff", "#40d6ff", "#434be6"]);
  for (const [j, w] of [
    [0, 7],
    [1, 2],
    [2, 1.5],
  ]) {
    c.beginPath();
    c.ellipse(0, 0, 331 + 19 * j, 89 + 14 * j, 0, v, v + Math.PI);
    c.strokeStyle = g;
    c.lineWidth = w;
    c.shadowColor = "#04dfff";
    c.shadowBlur = 24;
    c.stroke();
  }
  const a = (t * 4.6 + 1) % tau;
  if (a < Math.PI === front) lens(c, 331 * Math.cos(a), 89 * Math.sin(a), 26, "#ffffff");
  c.restore();
}

// The same measured lettering as every FullAd. Trim AFTER inkSprite has opened
// tight pairs. Fit by one scale for both axes. Never condense a line to fit.
function type(text, face, color, w, h, tracking = 0, colors = []) {
  const size = 144,
    p = { ink: color, accent: color, ground: "#101014" };
  const sp = inkSprite(text, colors, face, size, tracking, "flat", p);
  const c = trim(sp.c),
    k = Math.min(w / c.width, h / c.height);
  return { c, w: c.width * k, h: c.height * k, px: size * k, face, text };
}
function put(c, item, x, y) {
  c.drawImage(item.c, x - item.w / 2, y - item.h / 2, item.w, item.h);
}
function rect(x, y, w, h, k) {
  return [x - w / 2, y - h / 2, x + w / 2, y + h / 2].map((v) => v * k);
}
const colours = {
  green_gold: ["#03271d", "#ffdc87"],
  red_yellow: ["#520116", "#ffda89"],
  midnight_cyan: ["#031939", "#86f2ff"],
  black_gold: ["#100b07", "#fbd799"],
  purple_gold: ["#18062e", "#ffdc94"],
  navy_gold: ["#071732", "#ffda85"],
};

// A single text plane from frame zero, including the exact customer's badge.
// Nothing in this layout chooses a business or injects a contact destination.
export function planStage(ad, { numberPill, pin }) {
  const { st, W, H, phones } = ad,
    s = stageFor(st);
  if (!s) return;
  const standard = (message) => {
    ad.stageNote = message;
    return null;
  };
  const tabletop = !!st.subject && st.subject !== "iphone";
  if (W !== H || !phones.length || phones.length > 2 || phones.some((p) => !!p.meta?.flat !== tabletop))
    return standard("Choose one or two matching products in a square ad to use this stage.");
  if (!ready.has(s.native ? "native:" + s.key : s.key) || (s.clip && !ad.groundImg))
    return standard("Stage artwork or fonts could not load. Try the stage again.");
  if (st.feed_burst) return standard("Clear the text sticker to use the stage artwork.");
  const houseColors = HOUSE_COLOURS.find((row) => row.key === s.palette)?.colors;
  const [dark, hot] = (!s.native && colours[s.palette]) || [houseColors.ground, houseColors.accent],
    ink = s.native ? houseColors.ink : s.key === "mint" ? "#fff3da" : "#ffffff",
    k = W / 1000;
  const p = { ...ad.p, ground: dark, ink, accent: hot, plate: hot, plate_ink: dark };
  const plate = canvas(W, H),
    c = plate.getContext("2d"),
    R = {},
    px = {},
    left = [];
  c.scale(k, k);
  const set = (name, item, x, y, key = name) => {
    put(c, item, x, y);
    R[name] = rect(x, y, item.w, item.h, k);
    px[key] = item.px * k;
  };
  const img = !st.no_logo && st.claim_logo;
  // OfferUp fills a 652 × 728 gallery with the centre of our square.
  // Reserve the cropped sides plus breathing room. Art can still bleed.
  const offer = st.marketplace === "offerup";
  const table = s.everyday ? {...STAGE_LAYOUTS,...everydayLayouts} : s.path ? {...STAGE_LAYOUTS,...yearLayouts}:STAGE_LAYOUTS;
  const layoutId = Object.hasOwn(table, st.stage_layout) ? st.stage_layout : s.layout || "classic";
  const baseLayout = table[layoutId];
  const layout = layoutId === "medallion" && phones.length > 1 ? { ...baseLayout, camera: [716, 192, 0.7] } : baseLayout;
  const bottom = layout.footer ? 840 : layout.brandY || 0;
  const inset = offer ? 90 : 41,
    right = offer ? 1000 - inset : 956;
  const fitWidth = (width) => (offer ? Math.min(width, 1000 - 2 * inset) : width);
  const logo = !!(img?.width && img.height);
  const w = logo ? Math.min(215, (98 * img.width) / img.height) : 0;
  let claim = logo
    ? { c: img, w, h: (w * img.height) / img.width, px: 36 }
    : type(st.feed_claim || st.biz || "", label, ink, 216, 32, 0.024);
  // Everyday reserves an entire brand row. If the text does not fit a
  // logo-sized slot, use the available row before rejecting the design.
  // The right-hand block is at most 241 wide, including the location pin.
  if (s.everyday && !logo && claim.text && claim.px < 30)
    claim = type(claim.text, label, ink, right - inset - 241 - 48, 32, 0.024);
  c.save();
  c.shadowColor = "#00000099";
  c.shadowBlur = 9 * k;
  c.shadowOffsetY = 2 * k;
  if (logo || claim.text) set("claim", claim, inset + claim.w / 2, bottom + (logo ? 37 + claim.h / 2 : 63));
  const site = st.site || st.feed_site || "",
    place = st.feed_where || "";
  if (place || site) {
    const loc = type(place || site, label, ink, place ? 190 : 241, place ? 26 : 32, 0.045);
    const web = place && site ? type(site, label, ink, 241, 31, 0.01) : null;
    const x = right - loc.w / 2;
    set("footer", loc, x, bottom + 62);
    if (place) {
      pin(c, right - loc.w - 21, bottom + 62, 33, hot, dark);
      R.footer[0] -= 34 * k;
    }
    if (web) {
      put(c, web, right - web.w / 2, bottom + 107);
      R.footer[0] = Math.min(R.footer[0], (right - web.w) * k);
      R.footer[3] = (bottom + 107 + web.h / 2) * k;
      px.footer = Math.min(px.footer, web.px * k);
    }
  }
  c.restore();
  // Keep the buying phrase together. Measure both lines independently using
  // the same glyph spacing guard as a single-line headline.
  const prefix = s.house && /^(WE BUY |CASH FOR |SELL YOUR )/i.exec(st.headline);
  const [tx, ty, tw, th] = layout.title;
  const tracking = s.face === "shrikhand" ? 0.04 : s.house ? 0.016 : 0;
  const wordsInTitle = st.headline.trim().split(/\s+/);
  const cut = prefix ? prefix[0].trim().split(/\s+/).length : Math.ceil(wordsInTitle.length / 2);
  const lines =
    layout.split && wordsInTitle.length > cut
      ? [wordsInTitle.slice(0, cut).join(" "), wordsInTitle.slice(cut).join(" ")]
      : [st.headline];
  const titles = lines.map((row, i) => {
    const colors = !layout.paper && prefix ? row.split("").map((_, j) => (!i && j < prefix[0].length ? ink : hot)) : [];
    return type(
      row,
      s.face,
      layout.paper ? dark : ink,
      fitWidth(tw),
      (th - 14 * (lines.length - 1)) / lines.length,
      tracking,
      colors,
    );
  });
  const total = titles.reduce((h, item) => h + item.h, 0) + 14 * (titles.length - 1);
  const headlineRows = [],
    movingWords = [];
  c.save();
  c.shadowColor = layout.paper ? "transparent" : "#00000087";
  c.shadowOffsetY = 4 * k;
  c.shadowBlur = 12 * k;
  let y = ty - total / 2;
  for (const item of titles) {
    const x = layout.split ? tx - tw / 2 + item.w / 2 : tx;
    if (s.kind === "kinetic") movingWords.push(...wordBoxes(item, x, y));
    else put(c, item, x, y + item.h / 2);
    headlineRows.push({ text: item.text, rect: rect(x, y + item.h / 2, item.w, item.h, k) });
    y += item.h + 14;
  }
  const width = Math.max(...titles.map((a) => a.w));
  R.headline = rect(layout.split ? tx - tw / 2 + width / 2 : tx, ty, width, total, k);
  px.headline = Math.min(...titles.map((a) => a.px)) * k;
  c.restore();
  const [lx, ly, lw, lh] = layout.line,
    lineInk = layout.foil ? dark : hot;
  if (st.feed_line) set("line", type(st.feed_line, label, lineInk, fitWidth(lw), lh, 0.034), lx, ly);

  const points = pointsOf(st);
  if (!points.length) return standard("Add selling points to use this stage.");
  // The condition tabs and number use the same accent stock and top light.
  // Bare labels have no plate to light.
  const litPlate = true;
  const shape = s.house ? "tab" : "bare";
  const chips = perksSprite(points, 46, hot, layout.column ? "l" : "c", !layout.column, label, litPlate, {
    shape,
    ink,
    ground: dark,
  });
  const [pc, py, pw, ph] = layout.perks;
  const scale = Math.min(fitWidth(pw) / chips.w, ph / chips.h, 1),
    cx = pc - (layout.split ? pw : chips.w * scale) / 2,
    cy = py - (chips.h * scale) / 2;
  c.drawImage(chips.c, cx - chips.pad * scale, cy - chips.pad * scale, chips.c.width * scale, chips.c.height * scale);
  R["selling points"] = rect(cx + (chips.w * scale) / 2, py, chips.w * scale, chips.h * scale, k);
  px.chips = 46 * k * scale;

  const text = formatNumber(st.number, st.number_format) || "YOUR NUMBER";
  const num = numberPill(text, 108, s.house ? s.face : label, p, layoutId === "ticket" ? "ticket" : s.house ? "box" : "pill", litPlate);
  const words = String(st.number_label || "")
      .trim()
      .split(/\s+/),
    mid = layout.stacked ? words.length : Math.ceil(words.length / 2);
  const call = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")]
    .filter(Boolean)
    .map((l) => type(l, label, ink, layout.stacked ? 470 : layoutId === "ticket" ? 167 : 207, 35, 0.035));
  const cw = Math.max(0, ...call.map((a) => a.w)),
    gap = call.length ? (layoutId === "ticket" ? 22 : 37) : 0;
  const nk = Math.min(
    114 / num.h,
    (st.number_label ? 651 : 894) / num.w,
    layout.stacked ? 500 / num.w : (fitWidth(894) - cw - gap) / num.w,
  );
  const side = layout.reverse ? -1 : 1;
  const mx = layout.stacked ? 660 : 500 - (side * (cw + gap)) / 2,
    ax = layout.stacked ? mx : 500 + (side * (num.w * nk + gap)) / 2,
    my = layout.action,
    ay = layout.stacked ? 791 : my;
  if (cw) {
    call.forEach((a, i) => put(c, a, ax, ay + (i - (call.length - 1) / 2) * 46));
    R["call to action"] = rect(ax, ay, cw, call.length * 46, k);
    px.cta = Math.min(...call.map((a) => a.px)) * k;
  }
  c.drawImage(num.c, mx - (num.c.width * nk) / 2, my - (num.c.height * nk) / 2, num.c.width * nk, num.c.height * nk);
  R.number = rect(mx, my, num.w * nk, num.h * nk, k);
  px.number = 108 * nk * k;
  // Text which cannot fill these slots at the engine's minimum sizes belongs
  // in the variable-height standard layout. Never shrink or drop a typed field.
  const floors = { headline: 64, line: 40, claim: 30, footer: 27, cta: 36, number: 70, chips: 30 };
  const small = Object.keys(px).find((key) => px[key] < k * floors[key]);
  if (small) {
    const block = {
      headline: "headline",
      line: "line under the headline",
      claim: "business name or claim",
      footer: "location or website",
      cta: "call to action",
      number: "phone number",
      chips: "selling points",
    }[small];
    return standard("Shorten the " + block + " to use this stage.");
  }
  const [center, top, zoom] = layout.camera;
  const group = rect(center, top + 285 * zoom, 420 * zoom, 465 * zoom, k);
  const bg = canvas(W, H);
  ad.stage = {
    s,
    plate,
    bg,
    scene: layoutId === "classic" ? bg : canvas(W, H),
    layoutId,
    layout,
    headlineRows,
    hot,
    dark,
    ink,
    logo,
    tabletop,
    turn: s.everyday && tabletop && turnFor(st),
    points,
    rows: chips.rows.map((r) => [cx + (r.x + r.w / 2 - chips.pad) * scale, cy + (r.y + r.h / 2 - chips.pad) * scale]),
    movingWords,
    digits:
      s.key === "clock" || s.kind === "midnight"
        ? ["3", "2", "1"].map((a) => type(a, label, hot, s.kind ? 159 : 186, s.kind ? 193 : 208))
        : [],
    title: titles[0],
  };
  ad.full = {
    U: W,
    rects: R,
    px,
    left,
    group,
    layout: { align: "center", chips: shape },
    order: "stage",
    ink,
    lineInk,
    footBand: null,
  };
  ad.bg = bg;
  ad.scrimC = null;
  ad.p = ad.pHead = p;
  ad.hot = hot;
  ad.claim = R.claim ? { ...claim, x: R.claim[0], y: R.claim[1], logo, plain: !logo, ink } : null;
  ad.num = { ...num, text, inkH: num.inkH * nk * k };
  ad.numBox = R.number;
  ad.ctaMark = "none";
  ad.fullChevrons = ad.markSize = 0;
  const beat = 60 / (st.bpm || 112);
  // A cue is a landing on the beat, never a second card.
  const end = Math.min(st.duration * 0.39, beat * 4);
  ad.spot = { end, shot: s.shot, b: beat };
  ad.cues = { cut: end, points: points.map((_, i) => end + (1 + i) * beat * 0.5), pulse: st.duration - 1.1 };
  if (s.kind) {
    const track = st.cue_track || st.track;
    const own = track === "upload" && excerpt(ad.assets?.userTrack, st);
    ad.cues = directCues(s, st, own ? accents(own) : attacks.get(attackKey(s, st, track)) || []);
    ad.spot.end = ad.cues.times[1];
    ad.stage.wordTimes = ad.cues.times;
    if (s.path && s.clip) scoreBackground(ad,s.clip);
  }
  ad.tOutro = null;
  if (!s.clip) {
    ad.groundClip = null;
    ad.groundImg = null;
    ad.groundCredit = null;
  }
  return ad.stage;
}

// Set dressing belongs to the same lighting pass as the scene. Keep it out of
// the text plane so preflight measures contrast against the actual moving set.
function frameSet(ad, t) {
  const { layout, layoutId: id, dark, ink, hot, scene, bg } = ad.stage;
  const c = bg.getContext("2d"),
    k = ad.W / 1000,
    [x, y, z] = layout.camera;
  c.save();
  c.scale(k, k);
  c.fillStyle = dark;
  c.fillRect(0, 0, 1000, 1000);
  const foil = grad(c, 0, 0, 1000, 80, [hot, ink, hot, ink, hot]);
  function stroke(x, y, X, Y, w = 2, color = foil) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  }
  const disc = id === "medallion",
    left = id === "spread",
    stub = id === "ticket";
  const phase = t / ad.spot.b;
  c.save();
  c.beginPath();
  const open = !!(layout.window && ad.stage.s.houseSet);
  if (open) c.rect(0, 0, 1000, 1000);
  else if (layout.window) c.roundRect(...layout.window);
  else if (disc) c.arc(x, 388, 222, 0, tau);
  else if (left) {
    c.moveTo(0, 0);
    c.lineTo(500, 0);
    c.quadraticCurveTo(410, 390, 510, 720);
    c.lineTo(0, 720);
  } else if (stub) c.roundRect(43, 331, 540, 447, 32);
  else c.rect(0, 0, 1000, 1000);
  c.clip();
  // Extend the wings behind centred scenes. The camera and all foreground
  // objects, including cutouts, stay at uniform scale.
  const w = layout.split || stub || layout.window ? 1000 * z : 1000;
  if (open) {
    // Continue the set into the copy ground. Keep the product camera at its
    // native scale and the text on the quiet side, without a picture frame.
    const h = 1000 * z, l = x - w / 2;
    c.drawImage(scene, l, y, w, h);
    const [wx, wy, ww, wh] = layout.window;
    for (const [ax, ay, bx, by] of [[l,0,wx+40,0], [l+w,0,wx+ww-40,0], [0,y,0,wy+48], [0,y+h,0,wy+wh-48]]) {
      c.fillStyle = grad(c, ax, ay, bx, by, [dark, dark+"00"]);
      c.fillRect(0,0,1000,1000);
    }
  } else c.drawImage(scene, x - w / 2, y, w, 1000 * z);
  if (id === "marquee" || id === "premiere") {
    c.fillStyle = grad(c, 0, y + 456 * z, 0, y + 550 * z, [dark + "00", dark]);
    c.fillRect(0, y + 456 * z, 1000, 320);
  }
  c.restore();
  if (layout.window && !open) {
    c.beginPath();
    c.roundRect(...layout.window);
    c.lineWidth = 3;
    c.strokeStyle = foil;
    c.stroke();
  }
  if (layout.paper) {
    c.fillStyle = grad(c, 0, 505, 0, 665, [dark + "00", dark]);
    c.fillRect(0, 505, 1000, 495);
    for (const d of [16, 0]) {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(1000, 0);
      c.lineTo(1000, 137 + d);
      c.quadraticCurveTo(500, 239 + d, 0, 137 + d);
      c.closePath();
      if (d) {
        c.strokeStyle = foil;
        c.lineWidth = 3;
        c.stroke();
      } else {
        c.fillStyle = foil;
        c.fill();
      }
    }
    const u = 0.5 + 0.43 * Math.sin(phase * 0.52);
    lens(c, 1000 * u, 153 + 204 * u * (1 - u), 17, ink);
  }
  if (disc) {
    for (const r of [222, 230]) {
      c.strokeStyle = foil;
      c.lineWidth = r === 222 ? 6 : 1.5;
      c.beginPath();
      c.arc(x, 388, r, 0, tau);
      c.stroke();
    }
    const a = -2.3 + 0.23 * phase;
    lens(c, x + 222 * Math.cos(a), 388 + 222 * Math.sin(a), 21, ink);
  } else if (left) {
    c.strokeStyle = foil;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(500, 0);
    c.quadraticCurveTo(410, 390, 510, 720);
    c.stroke();
    for (const [v, d] of [
      [0, 131],
      [650, 350],
    ]) {
      c.fillStyle = dark;
      c.fillRect(0, v, 1000, d);
    }
    stroke(0, 130, 1000, 130, 4);
    stroke(0, 650, 1000, 650, 4);
    lens(c, 97 + 806 * ((phase * 0.08) % 1), 650, 18, ink);
  } else if (stub) {
    c.lineWidth = 3;
    c.strokeStyle = foil;
    c.beginPath();
    c.roundRect(43, 331, 540, 447, 32);
    c.stroke();
    for (let i = 0; i < 13; i++) stroke(597, 344 + 34 * i, 597, 358 + 34 * i, 2, hot + "9a");
    for (const v of [387, 733]) {
      stroke(655, v, 861, v);
      lens(c, 758, v, 14 + 3 * Math.sin(phase * Math.PI), ink);
    }
    for (let i = 0; i < 2; i++) {
      const u = 67 + i * 866;
      for (let j = 0; j < 9; j++) stroke(u, 811 + j * 17, u, 819 + j * 17, 3);
    }
  } else if (id === "marquee") {
    for (const v of [136, 348]) {
      stroke(0, v, 1000, v, 2, hot + "93");
      for (let j = 0; j < 27; j++) {
        const u = j * 38 + 6,
          b = 0.5 + 0.5 * Math.cos(phase * 2.4 - j * 0.74);
        oval(c, u, v, 4, 4, hot);
        halo(c, u, v, 7 + b * 16, hot + "9c");
      }
    }
  } else if (id === "premiere") {
    for (const u of [49, 951]) {
      const d = u === 49 ? 1 : -1;
      for (let i = 0; i < 4; i++) {
        const v = u - d * i * 10;
        stroke(v, 52 + i * 22, v, 211 + i * 22, i === 0 ? 4 : 1.6);
        stroke(v, 211 + i * 22, v + 66 * d, 277 + i * 22, 1.6);
      }
      lens(c, u, 51, 13 + 4 * Math.sin(phase * 2), ink);
    }
  }
  if (layout.foil && ad.full.rects.line) {
    const v = layout.line[1];
    for (const d of [1, -1]) {
      c.save();
      if (d === -1) {
        c.translate(1000, 0);
        c.scale(-1, 1);
      }
      c.fillStyle = hot + "b8";
      c.beginPath();
      c.moveTo(0, v - 32);
      c.lineTo(85, v - 32);
      c.lineTo(85, v + 61);
      c.lineTo(0, v + 61);
      c.lineTo(26, v + 14);
      c.fill();
      c.fillStyle = dark + "aa";
      c.beginPath();
      c.moveTo(57, v + 45);
      c.lineTo(85, v + 61);
      c.lineTo(85, v + 45);
      c.fill();
      c.restore();
    }
    c.fillStyle = foil;
    c.fillRect(57, v - 45, 886, 90);
    for (const sign of [-1, 1]) stroke(60, v + sign * 39, 940, v + sign * 39, 1.4, dark + "80");
    lens(c, 86 + 828 * smooth((t - ad.spot.end) / 2), v - 45, 16, ink);
  }
  if (layout.footer) {
    for (const dir of [-1, 1]) stroke(500 + dir * 38, 907, 500 + dir * 115, 907, 2);
    lens(c, 500, 907, 20 + 4 * Math.cos(phase * 2), hot);
  }
  c.restore();
}

// Only the setting fills the canvas. Keep a clean plate at the same instant
// for FullAd's contrast and edge measurements, including on a moving clip.
function ground(ad, t) {
  const { s, scene: bg, dark, hot } = ad.stage,
    c = bg.getContext("2d"),
    k = ad.W / 1000;
  c.save();
  c.fillStyle = dark;
  c.fillRect(0, 0, ad.W, ad.H);
  if (s.clip && ad.groundImg) ad._drawPhoto(c, t);
  c.scale(k, k);
  if (s.ground === "polar" || s.ground === "ruby") {
    const ice = s.ground === "polar";
    if (s.native) winterSet(c, t, ice, dark, hot);
    else c.drawImage(images[s.ground], 0, ice ? -65 : -176, 1000, 1000);
    flurry(c, t, ice ? 136 : 46);
    if (!ice) garland(c, t, "#ffcb6e", 33);
  } else if (s.ground === "spiral") {
    peppermint(c, t);
  } else {
    c.fillStyle = dark + (s.path && s.clip ? "83" : s.kind === "city" ? "76" : s.key === "pine" ? "ed" : "bb");
    c.fillRect(0, 0, 1000, 1000);
    const light = { pine: "#00a86b", orbit: "#0888ff", clock: "#1869d1", lights: "#bf40ff" }[s.key] || "#df9025";
    halo(c, 500, 255, 500, s.kind ? hot + "55" : light + "82", 0.75);
  }
  const hang = hanging.bind(null, trimFor(s, t));
  if (s.native && !s.everyday && !s.clip && (["city", "midnight"].includes(s.kind) || s.key === "clock")) skyline(c, t, dark, hot, ad.stage.ink);
  if (s.setArt) s.setArt(c, ad, movement(ad, t), { halo, oval, grad, lens, pedestal, garland, dial, bubbles });
  if (s.kind && !s.ownSet) environment(c, ad, movement(ad, t), { halo, oval, grad, lens, pedestal, garland, hang, dial });
  switch (s.key) {
    case "pine":
      garland(c, t, "#ffe09a", 64);
      hang(c, t, "ball", 121, 248, 109, 1);
      hang(c, t, "star", 813, 189, 115, 2);
      hang(c, t, "ball", 937, 297, 69, 4);
      pedestal(c, 500, 495, 418, ["#02513d", "#043824", "#016a49", "#00271c"]);
      break;
    case "mint":
      halo(c, 497, 264, 333, "#700323b8");
      pedestal(c, 500, 479, 538, ["#8c071b", "#dc1a2b", "#a60219", "#c20728"]);
      break;
    case "deco":
      for (let j = 0; j < 5; j++) {
        const r = 196 + j * 29;
        c.strokeStyle = j % 2 ? "#ad8044" : "#edce8d";
        c.lineWidth = j % 2 ? 1.6 : 4;
        c.beginPath();
        c.arc(500, 344, r, Math.PI, 2 * Math.PI);
        c.lineTo(500 + r, 564);
        c.moveTo(500 - r, 344);
        c.lineTo(500 - r, 564);
        c.stroke();
      }
      pedestal(c, 500, 485, 383, ["#100b09", "#413023", "#1c1710", "#070601"]);
      break;
    case "toast":
      bubbles(c, t);
      garland(c, t, "#ffa644", 24);
      dial(c, t, 500, 281, 232, smooth(t / ad.spot.end));
      break;
    case "lights":
      for (let i = 0; i < 7; i++) {
        c.save();
        c.translate(490, 524);
        c.rotate(i * 0.48 - 1.46 + 0.32 * Math.sin(t * 2 + i * 0.9));
        c.fillStyle = grad(c, 0, 0, 0, -660, ["#ffe48aa6", "#ea6bff3a", "#6d00ee00"]);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(-97, -660);
        c.lineTo(97, -660);
        c.fill();
        c.restore();
      }
      break;
    case "clock":
      dial(c, t, 500, 278, 226, smooth(t / ad.spot.end));
      break;
    case "orbit":
      flurry(c, t, 84);
      break;
  }
  if (s.key === "parcel" || s.key === "lights") halo(c, 567, 270, 308, "#1a0015bf");
  if (s.native && (s.key === "globe" || s.kind === "winter") && !ad.stage.tabletop) halo(c, 500, 271, 378, dark + "d6", 0.82);
  if (s.native && s.key === "frost" && !ad.stage.tabletop) {
    // Separate light and dark finishes against the same moving ridge.
    ad.phones.forEach((phone, i) => {
      const x = ad.phones.length === 1 ? 500 : i ? 624 : 376;
      halo(c, x, 270, 249, lum(phone.meta.metal) < 0.46 ? "#97dcffc2" : dark + "c4", 0.88);
    });
  }
  if (s.native && s.key === "deco" && !ad.stage.tabletop) {
    ad.phones.forEach((phone, i) => {
      if (lum(phone.meta.metal) < 0.46) halo(c, ad.phones.length === 1 ? 500 : i ? 605 : 395, 265, 211, hot + "9a", 1.34);
    });
  }
  if (s.everyday && !ad.stage.tabletop) {
    halo(c,500,280,348,dark+"cb",0.92);
    if (s.houseSet?.returnLight) {
      const level = s.houseSet.returnLight;
      // A broad strip behind each dark finish. This is on the measured
      // scenery pass so preflight sees the same light as the final video.
      ad.phones.forEach((phone, i) => {
        const value = lum(phone.meta.metal);
        const x = ad.phones.length === 1 ? 500 : i ? 608 : 392;
        const light = (value < .2) !== (level === 3) ? "#dfeaff" : "#060911";
        const strength = level === 1 ? "82" : level === 2 ? "c9" : "fa";
        halo(c,x,284,ad.phones.length === 1 ? 280 : 195,light+strength,1.27);
      });
    }
  }
  if (ad.stage.turn && s.houseSet?.returnLight) {
    halo(c,500,282,350,["","#000006b5","#dfeaffb0","#fffffffc"][s.houseSet.returnLight]);
  }
  if (s.key === "globe") flurry(c, t, 67);
  // Keep the launch inside a narrow picture window on either side of the product.
  for (const e of bursts(ad)) {
    const [left, right] = s.path && ad.stage.layout.column ? [0.317, 0.683] : [0.164, 0.836];
    fireworks(c, { ...e, x: e.pan < 0 ? left : right, y: 0.38 + e.y * 0.37 }, t, 1000, 562, 900, hot);
  }
  // Rim light around dark notebook displays without changing the actual screen.
  if (ad.st.subject === "mac" && !ad.stage.turn)
    halo(
      c,
      500,
      287,
      409,
      hot + (s.kind === "cascade" ? "26" : s.key === "pine" && ad.stage.layoutId !== "classic" ? "46" : "8c"),
      0.7,
    );
  if (s.kind === "spotlight" && ad.st.subject === "macdesk") halo(c, 500, 305, 275, dark + "cf");
  // A dark product can disappear into its set. Use the scene's own ink
  // behind the turn only when the maker measured and approved this fit.
  if (s.path && ad.st.stage_light && !fixedOffer(ad.st)) halo(c, 500, 275, 310, ad.stage.ink + "81", 0.94);
  // Protect the wordmark and location from the changing light at the corners.
  const top = grad(c, 0, 0, 0, 202, [dark + "fa", dark + "d1", dark + "00"]);
  c.fillStyle = top;
  c.fillRect(0, 0, 1000, 202);
  c.fillStyle = grad(c, 0, 486, 0, 644, [dark + "00", dark + "f0", dark]);
  c.fillRect(0, 486, 1000, 190);
  c.fillStyle = dark;
  c.fillRect(0, 675, 1000, 325);
  c.restore();
}

export function paintStage(c, ad, t) {
  const { stage, phones, W, spot, st } = ad,
    { s, hot } = stage,
    k = W / 1000;
  const prop = trimFor(s, t);
  ground(ad, t);
  if (stage.bg !== stage.scene) frameSet(ad, t);
  c.drawImage(stage.bg, 0, 0);
  c.save();
  c.scale(k, k);
  const q = smooth(t / spot.end),
    beat = spot.b;
  const swing = Math.sin(((t - spot.end) * tau) / (beat * 8)),
    lift = Math.sin((t * tau) / (beat * 6));
  // A first turn onto the beat, then a second look at the rail and camera.
  // Yaw goes through drawPhone's turn3d blend. Keep the chosen finish visible.
  const arc = smooth((t - spot.end) / (0.9 * beat)) * Math.sin(Math.PI * clamp((t - spot.end) / (beat * 6)));
  const push = smooth((t - st.duration + 1.8) / 0.8) * (1 - smooth((t - st.duration + 0.95) / 0.95));
  let bounds;
  const phone = (i, x, y, h, roll, yaw, tie, floor) => {
    // One camera move, with the same transform applied to the measured bounds.
    const dolly = 1 + 0.022 * push;
    x = 500 + (x - 500) * dolly;
    y = 280 + (y - 280) * dolly;
    h *= dolly;
    const p = phones[i],
      size = h / p.h,
      ang = (roll * tau) / 360;
    const z = 0.06 + 0.12 * (1 - q) + 0.17 * arc;
    const w = p.w * size * (Math.abs(Math.cos(yaw)) + 0.13 * Math.abs(Math.sin(yaw)));
    const bw = w * Math.abs(Math.cos(ang)) + h * Math.abs(Math.sin(ang));
    const bh = h * Math.abs(Math.cos(ang)) + w * Math.abs(Math.sin(ang));
    const { claim, footer } = ad.full.rects;
    // The actual glyph and logo dimensions bound each turn, including at entry.
    if (!s.kind && claim && (s.key !== "clock" || phones.length === 1)) x = Math.max(x, claim[2] / k + 18 + bw / 2);
    if (!s.kind && footer && (s.key !== "clock" || phones.length === 1)) x = Math.min(x, footer[0] / k - 18 - bw / 2);
    const belowBadge = stage.layout.paper && s.key === "clock" && phones.length === 2;
    const topLimit =
      s.kind && phones.length === 2 && (stage.layout.paper || !top)
        ? stage.layout.paper
          ? 175
          : 148
        : belowBadge
          ? (Math.max(0, claim?.[3] || 0, footer?.[3] || 0) / k + 18 - top) / zoom
          : 39;
    y = Math.max(topLimit + bh / 2, Math.min(y, 520 - bh / 2));
    const pose = [x, y, size, roll, Math.PI + yaw, z, 1];
    if (floor) halo(c, x, floor, h * 0.33, "#130816c7", 0.093);
    drawPhone(c, p, ...pose, 1000);
    if (tie) sash(c, p, pose, t, tie, prop);
    const r = rect(x, y, bw, bh, k);
    bounds = bounds ? r.map((v, i) => (i < 2 ? Math.min(bounds[i], v) : Math.max(bounds[i], v))) : r;
    p.home = [x * k, y * k];
    p.size = size * k;
  };
  const pair = phones.length === 2;
  const duet = (x, y, h, spread, angle, tie, floor) => {
    if (!pair) return phone(0, x, y, h, angle * 0.24 + lift * 2, -0.88 * (1 - q) + 0.86 * arc, tie, floor);
    for (const i of [0, 1]) {
      const side = i ? 1 : -1,
        slide = 1 - quad((t - i * beat * 0.28) / (spot.end * 0.88));
      phone(
        i,
        x + side * (spread + 36 * slide + 17 * arc),
        y + slide * 13 - arc * 7,
        h * (i ? 1 : 0.97),
        -side * (angle + slide * 6 + arc * 3 + lift * 1.3),
        side * (0.84 * slide + 0.76 * arc + 0.093 * swing),
        i ? tie : "",
        floor,
      );
    }
  };
  c.save();
  const [center, top, zoom] = stage.layout.camera;
  const sideSet = stage.layout.column && !stage.layout.stacked;
  if (sideSet && !stage.s.houseSet) {
    // Contain the wide ornament pass in the illustration column.
    c.beginPath();
    if (stage.layout.window) c.roundRect(...stage.layout.window);
    else if (stage.layoutId === "medallion") c.arc(center, 388, 219, 0, tau);
    else if (stage.layoutId === "ticket") c.roundRect(45, 333, 536, 443, 30);
    else {
      c.moveTo(25, 145);
      c.lineTo(475, 145);
      c.quadraticCurveTo(421, 390, 485, 635);
      c.lineTo(25, 635);
    }
    c.clip();
  }
  c.translate(center, top);
  c.scale(zoom, zoom);
  c.translate(-500, 0);
  // The studio has cutouts, not phone turntables, for desktops, tablets
  // and notebooks. Dolly the set and rack the two products in depth.
  // Wide screens stay upright. Keep every screen inside the safe area.
  // Set dressing moves in with the camera. Keep the tree, ribbon and
  // foreground ornaments on the stage, including in a narrow aperture.
  const dress = (ctx, kind, x, y, w, angle, shadow) => {
    if (sideSet && s.key !== "globe") {
      const reach = stage.layoutId === "spread" ? 214 : 232;
      w *= 0.73;
      x = 500 + Math.sign(x - 500) * Math.min(Math.abs(x - 500), reach - w * 0.47);
      y = Math.min(y, 409);
    }
    prop(ctx, kind, x, y, w, angle, shadow);
  };
  const m = s.kind && movement(ad, t);
  if (m) commercialProps(c, ad, m, false);
  if (stage.turn) {
    bounds = paintTurn(c,stage,phones[0],blocking(m,0,false),k);
  } else if (stage.tabletop) {
    const globe = s.key === "globe";
    if (globe) glass(c, 500, 278, 234, false);
    // The full-size outer ring reaches y=547, inside the classic title
    // starting at 540.5. Keep both halves and their glow above the words.
    const orbitLift = s.native && stage.layoutId === "classic" ? 35 : 0;
    if (s.key === "orbit") band(c, t, false, orbitLift);
    const festive = ["pine", "snow", "mint", "box", "parcel", "frost"].includes(s.key);
    if (!sideSet && (s.key === "pine" || s.key === "snow")) dress(c, "tree", 165, 358, 166, 0, 9);
    const base = globe ? 413 : s.key === "mint" ? 457 : 476;
    const ceiling = top
      ? m && stage.layout.paper
        ? 182
        : 75
      : Math.max(39, ...["claim", "footer"].map((key) => (ad.full.rects[key]?.[3] || 0) / k + 21));
    for (let i = 0; i < phones.length; i++) {
      const p = phones[i],
        side = pair ? (i ? 1 : -1) : 0;
      const slide = 1 - quad((t - i * beat * 0.24) / spot.end);
      const maxW = globe ? (pair ? 196 : 357) : sideSet ? (pair ? 184 : 400) : pair ? 356 : festive ? 540 : 610;
      const maxH = Math.min(globe ? 277 : pair ? 328 : 356, (base - ceiling) / 1.08);
      const pos = m && blocking(m, i, pair);
      const size =
        Math.min(maxW / p.w, maxH / p.h) *
        (pos
          ? pos.scale * (s.kind === "assembly" ? 0.81 : 1)
          : 1 - 0.15 * slide - (pair && !i ? 0.075 : 0) + 0.045 * arc + 0.032 * push);
      const w = p.w * size,
        h = p.h * size;
      const x = pos
        ? 500 + (sideSet ? pos.x * 0.38 : pos.x) + side * (pair ? 149 + pos.spread * 0.49 : 0)
        : 500 + side * (maxW * (0.42 + 0.086 * slide + 0.045 * arc)) + (globe ? 0 : (i ? -1 : 1) * (7 * swing - 32 * slide));
      const y = Math.max(
        ceiling + h / 2,
        pos
          ? Math.min(505 - h / 2, base - h / 2 + pos.y - 10 - (s.kind === "assembly" ? 30 : 0))
          : base - h / 2 - slide * 49 - (pair && !i ? 23 : 0) - 6 * (1 + lift) - 13 * arc,
      );
      halo(c, x, base, w * 0.57, "#06050ccc", 0.075);
      c.save();
      c.shadowColor = "#01031191";
      c.shadowOffsetY = 13 * k;
      c.shadowBlur = 18 * k;
      c.drawImage(p.img, x - w / 2, y - h / 2, w, h);
      c.restore();
      const r = rect(x, y, w, h, k);
      bounds = bounds ? r.map((v, j) => (j < 2 ? Math.min(bounds[j], v) : Math.max(bounds[j], v))) : r;
      p.home = [x * k, y * k];
      p.size = size * k;
    }
    if (globe) glass(c, 500, 278, 234, true);
    if (s.key === "orbit") band(c, t, true, orbitLift);
    const trim = {
      pine: "pine",
      mint: "cane",
      snow: "snowman",
      parcel: "red",
      box: "foil",
      frost: "ice",
      globe: "pine",
      lights: "star",
      deco: "star",
    }[s.key];
    if (trim)
      dress(
        c,
        trim,
        globe ? 506 : pair ? 846 : 788,
        globe ? 473 : trim === "snowman" ? 390 : 427,
        trim === "pine" ? 181 : 134,
        0.09 * swing,
        10,
      );
  } else if (m) {
    for (let i = 0; i < phones.length; i++) {
      const pos = blocking(m, i, pair);
      const h = (stage.layoutId === "medallion" ? 353 : pair ? (stage.layout.paper || !top ? 316 : 369) : 414) * pos.scale;
      const x = 500 + pos.x + (pair ? (i ? 1 : -1) * pos.spread : 0);
      const y = 282 + pos.y;
      phone(i, x, y, h, pos.angle, pos.yaw, "", y + h / 2 + 9);
    }
  } else
    switch (s.key) {
      case "parcel":
        duet(500, 277, 425, 83, 6, "red", 493);
        break;
      case "globe": {
        glass(c, 500, 266, 238, false);
        c.save();
        c.beginPath();
        c.arc(500, 266, 235, 0, tau);
        c.clip();
        if (pair) duet(500, 266, 309, 68, 6);
        else phone(0, 500, 267 + 7 * lift, 363, -7 + 10 * q + 3 * swing, -1.04 * (1 - q) + 0.86 * arc + 0.11 * swing);
        flurry(c, t * 1.35, 89);
        c.restore();
        glass(c, 500, 266, 238, true);
        dress(c, "pine", 435, 476, 218, 0.013, 8);
        dress(c, "ice", 587, 470, 91, -0.15, 6);
        lens(c, 662, 108, 13 + 8 * Math.cos(t * 3), "#fffefa");
        break;
      }
      case "pine":
        dress(c, "tree", pair ? 205 : 260, 341, 207, 0, 11);
        if (pair) duet(507, 287, 399, 85, 4, "foil", 495);
        else phone(0, 538, 274 - 9 * arc, 434, 2.5 * lift, 0.63 * (1 - q) - 0.72 * arc + 0.07 * swing, "foil", 494);
        dress(c, "pine", pair ? 795 : 729, 470, 223, -0.18, 8);
        break;
      case "mint":
        duet(500, 271, 391, 88, 9, "", 476);
        dress(c, "cane", pair ? 269 : 332, 396 + lift * 3, 203, -0.14 + 0.05 * swing, 12);
        break;
      case "box": {
        const f = 1 - quad(t / spot.end);
        c.save();
        c.beginPath();
        c.rect(0, 0, 1000, 381);
        c.clip();
        duet(500, 261 + 58 * f, 369, 88, 9);
        c.restore();
        box(c, 500, 357, 467, 138);
        dress(c, "red", 500, 398, 151, 0.07 + 0.035 * swing, 8);
        break;
      }
      case "snow":
        dress(c, "tree", pair ? 191 : 245, 340, 190, 0, 7);
        if (pair) duet(481, 281, 384, 80, 5);
        else phone(0, 466, 279 - 9 * arc, 423, -6 + 5 * q + 1.5 * lift, -0.89 * (1 - q) + 0.97 * arc, "", 494);
        dress(
          c,
          "snowman",
          pair ? 803 : 712,
          365 - 15 * Math.exp(-t * 1.2) * Math.abs(Math.sin(t * 6)),
          188,
          -0.1 + 0.052 * lift,
          10,
        );
        dress(c, "ice", 239, 477, 94, -0.12, 7);
        break;
      case "deco":
        duet(500, 270, 415, 88, 6, "", 488);
        dress(c, "star", 221, 306 + 11 * lift, 125, -0.19 + 0.3 * swing, 9);
        dress(c, "star", 751, 190 + 13 * swing, 86, 0.11 - 0.21 * lift, 7);
        break;
      case "orbit":
        c.save();
        c.translate(95, -46);
        c.scale(0.81, 0.81);
        band(c, t, false);
        c.restore();
        if (pair) duet(500, 276, 406, 86, 9);
        else phone(0, 500, 282 + 13 * lift, 408, -17 + 22 * q + 9 * swing, -0.93 * (1 - q) + 1.25 * arc + 0.15 * swing);
        c.save();
        c.translate(95, -46);
        c.scale(0.81, 0.81);
        band(c, t, true);
        c.restore();
        dress(c, "ice", 751, 249 + 13 * swing, 130, 0.22 * lift, 9);
        break;
      case "clock": {
        const step = (spot.end - 0.36) / 3;
        if (pair) {
          const i = Math.min(3, Math.floor(t / step));
          if (i < 3) put(c, stage.digits[i], 500, 267);
          else dress(c, "star", 500, 268, 165 + 9 * lift, 0.18 * swing, 10);
          for (const j of [0, 1]) {
            const u = j ? 1 : -1;
            phone(j, 500 + u * (185 + 47 * q + 9 * arc), 321, 321, -u * (9 - 6 * q + 2 * swing), u * (0.52 * (1 - q) + 0.62 * arc));
          }
        } else duet(500, 283, 407, 0, 8);
        break;
      }
      case "lights":
        duet(500, 280, 381, 91, 11);
        dress(c, "star", 704, 432 + 13 * lift, 137, 0.11 + 0.16 * swing, 10);
        break;
      case "toast":
        duet(500, 282, 402, 78, 7, "foil");
        break;
      case "frost":
        duet(500, 290, 384, 88, 6, "", 488);
        dress(c, "pine", 565, 472, 260, -0.06, 8);
        dress(c, "red", 484, 463, 133, 0.06, 8);
        break;
    }
  if (m) commercialProps(c, ad, m, true);
  c.restore();
  for (const p of phones) {
    p.home = [center * k + (p.home[0] - 500 * k) * zoom, top * k + p.home[1] * zoom];
    p.size *= zoom;
  }
  ad.full.rects.product = ad.full.group = bounds.map((v, i) => (i % 2 ? top * k + v * zoom : center * k + (v - 500 * k) * zoom));
  // A highlight runs across the checkmarks in score order. The words stay lit.
  c.drawImage(stage.plate, 0, 0, 1000, 1000);
  if (stage.movingWords.length) animateWords(c, stage, m);
  stage.rows.forEach(([x, y], i) => {
    const strength = 1 - clamp(Math.abs(t - ad.cues.points[i]) / 0.23);
    if (strength) {
      c.save();
      c.globalAlpha = strength;
      halo(c, x, y, 117, hot + "49", 0.34);
      c.restore();
    }
  });
  const [x, y, X, Y] = ad.numBox.map((v) => v / k);
  const a = (t - ad.cues.pulse + 0.53) / 1.06;
  if (a > 0 && a < 1) {
    c.save();
    c.beginPath();
    c.roundRect(x, y, X - x, Y - y, (Y - y) / 2);
    c.clip();
    const mid = x - 80 + (X - x + 160) * a;
    c.fillStyle = grad(c, mid - 67, y, mid + 67, Y, ["#ffffff00", "#ffffff33", "#ffffff00"]);
    if (s.kind) {
      // Shine on the plate rim only. Passing white over dark digits reduces contrast.
      c.fillRect(x, y, X - x, (Y - y) * 0.1);
      c.fillRect(x, Y - (Y - y) * 0.1, X - x, (Y - y) * 0.1);
    } else c.fillRect(x, y, X - x, Y - y);
    c.restore();
  }
  if (s.kind === "winter" || ["globe", "snow", "frost", "orbit"].includes(s.key))
    ledge(c, st, x + 70, y, X - x - 140, Y - y, t, 1, 14);
  c.restore();
}

// Props share the camera transform and timeline with their product. Draw the
// rear and front passes on opposite sides of the existing product painter.
function commercialProps(c, ad, m, front) {
  const { stage, phones, cues } = ad,
    { s, hot, ink, dark } = stage;
  const { kind, p, q, r, z, t, v, drift, a, b, d, kick } = m;
  const prop = trimFor(s, t);
  const L = stage.layout.column ? 210 : 345;
  if (kind === "midnight") {
    if (front) return;
    const pair = phones.length === 2;
    const i = t < cues.times[1] ? 0 : t < cues.times[2] ? 1 : 2;
    const x = pair ? 500 : 149,
      y = pair ? 265 : 303;
    if (t < cues.zero) {
      const grow = 1 + 0.13 * kick(cues.times[i], 0.15);
      c.save();
      c.translate(x, y);
      c.scale(grow, grow);
      put(c, stage.digits[i], 0, 0);
      c.restore();
    } else {
      // Let the star dissolve before the two phones close the gap.
      const f = smooth((t - cues.zero) / 0.52);
      c.save();
      if (pair) c.globalAlpha *= 1 - smooth((t - cues.zero - 0.75) / 0.57);
      prop(c, "star", x, y, 132 * f, 0.22 * drift + 0.8 * (1 - f), 9);
      lens(c, x + 30, y - 27, 9 + 18 * kick(cues.zero + 0.55), ink);
      c.restore();
    }
  }
  if (kind === "gift") {
    const open = smooth((t - b + 0.78) / 0.78),
      rise = smooth((t - d + 1) / 1);
    const w = stage.tabletop ? 688 : phones.length === 2 ? 508 : 406;
    if (!front) {
      if (v === 1) prop(c, "tree", 171, 346, 208, 0, 9);
      if (v === 2) prop(c, "cane", 289, 365, 216, 0.1 * drift, 7);
      return;
    }
    c.save();
    c.globalAlpha = 1 - rise;
    box(c, 500, 390 + rise * 67, w, 109);
    c.restore();
    // The lid and bow move as one rigid piece on a curved trajectory.
    const side = v === 1 ? 1 : -1;
    c.save();
    c.translate(500 + side * 245 * open, 375 - 167 * open - 76 * Math.sin(Math.PI * open));
    c.rotate(side * open * 1.03);
    c.scale(1 - 0.54 * open, 1 - 0.54 * open);
    c.globalAlpha = 1 - smooth((open - 0.55) / 0.45);
    const belt = grad(c, -w / 2, 0, w / 2, 0, velvet);
    c.fillStyle = belt;
    c.fillRect(-w * 0.52, -14, w * 1.04, 42);
    c.fillStyle = hot;
    c.fillRect(-w * 0.52, -14, w * 1.04, 5);
    prop(c, v === 1 ? "foil" : "red", 0, -10, 145 + 27 * kick(a), 0.05 * drift, 8);
    c.restore();
    if (1 - rise > 0) lens(c, 500, 367, 36 * kick(b, 0.38), ink);
    if (rise > 0 && v !== 2) prop(c, v === 1 ? "foil" : "red", 500 + side * 237, 449, 127 * rise, 0.25 * side, 7);
  }
  if (kind === "winter") {
    if (!v) glass(c, 500, 274, 239, front);
    if (!front) {
      if (v) prop(c, "tree", 169, 362, 181, 0.03 * drift, 9);
    } else {
      c.save();
      c.beginPath();
      c.rect(67, 133, 866, 373);
      c.clip();
      flurry(c, t * (1 + v * 0.25), 73, true);
      c.restore();
      if (v === 1) prop(c, "snowman", 818, 369 - 17 * kick(d, 0.45), 181, 0.06 * drift, 9);
      else prop(c, v ? "pine" : "ice", 500 + L * 0.45, 457, 132, -0.15 * drift, 7);
      lens(c, 500 + L * 0.67, 157, 10 + 24 * kick(b), ink);
    }
  }
  if (kind === "assembly") {
    const img = images[s.accessory];
    const orbit = v === 1 ? 0 : (1 - r) * Math.PI * 1.57;
    const x = v === 1 ? 796 - 62 * (1 - p) : 500 + (175 + 118 * Math.cos(orbit)) * (v ? 1 : -1);
    const y = v === 1 ? 362 - 73 * (1 - q) : 290 - 76 * Math.sin(orbit) - 26 * (1 - q);
    if (!front) {
      const img2 = images[s.companion],
        size = 142 + 27 * q;
      const x2 = 500 + (v === 0 ? 1 : -1) * (295 + 51 * (1 - r));
      c.save();
      c.translate(x2, 258 + 67 * Math.cos(t * 0.92));
      c.rotate(0.29 * (1 - r));
      c.drawImage(img2, -size / 2, (-size * img2.height) / img2.width / 2, size, (size * img2.height) / img2.width);
      c.restore();
    } else {
      const w = Math.min(168, (193 * img.width) / img.height) * (0.73 + 0.27 * q + 0.06 * kick(d)),
        h = (w * img.height) / img.width;
      c.save();
      c.translate(x, y);
      c.rotate((1 - r) * (0.54 * drift + 0.14));
      c.shadowBlur = 11;
      c.shadowColor = "#0000009a";
      c.drawImage(img, -w / 2, -h / 2, w, h);
      c.restore();
      lens(c, x + w * 0.33, y - h * 0.32, 19 * kick(d), ink);
    }
  }
  if (front && ["luxury", "retail", "spotlight", "editorial"].includes(kind)) {
    const w = stage.tabletop ? 195 : 86;
    const x = 500 + (v === 1 ? -1 : 1) * w;
    lens(c, x + 24 * drift, 144 + 80 * q, 26 * kick(b, 0.35) + 18 * kick(d, 0.31), ink);
  }
}
