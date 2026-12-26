import { soundPlan } from "./house_sound.mjs";
import { checkRecipe } from "./shop_recipe.mjs";
// The final media files, after H.264 and JPEG compression. Run after
// node scripts/season_stage_check.mjs --encode. Checks all eight seconds.
// ONLY=9,10 checks those numbers of the queue, for a release of a few ads.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import assert from "node:assert/strict";
import { queue as scheduled, originals } from "./season_queue.mjs";
import { composition, distinct, STAGE_LAYOUTS } from "../motion/stage-layout.js";
import { collection } from "./commercial_set.mjs";
import { yearFilm, yearLayouts } from "../motion/year-studies.js";
import { FILMS } from "../motion/commercial.js";
import { TRACKS } from "../motion/tracks.js";
const everyday = process.argv.includes("--everyday");
const { everydayJob, issued } = await import("./everyday_campaign.mjs");
const dayJob = everydayJob(process.argv);
const studies = process.argv.includes("--year-studies");
const hailuo = process.argv.includes("--hailuo");
if (hailuo && !studies) throw Error("Use --hailuo with --year-studies only");
if (["--everyday","--year-studies","--commercials", "--queue", "--variety"].filter((flag) => process.argv.includes(flag)).length > 1)
  throw Error("Choose a single campaign");
const films = everyday || studies || process.argv.includes("--commercials");
const variety = process.argv.includes("--variety");
const queue = everyday ? dayJob.queue : studies ? (await import("./year_campaign.mjs")).yearCampaign(hailuo) : films ? collection : variety ? originals : scheduled;
const queued = process.argv.includes("--queue");
const only = process.env.ONLY?.split(",").map(Number);
if (only && !queued) throw Error("Use ONLY with --queue only");
const campaign = films || variety || queued;
const history = [],
  counts = new Map(),
  perProduct = new Map();
function reversed(s, r) {
  return r === "number" || (r === "line" && s.foil) || (r === "headline" && s.entry?.id === "crest");
}
const report = [];
const seenIds = new Set();
const signatures = new Map();
function unique(field, value, id) {
  if (!signatures.has(field)) signatures.set(field, new Set());
  const seen = signatures.get(field),
    key = JSON.stringify(value);
  assert(!seen.has(key), id + " repeats " + field);
  seen.add(key);
}
// The studio uses saturated oranges and cyans as foregrounds too.
// Use the actual ink/ground midpoint for coverage and component tests.
// The queue's cyan is darker than both white-text cutoffs. It colours
// the subheading and, on house layouts, product words and condition tabs.
const commercial = (s) => films || (queued && s.key.startsWith("film-"));
const sceneFor = (s) => yearFilm(s.key) || FILMS.find((f) => f.key === s.key);
const useMidpoint = (s, part) =>
  commercial(s) || (queued && (part === "line" || (s.house && (part === "headline" || part === "selling points"))));
function midpoint(s) {
  const gray = (hex) => [0.299, 0.587, 0.114].reduce((sum, c, i) => sum + c * parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16), 0);
  const [ground, accent] = s.colours.map(gray);
  return (ground + accent) / 2;
}
const playsAlone = (s) => TRACKS.find((t) => t.id === s.track && t.alone);
function listen(src) {
  const bytes = execFileSync("ffmpeg", ["-v", "error", "-i", src, "-map", "0:a:0", "-ar", "12000", "-ac", "1", "-f", "f32le", "-"]);
  return [bytes, new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4)];
}
// A song that plays alone has nothing over it: what the finished file plays
// is the recording, from its first beat to the end of the ad's last bar.
function songOnly(s, file) {
  const [, signal] = listen(file),
    [, song] = listen("motion/sounds/tracks/" + s.track + ".mp3");
  let xx = 0, xy = 0, yy = 0;
  for (let i = 0; i < 7.9 * 12000; i++) {
    xx += song[i] ** 2;
    xy += song[i] * signal[i];
    yy += signal[i] ** 2;
  }
  const same = xy / Math.sqrt(xx * yy);
  assert(!s.effects.length && s.alone > 0.999 && same > 0.99, s.id + " plays something over its song " + same);
  console.log(s.id, s.track, "alone", same.toFixed(4));
}
function soundAndVideo(s, src, idx) {
  const { id } = s,
    scene = everyday || studies || queued ? sceneFor(s) : FILMS[idx],
    file = src + ".mp4";
  assert.equal(scene.key, s.key);
  const sounds = s.houseSet ? soundPlan(id).cues.marks.map((m) => m.sound) : scene.sounds;
  assert(s.number === s.texts[4] && s.texts[3] === "TEXT US" && s.texts[6] === "LONG BEACH", id);
  assert.equal(s.clip || "", s.stage_background || "");
  if (s.clip) {
    assert(s.live.moving.filter((delta) => delta > 0.1).length >= 12, id + " static background");
    assert(s.cues.scene && s.live.minimumContrast >= 4.5, id + " background cue or contrast");
  }
  assert.deepEqual(
    s.cues.marks.map((m) => m.sound),
    sounds,
  );
  assert.deepEqual(
    s.cues.marks.map((m) => m.t),
    s.cues.times,
  );
  if (scene.kind === "midnight") {
    assert(s.fire.length >= 3 && s.fire[0] === s.cues.zero);
    assert.deepEqual(s.fire, s.cues.fire);
  }
  for (const t of [...s.cues.times, ...s.fire]) assert(Math.abs(t * 30 - Math.round(t * 30)) < 1e-6);
  const song = playsAlone(s);
  if (!song)
    assert(
      s.effects.length === 4 + s.fire.length + (s.clip ? 1 : 0) && s.effects.every((x) => Number.isFinite(x) && x > -47),
      id + " quiet effect " + s.effects,
    );
  if (everyday && !s.houseSet) {
    assert.equal(s.musicStart || 0, scene.musicStart);
    unique("recording and pickup", [s.track, scene.musicStart], id);
  } else unique("track", song ? [s.track, s.date || id] : s.track, id); // a song can come back another day
  unique("timing", s.cues.times, id);
  unique("effects", sounds, id);
  const { streams } = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", file]));
  const [v, a] = streams;
  assert(
    v.codec_name === "h264" && v.width === 1080 && v.height === 1080 && v.r_frame_rate === "30/1" && Number(v.nb_frames) === 240,
  );
  assert(a.codec_name === "aac" && a.channels === 2 && Math.abs(+a.duration - 8) < 0.03);
  const [bytes, signal] = listen(file);
  unique("decoded audio", song ? [digest(bytes), s.date || id] : digest(bytes), id);
  for (let i = 0; i < 8; i++) {
    const energy = signal.subarray(i * 12000, (i + 1) * 12000).reduce((a, x) => a + x * x, 0);
    assert(energy / 12000 > 1e-5, id + " quiet second " + i);
  }
}

const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
for (let i = 1; i <= (campaign ? queue.length : 12); i++) {
  if (only && !only.includes(i)) continue;
  const id = campaign ? queue[i - 1].id : "h" + String(i).padStart(2, "0"),
    dir =
      (everyday ? dayJob.root + "/" : hailuo ? ".render/year-hailuo/" : studies ? ".render/year-studies/" : films ? ".render/house-commercials/" : variety ? ".render/variety/" : campaign ? ".render/queue/" : ".render/stages/") + id;
  const s = JSON.parse(fs.readFileSync(dir + ".json"));
  if (films || queued) checkRecipe(s, queue[i - 1]);
  const film = commercial(s);
  if (film || variety) {
    for (const [key, value] of Object.entries(queue[i - 1])) assert.equal(s[key], value, id + " stale " + key);
    const plan = JSON.parse(fs.readFileSync(dir + ".plan.json"));
    assert.deepEqual(s.entry, plan.entry, id + " changed after selection");
    if (everyday) assert.equal(s.renderRevision, plan.renderRevision, id + " stale proof");
    if (s.houseSet) {
      unique("shop background", s.houseSet, id);
      unique("rendered background", s.plateDigest, id);
      assert(!issued.some((r) => r.plateDigest === s.plateDigest || r.pair === s.pair_id), id + " reuses an issued ad");
      assert.equal(s.plateDigest, plan.plateDigest, id + " changed set after proof");
    }
    const { id: layout } = s.entry;
    assert.equal(layout, s.layout);
    assert.deepEqual(s.texts, plan.texts);
    assert.deepEqual(s.products, plan.products);
    assert(Object.hasOwn(STAGE_LAYOUTS, layout) || Object.hasOwn(yearLayouts, layout));
    assert.equal(s.headlineRows.map((r) => r.text).join(" "), s.texts[0]);
    assert(s.logo && s.texts[4] === "(562) 999-4994" && s.texts[5] === "IPHONES LA");
    const positions = composition(s.rects, s.image.width);
    if (film) {
      soundAndVideo(s, dir, i - 1);
      assert.deepEqual(s.cues, plan.cues);
    }
    for (const prev of queued ? [] : (everyday || studies) ? history : films ? history.slice(history.length - ((i - 1) % 3)) : history.slice(-3)) {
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
  if (playsAlone(s)) songOnly(s, dir + ".mp4");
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
    const kinetic = film && r === "headline" && sceneFor(s)?.kind === "kinetic";
    const low = film ? Math.max(70, midpoint(s) - 26) : 70,
      high = useMidpoint(s, r) ? Math.min(182, midpoint(s) + 45) : 182;
    const mark = reversed(s, r) ? sorted.filter((n) => a[n] < low) : sorted.filter((n) => a[n] > high);
    assert(mark.length > 12, r);
    return [mark, r, kinetic && sorted];
  });
  const motionTrace = [];
  let maxFrameChange = 0,
    movement = 0,
    errors = {};
  for (let f = 0; f < 240; f++) {
    const p = area * f;
    for (const [mark, r, moving] of roi) {
      if (moving) {
        // Kinetic words travel inside their measured headline. Compare ink
        // area against their settled frame, not the original pixel locations.
        const mass = (off) => moving.reduce((n, j) => n + Number(reversed(s, r) ? a[off + j] < 110 : a[off + j] > 150), 0);
        assert(mass(p) > 0.54 * mass(239 * area), id + " moving headline " + f);
        continue;
      }
      const floor = useMidpoint(s, r) ? Math.min(126, midpoint(s)) : 126;
      const mismatch = mark.filter((n) => (reversed(s, r) ? a[n + p] > 132 : a[n + p] < floor)).length / mark.length;
      errors[r] = Math.max(errors[r] || 0, mismatch);
      assert(mismatch < 0.08, [id, r, f, mismatch].join(" "));
    }
    if (f) {
      let d = 0;
      for (let j = 0; j < area; j++) d += Math.abs(a[p + j] - a[p - area + j]);
      maxFrameChange = Math.max(maxFrameChange, d / area);
      movement += d / area;
      if (film) motionTrace.push(Math.round((d / area) * 10));
    }
  }
  if (film) unique("motion trace", motionTrace, id);
  assert(maxFrameChange < 17, id + " cut " + maxFrameChange);
  console.log(id, (100 * Math.max(...Object.values(errors))).toFixed(2) + "%", maxFrameChange.toFixed(1), movement.toFixed(1));
  assert(movement > 1);
  const gaps = checkLetters(s, dir);
  if (films)
    report.push({
      ID: id.toUpperCase(),
      Direction: FILMS.find((f) => f.key === s.key).direction,
      Title: s.name,
      Layout: STAGE_LAYOUTS[s.layout].name,
      Palette: s.palette,
      Typeface: s.face,
      ...(hailuo ? {"Hailuo loop":s.clip,"Live samples":s.live.moving.length,"Lowest sampled contrast":s.live.minimumContrast,
        "Background sound":s.cues.scene.kind,"Cue (seconds)":s.cues.scene.t.toFixed(3),"Cue RMS (dB)":s.effects.at(-1)}:{}),
      Profile: s.profile,
      Headline: s.headline,
      Action: s.texts[3] + " " + s.number,
      Logo: s.texts[5],
      Frames: s.motion.frames,
      "Smallest headline gap (px)": gaps.headline,
      "Smallest number gap (px)": gaps.number,
      "Minimum text contrast": s.check.checks.find((row) => row.id === "reads").value,
      "Music ID": s.track,
      ...(everyday && !s.houseSet ? { "Recording start (s)": s.musicStart || 0 } : {}),
      "Sound effects (seconds)": s.cues.marks.map((m) => m.t.toFixed(2) + " " + m.sound).join(" / "),
      "Fireworks (seconds)": s.fire.map((t) => t.toFixed(2)).join(" / "),
      "Mix before AAC (LUFS)": s.level.toFixed(2),
      "Photo frame (zero based)": s.frame,
      "Exact JPEG match": "Yes",
      Video: s.video.filename,
      Photo: s.image.filename,
    });
}
if (films) {
  assert.equal(seenIds.size, everyday ? 48 : hailuo ? 5 : studies ? 16 : 36);
  assert.equal(counts.size, everyday ? 48 : hailuo ? 5 : studies ? 16 : 7);
  assert.equal(perProduct.size, everyday ? 3 : studies ? 1 : 4);
  const rows = [Object.keys(report[0]), ...report.map((row) => Object.values(row))];
  const csv = rows.map((row) => row.map((cell) => '"' + String(cell).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  fs.writeFileSync(everyday ? dayJob.root + "/audit.csv" : hailuo ? ".render/year-hailuo/audit.csv" : studies ? ".render/year-studies/audit.csv" : ".render/house-commercials/audit.csv", csv + "\r\n");
  console.log(queue.length, "commercials", Object.fromEntries(counts), Object.fromEntries([...signatures].map(([k, v]) => [k, v.size])));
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
  const id = m.id,
    minimum = {};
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
    const cut = useMidpoint(m, part) ? midpoint(m) : inverted ? 110 : 166;
    const ink = (j) => (inverted ? a[j] < cut : a[j] > cut);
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
    let letters = row.replace(part === "number" || commercial(m) ? /[ ,.-]/g : /[ ,.]/g, ""),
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
    minimum[part] = Math.min(minimum[part] ?? Infinity, ...gaps);
    console.log(id, part, letters, gaps.join(" "));
  }
  return minimum;
}
