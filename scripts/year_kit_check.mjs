// The maker must work without installing a shop campaign or widening the shuffle.
import assert from "node:assert/strict";
import fs from "node:fs";
import { FILMS } from "../motion/commercial.js";
import { CLIPS } from "../motion/clips.js";
import { TRACKS } from "../motion/tracks.js";
import { STAGE_LAYOUTS } from "../motion/stage-layout.js";
import { stageFor, stageSubjects } from "../motion/season-stage.js";
import { SHOP_OFFER } from "../motion/shop-offer.js";
import { fullStyle } from "../motion/fullad.js";
import { cueTrack, directors, yearLayouts, yearTrack } from "../motion/year-studies.js";
import { effectsLevel } from "../motion/direction.js";
import { backgroundsFor, chosenBackground, scoreBackground } from "../motion/stage-backgrounds.js";
import { musicCredit } from "../motion/engine.js";
const la = { subject: "iphone", area: "Long Beach, CA", aspect: "1:1" };
let choices = 0,
  automatic = 0;
const loops = new Set();
for (const field of ["key", "layout", "source", "cue", "palette", "path"])
  assert.equal(new Set(directors.map((f) => JSON.stringify(f[field]))).size, 16, field);
// Each scene plays one whole song (tracks.js `alone`), every song in two scenes; its picture keeps its own beats.
const songs = TRACKS.filter((t) => t.alone);
assert.equal(songs.length, 8);
for (const t of songs) assert.equal(directors.filter((f) => f.track === t.id).length, 2, t.id);
for (const f of directors) {
  const st = { ...la, season_stage: f.key };
  assert(!FILMS.some((x) => x.key === f.key));
  const song = songs.find((x) => x.id === f.track);
  assert(!TRACKS.some((x) => x.id === f.cue) && song);
  assert(STAGE_LAYOUTS[f.layout] || yearLayouts[f.layout]);
  assert.equal(stageFor({ ...st, aspect: "9:16" }), undefined);
  assert.equal(stageFor({ ...st, subject: "cars" }), undefined);
  assert.equal(stageFor({ ...st, ...SHOP_OFFER }).clip, "");
  assert.equal(stageFor({ ...st, stage_effect: "ny02" }).festive, "ny02");
  assert.equal(stageFor({ ...st, ...SHOP_OFFER, stage_effect: "ny02" }).festive, f.festive);
  const master = TRACKS.find((t) => t.id === f.source);
  assert.equal(yearTrack(f.cue).credit, master.credit);
  // a design saved with the scene's old mix plays the scene's song, and credits it
  for (const track of [f.track, f.cue]) assert.equal(musicCredit({ track }), song.credit);
  for (const file of [f.track, f.cue]) assert(fs.statSync("motion/sounds/tracks/" + file + ".mp3").size > 50000);
  // the picture moves to the edit it was cut to, unless another song is picked by hand
  assert.equal(cueTrack(stageFor(st), { track: f.track }), f.cue);
  assert.equal(cueTrack(stageFor(st), { track: "km_werq" }), "km_werq");
  assert.equal(effectsLevel({ track: f.track, sfx_volume: 0.59, season: "new_year" }), 0);
  assert.equal(effectsLevel({ track: f.track, song_effects: 0.3 }), 0.3);
  assert.equal(effectsLevel({ track: f.track, sfx_volume: 0.59, music_volume: 0 }), 0.59);
  for (const subject of stageSubjects)
    for (const area of [la.area, "Seattle, WA", ""]) {
      const item = { ...st, subject, area };
      const allowed = backgroundsFor(f, item);
      const auto = chosenBackground(f, item);
      if (auto) assert(allowed.includes(auto) && !CLIPS[auto].byHand);
      assert.equal(chosenBackground(f, { ...item, stage_background: "studio" }), "");
      for (const clip of Object.keys(CLIPS)) {
        const active = stageFor({ ...item, stage_background: clip }).clip;
        assert.equal(active, allowed.includes(clip) ? clip : "");
        assert.notEqual(active, "clip_gold_bars");
        if (subject !== "iphone") assert.notEqual(active, "clip_phone_light");
        if (area !== la.area) assert(!active.startsWith("clip_city_"));
      }
    }
  if (chosenBackground(f, st)) automatic++;
  for (const id of backgroundsFor(f, st)) {
    loops.add(id);
    choices++;
    const ad = { spot: { end: 1 }, cues: { times: [0.1, 1, 4, 7], fire: [2.4, 5] } };
    scoreBackground(ad, id);
    assert.equal(ad.cues.scene.kind, CLIPS[id].scene.sfx);
    assert(ad.sceneT > 1.44 && ad.cues.fire.every((t) => Math.abs(t - ad.sceneT) > 0.32));
    assert(Math.abs(30 * ad.sceneT - Math.round(30 * ad.sceneT)) < 1e-7);
    if (CLIPS[id].scene.moment != null) assert(Math.abs(ad.sceneT + ad.clipOffset - CLIPS[id].scene.moment) < 1e-7);
  }
  const signed = {
    ...SHOP_OFFER,
    ...st,
    stage_layout: f.layout,
    phones: ["15-pro-max-blue"],
    offer_id: f.id,
    track: f.track,
    headline: f.headline,
    feed_line: f.line,
    points: "New, Used, Sealed",
  };
  const made = fullStyle(signed, 1), timed = yearTrack(f.cue).bpm;
  assert.equal(made.ground_photo, null);
  assert.deepEqual([made.track, made.bpm], [f.track, timed > 160 ? timed / 2 : timed]);
  assert.deepEqual(fullStyle({ ...signed, track: f.cue }, 1).bpm, made.bpm); // pairs released with the old mix
  assert.throws(() => fullStyle({ ...signed, track: "km_werq" }, 1), /./);
  assert.throws(() => fullStyle({ ...signed, stage_background: "clip_gold_bars" }, 1), /Incompatible shop background/);
}
assert.deepEqual([choices, automatic, loops.size], [15, 8, 5]);
console.log(
  directors.length,
  "directions,",
  choices,
  "approved pairings,",
  automatic,
  "LA defaults,",
  loops.size,
  "Hailuo loops. Customer, location, subject and cue guards passed.",
);
