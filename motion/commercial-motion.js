// FullAd camera blocking in the existing 1000-unit product space. x,y are
// anchors, zoom is uniform. A screen photo stays upright. Only drawPhone
// interprets yaw, with the selected finish's turntable frames.
const tau = 2 * Math.PI;
const ease = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x));
const mix = (x, y, k) => x + (y - x) * k;
const bell = (x) => Math.exp(-x * x);
export function movement(ad, t) {
  const { take: v, kind } = ad.stage.s;
  const [a, b, d, end] = ad.cues.times;
  const p = ease(t / a),
    q = ease((t - a) / (b - a)),
    r = ease((t - b) / (d - b)),
    z = ease((t - d) / (end - d));
  const drift = Math.sin((t + v) * 1.34),
    beat = ad.spot.b;
  const kick = (time, w = 0.22) => bell((t - time) / w);
  const strike = kick(a) + kick(b) + kick(d);
  return { path: ad.stage.s.path, a, b, d, end, zero: ad.cues.zero, p, q, r, z, kind, v, drift, beat, strike, kick, t };
}
export function blocking(m, i, pair) {
  const { p, q, r, z, v, t, a, b, d, kind, drift, kick, strike } = m;
  const side = pair ? (i ? 1 : -1) : 0,
    hand = v === 1 ? -1 : 1;
  let x = 0,
    y = 0,
    scale = 1,
    angle = 0,
    yaw = 0,
    spread = 95;
  if (m.path) {
    // The four music cues divide the path into five poses. Reflect the
    // second handset about the same optical axis, never the image itself.
    const u = p + q + r + z,
      n = Math.min(3, Math.floor(u));
    const pose = m.path[n].map((v, j) => mix(v, m.path[n + 1][j], u - n));
    const [turn, roll, track, lift, zoom, separation] = pose;
    const h = pair ? side : 1;
    return {
      x: track,
      y: (pair && kind === "cascade" ? side : 1) * lift + 2 * drift,
      scale: zoom * (1 + 0.012 * strike),
      angle: roll * h,
      yaw: (turn * h * Math.PI) / 180,
      spread: separation || 0,
    };
  }
  switch (kind) {
    case "luxury":
      if (!v) {
        yaw = -1.36 + 0.72 * p + 0.77 * q - 0.66 * r + 0.55 * z;
        angle = 9 * (1 - q) - 5 * (1 - r);
        x = 56 * (1 - q);
        scale = 0.9 + 0.1 * r;
      }
      if (v === 1) {
        x = -102 * (1 - q) + 38 * (r - z);
        scale = 0.77 + 0.15 * p + 0.08 * q - 0.06 * (r - z);
        y = 26 * (q - p);
      }
      if (v === 2) {
        scale = 0.78 + 0.22 * q;
        y = -64 * (1 - p) + 32 * (r - q);
        x = 38 * (z - r);
      }
      break;
    case "kinetic":
      x = hand * (40 * (1 - p) - 28 * (p - q) + 20 * (q - r));
      angle = hand * (11 * (1 - p) - 7 * (p - q) + 5 * (q - r));
      scale = 0.88 + 0.1 * q + 0.04 * strike;
      yaw = hand * (0.87 * (1 - p) - 0.54 * (p - q) + 0.44 * (q - r));
      y = -14 * strike;
      break;
    case "cascade": {
      const drop = ease((t - (i ? a : 0)) / (i ? b - a : a));
      const exchange = ease((t - b) / (d - b));
      scale = 0.89 + 0.05 * drop + 0.06 * (i ? 1 - exchange : exchange);
      spread = 50 + 64 * q + 65 * Math.sin(r * Math.PI);
      x = side * (v === 1 ? 70 * (1 - drop) : 0);
      y = (v === 1 ? 1 : -1) * 62 * (1 - drop) + side * (32 - 64 * exchange) * (1 - z) - 15 * kick(i ? b : a);
      if (v === 2) {
        spread = 30 + 78 * p + 37 * Math.sin(Math.PI * r);
        y += side * 27 * (1 - r);
        x = side * 22 * (1 - q);
      }
      yaw = side * (1.01 * (1 - drop) + 0.62 * Math.sin(r * Math.PI));
      angle = -side * (14 - 8 * drop);
      break;
    }
    case "retail":
      if (!v) {
        x = -100 * (1 - p) + 68 * (q - z);
        y = -22 * (1 - q);
        scale = 0.83 + 0.17 * r;
      }
      if (v === 1) {
        yaw = 1.26 - 1.4 * p - 0.77 * q + 1.54 * r - 0.62 * z;
        angle = -8 + 12 * p - 7 * r;
        x = 32 * drift;
      }
      if (v === 2) {
        x = 108 * (1 - q) - 82 * (r - z);
        scale = 0.76 + 0.24 * q;
        y = -18 * (q - r);
      }
      break;
    case "assembly":
      x = hand * (36 * (1 - q) - 24 * (q - r));
      y = -22 * q + 18 * (z - r);
      scale = 0.83 + 0.15 * q - 0.065 * r + 0.035 * z;
      yaw = 1.1 * (1 - q) - 0.55 * (r - z);
      angle = -8 * (1 - r);
      if (v === 2) {
        x = 92 * (1 - q) - 53 * (q - r);
        y = -31 * (1 - q) + 22 * (q - r);
      }
      break;
    case "spotlight":
      x = hand * (v === 1 ? 78 : 30) * (1 - q);
      yaw = (1 - q) * -1.18 + 0.74 * (r - z);
      y = 40 * (1 - p) - 20 * (q - r);
      scale = 0.75 + 0.16 * p + 0.09 * q - 0.1 * (r - z);
      angle = hand * (8 - 9 * q);
      if (v === 2) {
        yaw = 1.18 * (1 - p) - 0.61 * (q - r);
        scale = 0.84 + 0.15 * p - 0.11 * (q - r);
        x = 16 * (r - q);
      }
      break;
    case "gift":
      scale = 0.77 + 0.19 * q + 0.03 * r;
      y = 46 * (1 - q) - 16 * kick(b, 0.35);
      yaw = side * 0.83 * (1 - q) + hand * (0.65 * (1 - p) - 0.52 * (r - z));
      spread = 56 + 44 * q;
      angle = hand * (v === 2 ? 19 * (1 - q) : 0) - side * (5 + 9 * (q - r));
      break;
    case "winter":
      scale = 0.84 + 0.1 * p + 0.04 * r;
      x = hand * 28 * Math.sin(t * 1.24) * (1 - z);
      y = 32 * (1 - p) - 24 * (q - r) + 8 * drift;
      angle = -8 + 10 * q + 3 * drift;
      yaw = -1.18 * (1 - p) + 0.73 * Math.sin(Math.PI * r);
      if (v === 2) {
        x = 97 * (1 - q) - 34 * (r - z);
        y = -28 * p + 28 * r;
        scale = 0.78 + 0.14 * q + 0.08 * r;
      }
      break;
    case "midnight": {
      const split = ease((t - d) / (adTime(m) - d)),
        collect = ease((t - adTime(m)) / 2.2);
      spread = 154 + 62 * split - 108 * collect;
      x = side * (v === 2 ? 24 * drift : 0);
      scale = 0.78 + 0.12 * split + 0.07 * collect + 0.025 * strike;
      y = 18 * (1 - split) - 15 * strike;
      angle = -side * (2 + 9 * split - 6 * collect);
      yaw = side * (0.81 * (1 - p) + 0.79 * (split - collect));
      break;
    }
    case "city":
      x = v === 0 ? 32 * Math.sin(1.1 * t) : hand * (94 * (1 - q) - 66 * (r - z));
      y = 37 * (1 - p) - 20 * (q - r);
      scale = 0.8 + 0.12 * q + 0.08 * r;
      yaw = hand * (0.96 * (1 - q) - 0.68 * Math.sin(r * Math.PI));
      angle = -side * 6 + hand * 6 * (1 - r);
      break;
    case "editorial":
      x = hand * (v === 1 ? 81 : 34) * (1 - p) - hand * 22 * (q - r);
      y = -34 * (1 - q);
      scale = 0.83 + 0.16 * p - 0.13 * (q - r);
      yaw = -0.82 * (q - r) + 0.52 * (1 - p);
      angle = -12 * (1 - p) + 5 * (q - r);
      break;
    case "energy": {
      const snap = (u) => ease((t - u + 0.56) / 0.56);
      const l = snap(a),
        n = snap(b),
        f = snap(d);
      x = hand * (v === 1 ? 95 : 40) * (1 - 2 * l + 2 * n - f);
      y = -26 * strike + 15 * (1 - l);
      scale = 0.82 + 0.14 * l - 0.11 * n + 0.13 * f + 0.04 * strike;
      angle = 12 * (1 - l) - 9 * (l - n) + 7 * (n - f) - side * 6;
      yaw = hand * (1.23 * (1 - l) - 0.84 * (l - n) + 0.87 * (n - f)) + side * 0.21;
      spread = 80 + 40 * l - 30 * f;
      break;
    }
  }
  return { x, y: y + 3 * drift, scale: scale * (1 + 0.022 * kick(m.end, 0.46)), angle, yaw, spread };
}
function adTime(m) {
  return m.zero || m.d + 1.5 * m.beat;
}

// The environment is drawn into the existing clean plate. The preflight
// therefore sees exactly the light behind each moving product.
export function environment(c, ad, m, { halo, oval, grad, lens, pedestal, garland, hang, dial }) {
  const { hot, dark, ink } = ad.stage;
  const { v, t, p, q, r, z, drift, kind, strike } = m;
  function line(x, y, X, Y, width, color) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  function arc(x, y, w, h, angle, color, width = 2, start = 0, end = tau) {
    c.beginPath();
    c.ellipse(x, y, w, h, angle, start, end);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  const metal = grad(c, 70, 0, 930, 0, [hot + "47", ink, hot, ink, hot + "4a"]);
  const floor = () => pedestal(c, 500, 487, 395, [dark, hot + "64", dark, dark]);
  switch (kind) {
    case "luxury":
      for (let j = 0; j < 4; j++) {
        const rad = 268 + j * 35;
        arc(500, 279, rad, rad, v * 0.55 + t * 0.3, metal, j ? 1.6 : 5, 0.38 + j * 0.4, 4.5 + j * 0.4);
      }
      for (const side of [-1, 1]) {
        const x = 500 + side * (365 - 155 * q + 66 * r);
        halo(c, x, 320, 148, hot + "61", 2.9);
        lens(c, x, 208 + 110 * drift, 18 + 7 * strike, ink);
      }
      floor();
      break;
    case "kinetic":
      for (let j = -5; j < 6; j++) {
        const x = 500 + j * 143 + 60 * drift;
        line(x - 114, 560, x + 134, 26, 34 + 28 * strike, hot + "21");
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const x = 500 + s * (235 + 41 * i);
          line(x, 282 - 22 * strike, x, 282 + 22 * strike + 65 * Math.sin(2 * t + i), 16, hot + "ba");
        }
      break;
    case "cascade":
      for (let j = 0; j < 6; j++) {
        const w = 90 + 85 * j + 18 * drift;
        c.strokeStyle = hot + (j % 2 ? "70" : "36");
        c.lineWidth = j % 2 ? 2 : 9;
        c.beginPath();
        c.roundRect(500 - w, 270 - w * 0.54, w * 2, w * 1.08, 24 + 10 * j);
        c.stroke();
      }
      break;
    case "retail":
      for (const side of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const u = 500 + side * (265 + j * 47 + 28 * drift);
          line(u, 0, u, 492, j === 0 ? 6 : 2, metal);
          halo(c, u, 332, 36, hot + "4a", 5);
        }
      floor();
      lens(c, 185 + 630 * (0.5 - 0.5 * Math.cos(t * 1.25)), 493, 21, ink);
      break;
    case "assembly":
      for (let i = 0; i < 3; i++) {
        arc(500, 301, 303 + i * 44, 131 + i * 24, -0.22, hot + "9a", i === 0 ? 4 : 2, t * 0.71 + i, t * 0.71 + i + 4);
      }
      for (let j = 0; j < 12; j++) {
        const a = (j * tau) / 12 + 0.45 * t;
        oval(c, 500 + 390 * Math.cos(a), 296 + 168 * Math.sin(a) - 69 * Math.cos(a), 4, 4, hot);
      }
      break;
    case "spotlight":
      for (const side of [-1, 1]) {
        const x = 500 + side * (370 - 370 * p + 70 * drift);
        c.save();
        c.translate(500 + side * 350, 0);
        c.rotate(Math.atan2(500 + side * 350 - x, 476));
        c.fillStyle = grad(c, -135, 0, 135, 0, [hot + "00", hot + "55", ink + "a1", hot + "55", hot + "00"]);
        c.beginPath();
        c.moveTo(-19, 0);
        c.lineTo(-145, 648);
        c.lineTo(145, 648);
        c.lineTo(19, 0);
        c.fill();
        c.restore();
        halo(c, x, 474, 187, ink + "ca", 0.13);
      }
      if (v === 2) arc(500, 280, 158 + 96 * p, 158 + 96 * p, 0, metal, 5);
      break;
    case "gift":
      if (v === 1) {
        garland(c, t, hot, 55);
        hang(c, t, "ball", 170, 239, 116, 1);
        hang(c, t, "star", 830, 227, 129, 3);
        floor();
      }
      break;
    case "midnight":
      dial(c, t, 500, 277, 221, ease(t / adTime(m)));
      if (v === 1) garland(c, t, hot, 48);
      break;
    case "city":
      for (const side of [-1, 1]) {
        const u = (t / 3 + side * 0.26 + 2) % 1;
        const x = side === 1 ? u * 1300 - 150 : 1150 - u * 1300;
        const y = 397 + 48 * side;
        line(x - 240 * side, y, x, y, 4, grad(c, x - 240 * side, y, x, y, [hot + "00", hot]));
        halo(c, x, y, 56, ink + "ec", 0.25);
      }
      break;
    case "editorial":
      c.save();
      c.translate(500, 275);
      c.rotate([-0.22, 0.25, -0.09][v]);
      c.fillStyle = hot + "37";
      c.fillRect(-84 - 370 * q, -400, 340 + 174 * r, 800);
      for (const s of [-1, 1]) {
        const x = s * (294 + 43 * drift);
        line(x, 172 * s, x - 82 * s, 172 * s, 6, ink);
        line(x, 172 * s, x, 112 * s, 6, ink);
      }
      c.restore();
      break;
    case "energy":
      for (let j = 0; j < 19; j++) {
        const x = ((t * (0.7 + 0.13 * (j % 4)) + j * 0.319) % 1) * 1600 - 320,
          y = 74 + j * 22;
        line(x - 297, y + 92, x, y, j % 4 === 0 ? 16 : 3, grad(c, x - 297, y + 92, x, y, [hot + "00", hot + "ac"]));
      }
      break;
  }
}

// Cut only at transparent inter-word gutters in the engine's measured type.
// The animated words return to those exact pixels, with no second typesetter.
export function wordBoxes(item, cx, top) {
  const src = item.c,
    W = src.width,
    H = src.height,
    k = item.w / W;
  const pix = src.getContext("2d").getImageData(0, 0, W, H).data;
  const gaps = [];
  let left = 0;
  for (let x = 0; x < W; x++) {
    let y = 0;
    while (y < H && !pix[(y * W + x) * 4 + 3]) y++;
    if (y === H) continue;
    if (x > left && left > 0) gaps.push({ w: x - left, x: (x + left) >> 1 });
    left = x + 1;
  }
  const cuts = gaps
    .sort((a, b) => b.w - a.w)
    .slice(0, item.text.trim().split(/\s+/).length - 1)
    .map((g) => g.x)
    .sort((a, b) => a - b);
  const stops = [0, ...cuts, W];
  return stops
    .slice(1)
    .map((x, i) => ({
      src,
      sx: stops[i],
      sw: x - stops[i],
      x: cx + ((x + stops[i] - W) * k) / 2,
      y: top + item.h / 2,
      w: (x - stops[i]) * k,
      h: item.h,
    }));
}
export function animateWords(c, stage, m) {
  stage.movingWords.forEach(({ src, sx, sw, x, y, w, h }, i) => {
    const k = m.kick(stage.wordTimes[i % 3], 0.24),
      sign = i % 2 ? -1 : 1;
    const scale = 1 - (0.11 + 0.07 * m.v) * k - 0.16 * (1 - m.p);
    c.save();
    c.translate(x + sign * (1 - m.p) * w * 0.066, y + sign * (m.v === 1 ? -1 : 1) * k * 6);
    c.scale(scale, scale);
    c.drawImage(src, sx, 0, sw, src.height, -w / 2, -h / 2, w, h);
    c.restore();
  });
}
