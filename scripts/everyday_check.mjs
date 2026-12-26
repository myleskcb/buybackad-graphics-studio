// Run without a browser, in addition to the frame-by-frame release audit.
import assert from "node:assert/strict";
import { statSync, readFileSync } from "node:fs";
import { everyday, families } from "../motion/everyday/catalog.js";
import { blank, readBoard, remember, shortlist } from "../motion/everyday/director.js";
import { pool, plan } from "../motion/everyday/pool.js";
import { fullStyle } from "../motion/fullad.js";
import { stageFor } from "../motion/season-stage.js";
import { SHOP_OFFER } from "../motion/shop-offer.js";
import { TRACKS, SOUND_ALIASES, DEFAULT_STYLE, WEIGHTS } from "../motion/catalog.js";
import { checkPictures, phoneIds } from "./shop_recipe.mjs";
import { FILMS, directCues } from "../motion/commercial.js";
import { STAGE_LAYOUTS } from "../motion/stage-layout.js";

const frames = JSON.parse(readFileSync("motion/turn3d.json")).phones;
const board = blank();
const chosen = plan(board);
assert.equal(chosen.length, 48);
assert.equal(new Set(pool.map(({ recipe: { id, ...r } }) => JSON.stringify(r))).size, 192);
for (const t of TRACKS.filter((t) => t.kind === "commercial")) assert.equal(WEIGHTS.track[t.id], 0);
assert.deepEqual(plan(board), chosen);
assert.deepEqual(board, blank());
assert.equal(families.length, 16);
assert.equal(pool.length, 192);
assert.equal(new Set(pool.map((x) => x.id)).size, 192);
const source = JSON.parse(readFileSync("motion/sounds/tracks/index.json")).tracks;
const music = everyday.map((x) => x.track);
assert.equal(new Set(everyday.map((x) => x.track + "@" + x.musicStart)).size, 48);
assert(new Set(music).size >= 23);
for (const cut of everyday) {
  const record = source.find((x) => x.id === cut.track);
  assert(
    record && /^(public domain|CC BY 4.0)$/i.test(record.license) && record.source && !cut.track.startsWith("day_"),
  );
  assert(cut.musicStart >= 0 && cut.musicStart <= 4);
  assert(music.filter((t) => t === cut.track).length <= 3);
}
for (const key of ["id", "path", "sounds", "slots"]) {
  const unique = new Set(everyday.map((x) => JSON.stringify(key === "slots" ? { ...x.slots, name: "" } : x[key])));
  assert.equal(unique.size, 48, key);
}
for (const family of families) {
  assert.equal(pool.filter((x) => x.direction === family).length, 12);
  assert.equal(chosen.filter((x) => x.direction === family).length, 3);
}
for (const x of pool) {
  const r = x.recipe,
    f = everyday.find((y) => y.key === r.key);
  assert(!STAGE_LAYOUTS[f.layout] && !FILMS.some((y) => y.key === f.key));
  assert(f.path.length === 5 && f.path.every((p) => p.length === f.path[0].length && p.every(Number.isFinite)));
  const recording = TRACKS.find((t) => t.id === f.track);
  assert(recording && !SOUND_ALIASES.track[f.track]);
  assert(statSync("motion/sounds/tracks/" + f.track + ".mp3").size > 70000);
  checkPictures(r);
  const phones = r.file ? ["sub-" + r.file] : phoneIds(r.hand, r.key);
  if (!r.file)
    assert(
      phones.every((id) => frames[id]),
      x.id,
    );
  const style = {
    ...DEFAULT_STYLE,
    area: SHOP_OFFER.area,
    aspect: "1:1",
    season_stage: r.key,
    stage_layout: r.layout,
    stage_background: r.stage_background,
    headline: r.headline,
    feed_line: r.line,
    points: r.points,
    subject: r.subject,
    duration: 8,
    track: r.track,
    phones,
  };
  const scene = stageFor(style);
  assert.equal(scene.clip, r.stage_background || "");
  assert.equal(scene.season, "off");
  assert.equal(stageFor({ ...style, aspect: "9:16" }), undefined);
  assert.equal(stageFor({ ...style, stage_background: "clip_foo" }).clip, "");
  const fixed = fullStyle({ ...style, ...SHOP_OFFER, offer_id: r.id }, 99, []);
  assert.equal(fixed.track, f.track);
  assert.equal(fixed.number, SHOP_OFFER.number);
  const custom = fullStyle(
    { ...style, stage_background: "studio", number: "(555) 123-4516" },
    55,
    phones.map((id) => ({ id })),
  );
  assert.equal(custom.track, f.track);
  assert.notEqual(custom.number, SHOP_OFFER.number);
  const cues = directCues(scene, fixed, []);
  assert(!cues.fire && cues.times.length === 4);
}
const [a, b] = chosen;
const first = shortlist(chosen, board).winners[0].item;
board.votes[first.id] = { grade: "bad" };
assert(!shortlist(chosen, board, { count: 48 }).winners.some((r) => r.item.id === first.id));
assert(!plan(board).some((x) => x.id === first.id));
board.votes[first.id] = { grade: "neutral" };
assert.deepEqual(plan(board), chosen);
board.votes[b.id] = { grade: "good", details: { motion: "good", effects: "bad" } };
assert.equal(shortlist(chosen, board).winners[0].item, b);
assert.equal(shortlist(chosen, board, { eligible: (i) => i === b, accept: () => false }).winners.length, 0);
for (let i = 0; i < 31; i++) remember(board, a);
assert.equal(board.recent.length, 30);
assert(shortlist([a, b], board).winners.at(-1).item === a);
assert.throws(() => readBoard({ version: 1, votes: { [a.id]: { grade: "green" } } }, pool));
assert.deepEqual(readBoard({ version: 1, votes: { "wrong-key": { grade: "bad" } } }, pool), blank());
assert.equal(readBoard({ ...board, recent: Array(50).fill(b.id) }, pool).recent.length, 30);
console.log(
  "Everyday · 16 families, 192 candidates, 48 independent takes. Ratings, exclusions, history, customer and stock controls passed.",
);

const { makerRecording } = await import("../motion/direction.js");
const ordinary = { sound_kit: "pop", track: "none", seed: 18, season: "off" };
for (let i = 0; i < 1000; i++) {
  const st = makerRecording({
    ...ordinary,
    seed: i,
    mix: ["auto", "editorial", "rhythm", "bright", "kinetic", "cinema"][i % 6],
  });
  assert(st.requireRecording && TRACKS.find((t) => t.id === st.track)?.credit);
  assert.equal(st.tone, "studio");
  assert.deepEqual(makerRecording({ ...st }), st);
}
for (const pref of [
  { mix: "custom" },
  { season: "christmas" },
  { season: "new_year" },
  { no_music: true },
  { track: "upload" },
  { recording: "km_exhilarate" },
  { season_stage: "film-e05" },
  { sound_kit: "none" },
]) {
  const spec = { ...ordinary, ...pref };
  assert.deepEqual(makerRecording({ ...spec }), spec);
}
assert.deepEqual(makerRecording({ ...ordinary }, new Set(["track"])), ordinary);
console.log(
  "Ordinary automatic maker scores use library recordings. Music overrides, seasons and directed cuts retained.",
);
