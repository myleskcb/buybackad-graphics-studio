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
import { directors, yearLayouts, yearTrack } from "../motion/year-studies.js";
import { backgroundsFor, chosenBackground, scoreBackground } from "../motion/stage-backgrounds.js";
import { musicCredit } from "../motion/engine.js";
const la = { subject: "iphone", area: "Long Beach, CA", aspect: "1:1" };
let choices = 0,
  automatic = 0;
const loops = new Set();
for (const field of ["key", "layout", "source", "track", "palette", "path"])
  assert.equal(new Set(directors.map((f) => JSON.stringify(f[field]))).size, 16, field);
for (const f of directors) {
  const st = { ...la, season_stage: f.key };
  assert(!FILMS.some((x) => x.key === f.key));
  assert(!TRACKS.some((x) => x.id === f.track));
  assert(STAGE_LAYOUTS[f.layout] || yearLayouts[f.layout]);
  assert.equal(stageFor({ ...st, aspect: "9:16" }), undefined);
  assert.equal(stageFor({ ...st, subject: "cars" }), undefined);
  assert.equal(stageFor({ ...st, ...SHOP_OFFER }).clip, "");
  assert.equal(stageFor({ ...st, stage_effect: "ny02" }).festive, "ny02");
  assert.equal(stageFor({ ...st, ...SHOP_OFFER, stage_effect: "ny02" }).festive, f.festive);
  const master = TRACKS.find((t) => t.id === f.source);
  assert.equal(yearTrack(f.track).credit, master.credit);
  assert.equal(musicCredit({ track: f.track }), master.credit || "");
  assert(fs.statSync("motion/sounds/tracks/" + f.track + ".mp3").size > 50000);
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
  assert.equal(fullStyle(signed, 1).ground_photo, null);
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
