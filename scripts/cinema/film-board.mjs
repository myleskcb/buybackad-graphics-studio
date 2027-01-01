// A board ID belongs to one finished cut. Always sign the poster taken from
// that same MP4. The OfferUp release manifest is intentionally separate.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import * as fs from "node:fs";
import { filmScores } from "./film-scores.mjs";
import { pairs } from "../../motion/everyday/pairs.js";
import { everydayFilm } from "../../motion/everyday/catalog.js";
import { byId, modelTitle, finishTitle, family } from "../../motion/cinema/models.js";
import { boxes } from "../../motion/box-catalog.js";
import { TRACKS } from "../../motion/tracks.js";
import { shopCopy } from "../../motion/shop-offer.js";
const build = process.argv.includes("--build"),
  audit = process.argv.includes("--audit");
const dir = (process.env.CINEMA_CACHE || "scratch_48") + "/shoot",
  out = "assets/cinema48";
const index = "motion/everyday/cinema.js";
const digest = (b) => createHash("sha256").update(b).digest("hex");
const hash = (f) => digest(fs.readFileSync(f));
const films = [],
  audios = new Set(),
  media = new Set(),
  blocks = new Set(),
  shots = new Set();
const existing = fs.existsSync(index) ? (await import("../../motion/everyday/cinema.js")).cinema : [];
// A design keeps its board number. Each replacement has an independent
// vote key. Keep old download URLs and their original content intact.
const revisions = {
  c02: { current: "c02v2", previous: "webuy-b043b4d86261-e33b8839596e" },
  c28: { current: "c28v2", previous: "webuy-40e83e84c0e8-91a22652f0c2" },
  c37: { current: "c37v2", previous: "webuy-fe7e1e080992-3835834f6dd2" },
};
const products = new Set();
const pretty = (id) => {
  const { model, color } = byId[id];
  return modelTitle(model) + " · " + finishTitle(color, model);
};
// Compare positions of the same roles, independent of model, headline length,
// colour and the varying widths of the condition chips.
function placement(cut) {
  const at = ["logo", "LONG BEACH", "TEXT US", "(562) 999-4994", "USED"].map((name) => {
    const { x, y } = cut.marks.find((m) => m.str === name);
    return [name === "USED" && y > 700 && x > 300 && x < 700 ? 500 : x, y];
  });
  const headline = cut.marks.find((m) => /BUY|CASH/.test(m.str));
  return digest(JSON.stringify([at, headline.y])).slice(0, 12);
}
function verify(j, base, source, poster) {
  const video = base + ".mp4",
    image = base + ".jpg";
  const streams = JSON.parse(
    execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", video]),
  ).streams;
  const v = streams.find((s) => s.codec_type === "video"),
    a = streams.find((s) => s.codec_type === "audio");
  assert(
    v.width === 1080 &&
      v.height === 1080 &&
      v.codec_name === "h264" &&
      v.pix_fmt === "yuv420p" &&
      +v.nb_frames === 240 &&
      v.r_frame_rate === "30/1" &&
      +v.duration === 8,
    j.id + " picture",
  );
  assert(a.codec_name === "aac" && a.channels === 2 && Math.abs(+a.duration - 8) < 0.04, j.id + " stereo");
  assert(poster >= 180 && poster < 237);
  // Decode once. Collect every luminance frame, the selected JPEG and
  // both unmodified AAC bitstreams on independent binary pipes.
  const width = 96,
    step = width * width;
  const result = spawnSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-xerror",
      "-threads",
      "2",
      "-filter_threads",
      "1",
      "-i",
      video,
      "-i",
      "assets/everyday/" + pairs[source] + ".mp4",
      "-map",
      "0:v:0",
      "-vf",
      "scale=96:96:flags=area,format=gray",
      "-f",
      "rawvideo",
      "pipe:1",
      "-map",
      "0:v:0",
      "-vf",
      "select=eq(n\\," + poster + ")",
      "-frames:v",
      "1",
      "-q:v",
      "1",
      "-c:v",
      "mjpeg",
      "-f",
      "image2pipe",
      "pipe:3",
      "-map",
      "0:a:0",
      "-c:a",
      "copy",
      "-f",
      "adts",
      "pipe:4",
      "-map",
      "1:a:0",
      "-c:a",
      "copy",
      "-f",
      "adts",
      "pipe:5",
    ],
    { stdio: ["ignore", "pipe", "pipe", "pipe", "pipe", "pipe"], maxBuffer: 12 * 1024 * 1024 },
  );
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr.toString());
  const [, data, , bytes, mix, original] = result.output;
  assert(bytes.equals(fs.readFileSync(image)), j.id + " mismatched photo");
  assert(mix.length > 0 && mix.equals(original), j.id + " mismatched mix");
  audios.add(digest(mix));
  // Count visible change on every decoded frame. Reject a static movie,
  // long freezes, blank frames and single-frame scene cuts.
  assert.equal(data.length, step * 240);
  let hold = 0,
    maxHold = 0,
    peak = 0,
    action = 0;
  for (let f = 0; f < 240; f++) {
    let delta = 0,
      low = 255,
      high = 0;
    for (let k = f * step; k < (f + 1) * step; k++) {
      low = Math.min(low, data[k]);
      high = Math.max(high, data[k]);
      if (f) delta += Math.abs(data[k] - data[k - step]);
    }
    assert(high - low >= 112, j.id + " blank " + f);
    delta /= step;
    peak = Math.max(delta, peak);
    action += delta;
    hold = delta < 0.035 ? hold + 1 : 0;
    maxHold = Math.max(maxHold, hold);
  }
  console.log(j.id, "poster", poster, "motion", action.toFixed(1), "peak", peak.toFixed(2), "hold", maxHold);
  assert(action > 48 && peak < 45 && maxHold < 40, j.id + " inspect motion");
}
assert.equal(filmScores.length, 48);
if (build) fs.mkdirSync(out, { recursive: true });
for (const j of filmScores) {
  const id = j.id,
    src = dir + "/" + id;
  const ratingId = revisions[id]?.current || id;
  const old = existing.find((r) => r.id === ratingId);
  if (audit && process.argv.length > 3 && !process.argv.includes(id)) continue;
  const source = Object.keys(pairs).find((r) => r.slice(1, 3) === id.slice(1));
  const film = everydayFilm("film-" + source.slice(0, 3));
  const song = TRACKS.find((r) => r.id === film.track);
  const cut = build || audit ? JSON.parse(fs.readFileSync(src + ".json")) : old;
  const { poster, pair } = cut;
  if (build || audit) {
    for (const key of Object.keys(j))
      if (j[key] !== undefined) assert.deepEqual(cut[key], j[key], id + " " + key);
    assert.equal(cut.source, source);
    assert.equal(cut.track, song.id);
    assert.equal(cut.credit || "", song.credit || "");
    assert(shopCopy(cut.texts));
    assert.deepEqual(
      cut.cues.marks.map((m) => m.sound),
      film.sounds,
    );
    const parts = cut.marks.map((m) => m.str);
    for (const str of [
      "logo",
      "LONG BEACH",
      "TEXT US",
      "(562) 999-4994",
      ...cut.texts[2].toUpperCase().split(", "),
    ])
      assert(parts.includes(str), id + " missing " + str);
    assert(/WE BUY|CASH FOR/.test(parts.join(" ")));
    for (const { x, y, w, h, str } of cut.marks) {
      assert(
        x - w / 2 >= 62 && x + w / 2 <= 938 && y - h / 2 > 4 && y + h / 2 < 985,
        id + " print edge " + str,
      );
    }
  }
  const path = build || audit ? src : out + "/" + pair;
  assert.match(pair, /^webuy-[0-9a-f]{12}-[0-9a-f]{12}$/);
  assert.equal(pair, "webuy-" + hash(path + ".jpg").slice(0, 12) + "-" + hash(path + ".mp4").slice(0, 12));
  if (build || audit || process.argv.includes("--decode")) verify(j, path, source, poster);
  if (old && build) assert.equal(old.pair, pair, "Use a new ID for a re-edited commercial");
  const subject = family(j.models[0]);
  for (const k of j.models) {
    assert.equal(family(k), subject);
    products.add(k);
  }
  if (j.box) {
    const { model, color } = byId[j.models[0]],
      box = boxes[j.box];
    assert.equal(box.model, modelTitle(model));
    assert.equal(box.finish, finishTitle(color, model));
  }
  const cast =
    j.models.map(pretty).join(" + ") +
    (j.box ? " · Retail box" : "") +
    (j.desktop === "brand" ? " · iPhones LA wallpaper" : j.desktop ? " · Desktop" : "");
  const geometry = build || audit ? placement(cut) : old.geometry;
  const entry = {
    id: ratingId,
    geometry,
    set: "cinema",
    design: id,
    name: j.name,
    direction: film.direction,
    recipe: { subject },
    pair,
    poster,
    cast,
    layout: j.layout,
    motion: j.move,
    music: song.id,
    effects: film.sounds.join(" "),
    background: film.direction,
    product: j.models.join("+"),
    title: song.title,
    credit: song.credit || "",
    fit: 98,
  };
  if (!build && !audit) assert.deepEqual(old, entry);
  films.push(entry);
  assert.match(geometry, /^[0-9a-f]{12}$/);
  blocks.add(geometry);
  shots.add(j.move);
  for (const ext of [".mp4", ".jpg"]) {
    const target = pair + ext;
    media.add(target);
    if (build && !fs.existsSync(out + "/" + target))
      fs.copyFileSync(path + ext, out + "/" + target, fs.constants.COPYFILE_FICLONE);
    if (build) assert.equal(hash(out + "/" + target), hash(path + ext));
  }
}
if (audit) console.log("Audited", films.length, "finished cuts,", audios.size, "independent sound edits");
else {
  assert.equal(films.length, 48);
  assert.equal(shots.size, 48);
  assert.equal(blocks.size, 48);
  assert.equal(media.size, 96);
  assert.equal(new Set(films.map(f => f.id)).size, films.length);
  for (const { previous, current } of Object.values(revisions)) {
    const base = out + "/" + previous;
    assert.equal(previous, "webuy-" + hash(base + ".jpg").slice(0, 12) + "-" + hash(base + ".mp4").slice(0, 12));
    assert(films.some(f => f.id === current));
    for (const ext of [".jpg", ".mp4"]) {
      assert(!media.has(previous + ext), "A revised cut needs new media");
      media.add(previous + ext);
    }
  }
  assert.deepEqual(new Set(fs.readdirSync(out)), media);
  if (build) {
    assert.equal(audios.size, 48);
    fs.writeFileSync(
      index,
      "// Generated by scripts/cinema/film-board.mjs --build\nexport const cinema = [\n" +
        films.map((r) => "  " + JSON.stringify(r)).join(",\n") +
        "\n];\n",
    );
  } else assert.equal(existing.length, 48);
  console.log(
    "48 Cinema films, 96 paired assets,",
    products.size,
    "product finishes,",
    new Set(films.map((r) => r.music)).size,
    "music selections,",
    shots.size,
    "movements",
  );
}
