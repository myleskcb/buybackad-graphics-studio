// The final media files, after H.264 and JPEG compression. Run after
// node scripts/season_stage_check.mjs --encode. Checks all eight seconds.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import assert from "node:assert/strict";
import { queue } from "./season_queue.mjs";
import { composition, distinct, STAGE_LAYOUTS } from "../motion/stage-layout.js";
const variety = process.argv.includes("--variety");
const campaign = variety || process.argv.includes("--queue");
const history = [],
  counts = new Map(),
  perProduct = new Map();
function reversed(s, r) {
  return r === "number" || (r === "line" && s.foil) || (r === "headline" && s.entry?.id === "crest");
}
const seenIds = new Set();
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
for (let i = 1; i <= (campaign ? queue.length : 12); i++) {
  const id = campaign ? queue[i - 1].id : "h" + String(i).padStart(2, "0"),
    dir = (variety ? ".render/variety/" : campaign ? ".render/queue/" : ".render/stages/") + id;
  const s = JSON.parse(fs.readFileSync(dir + ".json"));
  if (variety) {
    for (const [key, value] of Object.entries(queue[i - 1])) assert.equal(s[key], value, id + " stale " + key);
    const plan = JSON.parse(fs.readFileSync(dir + ".plan.json"));
    assert.deepEqual(s.entry, plan.entry, id + " changed after selection");
    const { id: layout } = s.entry;
    assert.equal(layout, s.layout);
    assert.deepEqual(s.texts, plan.texts);
    assert.deepEqual(s.products, plan.products);
    assert(Object.hasOwn(STAGE_LAYOUTS, layout));
    assert.equal(s.headlineRows.map((r) => r.text).join(" "), s.texts[0]);
    assert(s.logo && s.texts[4] === "(562) 999-4994" && s.texts[5] === "IPHONES LA");
    const positions = composition(s.rects, s.image.width);
    for (const prev of history.slice(-3)) {
      assert(prev.layout !== layout && distinct(prev.positions, positions), id + " repeats " + prev.id);
    }
    history.push({ id, layout, positions });
    counts.set(layout, (counts.get(layout) || 0) + 1);
    const product = s.subject || "iphone";
    if (!perProduct.has(product)) perProduct.set(product, new Set());
    perProduct.get(product).add(layout);
  }
  assert(!seenIds.has(s.pair_id));
  seenIds.add(s.pair_id);
  assert.equal(s.image.filename, s.pair_id + ".jpg");
  assert.equal(s.video.filename, s.pair_id + ".mp4");
  assert.equal(digest(fs.readFileSync(dir + ".mp4")), s.video.digest);
  assert.equal(digest(fs.readFileSync(dir + ".poster.jpg")), s.image.digest);
  const poster = execFileSync("ffmpeg", [
    "-v",
    "error",
    "-i",
    dir + ".mp4",
    "-vf",
    "select=eq(n\\," + s.frame + ")",
    "-frames:v",
    "1",
    "-q:v",
    "1",
    "-f",
    "image2pipe",
    "-vcodec",
    "mjpeg",
    "-",
  ]);
  assert.equal(digest(poster), s.image.digest);
  assert(s.motion.ok && s.motion.frames === 240 && Math.abs(s.level + 16) < 0.25);
  const w = 270,
    area = w * w;
  const a = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", dir + ".mp4", "-an", "-vf", "scale=270:270,format=gray", "-f", "rawvideo", "-"],
    { maxBuffer: area * 241 },
  );
  assert.equal(a.length, area * 240);
  assert.equal(s.check.clean, true);
  const regions = ["headline", "line", "claim", "footer", "call to action", "number", "selling points"];
  const roi = regions.map((r) => {
    // Desktop OfferUp displays a 1080 square at 652 × 728 with object-fit: cover.
    // Require breathing room on both sides even after the gallery crops it.
    const [l, , right] = s.rects[r];
    const crop = (1080 * (1 - 652 / 728)) / 2;
    assert(Math.min(l, 1080 - right) >= crop + 38, id + " cropped " + r);
    const [x, y, X, Y] = s.rects[r].map((n) => Math.round(n / 4)),
      sorted = [];
    for (let b = y; b < Y; b++) for (let j = x; j < X; j++) sorted.push(b * w + j);
    const mark = reversed(s, r) ? sorted.filter((n) => a[n] < 70) : sorted.filter((n) => a[n] > 182);
    assert(mark.length > 12, r);
    return [mark, r];
  });
  let maxFrameChange = 0,
    movement = 0,
    errors = {};
  for (let f = 0; f < 240; f++) {
    const p = area * f;
    for (const [mark, r] of roi) {
      const mismatch = mark.filter((n) => (reversed(s, r) ? a[n + p] > 132 : a[n + p] < 126)).length / mark.length;
      errors[r] = Math.max(errors[r] || 0, mismatch);
      assert(mismatch < 0.08, [id, r, f, mismatch].join(" "));
    }
    if (f) {
      let d = 0;
      for (let j = 0; j < area; j++) d += Math.abs(a[p + j] - a[p - area + j]);
      maxFrameChange = Math.max(maxFrameChange, d / area);
      movement += d / area;
    }
  }
  assert(maxFrameChange < 17);
  console.log(
    id,
    (100 * Math.max(...Object.values(errors))).toFixed(2) + "%",
    maxFrameChange.toFixed(1),
    movement.toFixed(1),
  );
  assert(movement > 1);
  checkLetters(s, dir);
}
if (variety) {
  assert(counts.size >= 7 && Math.max(...counts.values()) <= Math.ceil(history.length / 5));
  assert.equal(perProduct.size, 4);
  for (const [product, set] of perProduct) assert(set.size >= 3, product + " needs more variety");
  console.log(Object.fromEntries(counts), Object.fromEntries(perProduct));
}

// Measure connected ink on the finished 1080px JPEGs. Detect a joined
// pair as one component. Ignore dots by taking the main bodies only.
function checkLetters(m, src) {
  const id = m.id;
  const a = execFileSync("ffmpeg", ["-v", "error", "-i", src + ".poster.jpg", "-vf", "format=gray", "-f", "rawvideo", "-"], {
    maxBuffer: 2000000,
  });
  const w = 1080;
  for (let [part, row, box] of [
    ...(m.headlineRows || [{ text: m.texts[0] }]).map((r) => ["headline", r.text, r.rect]),
    ["line", m.texts[1]],
    ["number", m.texts[4]],
  ]) {
    let [l, t, r, b] = (box || m.rects[part]).map(Math.round);
    const inverted = reversed(m, part),
      seen = new Set(),
      components = [];
    if (part === "number") {
      l += 37;
      r -= 37;
      t += 7;
      b -= 7;
    }
    const ink = (j) => (inverted ? a[j] < 110 : a[j] > 166);
    for (let y = t; y < b; y++)
      for (let x = l; x < r; x++) {
        let j = w * y + x;
        if (!ink(j) || seen.has(j)) continue;
        let q = [j],
          rows = {},
          x0 = r,
          x1 = l,
          y0 = b,
          y1 = t;
        seen.add(j);
        for (let k = 0; k < q.length; k++) {
          const u = q[k],
            yy = Math.floor(u / w),
            xx = u % w;
          x0 = Math.min(x0, xx);
          x1 = Math.max(x1, xx);
          y0 = Math.min(y0, yy);
          y1 = Math.max(y1, yy);
          rows[yy] ??= [xx, xx];
          rows[yy][0] = Math.min(rows[yy][0], xx);
          rows[yy][1] = Math.max(rows[yy][1], xx);
          for (let dx = -1; dx <= 1; dx++)
            for (let dy = -1; dy <= 1; dy++) {
              let v = u + dx + dy * w;
              if (xx + dx < l || xx + dx >= r || yy + dy < t || yy + dy >= b || seen.has(v) || !ink(v)) continue;
              q.push(v);
              seen.add(v);
            }
        }
        if (y1 - y0 > (b - t) * 0.36) components.push({ x0, x1, rows });
      }
    components.sort((a, b) => a.x0 - b.x0);
    // a phone number's hyphen is shorter than the letter test, so it is never counted (DESIGN-LAW 202)
    let letters = row.replace(part === "number" ? /[ ,.-]/g : /[ ,.]/g, ""),
      gaps = [];
    for (let i = 1; i < components.length; i++) {
      const A = components[i - 1].rows,
        B = components[i].rows;
      const gap = Math.min(
        ...Object.keys(A)
          .filter((y) => B[y])
          .map((y) => B[y][0] - A[y][1] - 1),
      );
      gaps.push(gap);
    }
    assert.equal(components.length, letters.length, id + " " + part);
    assert(Math.min(...gaps) >= 1, id + " " + part + " letters touch");
    console.log(id, part, letters, gaps.join(" "));
  }
}
