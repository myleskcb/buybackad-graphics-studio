import { productId } from "../motion/model-demand.js";
// The same recipe is checked at selection, after encoding and at publication.
import { verifiedHand } from "./house_cast.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { FILMS } from "../motion/commercial.js";
import { stageFor } from "../motion/season-stage.js";
import { HOUSE_COLOURS } from "../motion/house-colours.js";
import { SHOP_OFFER, shopCopy } from "../motion/shop-offer.js";
import { pictureVerdict } from "./picture_gate.mjs";
import { soundPlan } from "./house_sound.mjs";
import { stable, candidate, houseSet } from "./house_stage.mjs";

// Read once per invocation. A stale --resume file, proof or private review
// must never silently keep the old credit or the previous scenery painter.
const renderSource = ["watermark.js", "scripts/house_sound.mjs", "scripts/house_stage.mjs", "scripts/season_stage_check.mjs",
  "scripts/brands/iphones-la.png", "motion/season-stage.js", "motion/fullad.js", "motion/engine.js",
  "motion/commercial-motion.js", "motion/everyday/portable.js", "motion/cinema/displays.js", "motion/cinema/orbit.js", "scripts/house_cast.mjs", "motion/model-demand.js", "motion/product-demand.js", "motion/everyday/catalog.js", "motion/everyday/scenery.js"];
export const renderRevision = renderSource.reduce(
  (hash, path) => hash.update(path).update(readFileSync(path)), createHash("sha256"),
).digest("hex");

const ids = [
  "17-pro-max-silver",
  "17-pro-max-deep-blue",
  "17-pro-max-cosmic-orange",
  "16-pro-max-white",
  "16-pro-max-desert",
  "16-pro-max-black",
  "15-pro-max-natural",
  "14-pro-max-silver",
  "13-pro-max-gold",
  "18-pro-max-glacier",
  "18-pro-glacier",
  "17-pro-silver",
];

// The two casts use "a" for different phones. Product identity stays with
// the recipe even if its layout changes.
export function phoneIds(hand, key) {
  if (Array.isArray(hand)) return verifiedHand(hand, key);
  return [...hand].map((code) => {
    const id = key.startsWith("film-") && code === "a" ? "18-pro-max-silver" : ids[parseInt(code, 16)];
    assert(id, "Unknown phone in " + key);
    return id;
  });
}

export function checkProducts(m, recipe) {
  const products = recipe.file
    ? [recipe.file, recipe.file2].filter(Boolean)
    : phoneIds(recipe.hand, recipe.key).map(productId);
  assert.deepEqual(m.products, products, recipe.id + " product substitution");
}

const flags = JSON.parse(readFileSync("assets/cutout-flags.json"));
const photos = JSON.parse(readFileSync("assets/cutouts/ATTRIBUTION.json"));

export function checkPictures(recipe) {
  const film = FILMS.find((s) => s.key === recipe.key);
  for (const id of [recipe.file, recipe.file2, film?.accessory, film?.companion].filter(Boolean)) {
    // The licensed Mac Studio photograph was added after the cutout grid.
    if (id === "photo-mac-studio-angle" && photos[id]?.license && !flags[id]) continue;
    assert.equal(pictureVerdict(id, "phones"), null, recipe.id + " blocked " + id);
    assert(id.startsWith("qs-"), recipe.id + " expected catalog photography: " + id);
  }
}

export function checkRecipe(m, recipe) {
  checkPictures(recipe);
  const { id, key, season, festive, house, layout = "classic" } = recipe;
  const scene = stageFor({ ...SHOP_OFFER, aspect: "1:1", season_stage: key, stage_background: recipe.stage_background, season, festive, stage_type: house ? "house" : "" });
  const colors = HOUSE_COLOURS.find((c) => c.key === scene.palette).colors;
  for (const [k, v] of Object.entries(recipe)) assert.deepEqual(m[k], v, id + " stale " + k);
  checkProducts(m, recipe);
  // A released picture that only gets another song (--sound-only) stays as it was released.
  assert(m.makerCredit === true || (m.keeps && m.makerCredit === false), id + " needs a new credited export");
  assert.equal(m.renderRevision, renderRevision, id + " needs a fresh render");
  if (scene.everyday) {
    assert.equal(m.release, recipe.release, id + " belongs to another release");
    if (recipe.release === stable) assert(!m.houseSet && !m.plateDigest, id + " private commercial in customer gallery");
    else {
      assert.equal(recipe.release, candidate);
      assert.equal(m.houseSet, houseSet(id).key);
      const sound = soundPlan(id);
      assert.equal(m.track, sound.track);
      assert.deepEqual(m.cues, sound.cues);
      assert(!m.musicStart && !m.credit, id + " public recording on shop mix");
      assert.match(m.plateDigest, /^[0-9a-f]{64}$/);
      assert(!m.stage_background && !m.clip, id + " uses a shared clip");
    }
  }
  assert.equal(m.profile, SHOP_OFFER.offer_profile, id + " requires a fresh shop export");
  assert.equal(m.seed, parseInt(id, 36));
  assert.equal(m.layout, layout);
  assert.equal(m.face, scene.face);
  assert.equal(m.palette, scene.palette);
  assert.deepEqual(m.colours, [colors.ground, colors.accent, colors.ink]);
  assert.equal(scene.clip || "", recipe.stage_background || "", id + " invalid background");
  assert((m.clip || "") === (scene.clip || "") && m.logo && m.rects?.["call to action"] && m.rects.number, id + " missing stage elements");
  assert(shopCopy(m.texts) && m.number === SHOP_OFFER.number, id + " missing contact");
  assert.deepEqual(m.texts.slice(0, 3), [recipe.headline, recipe.line, recipe.points]);
  assert(m.check.clean && m.motion.ok && m.motion.frames === 240);
}
