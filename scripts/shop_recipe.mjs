// The same recipe is checked at selection, after encoding and at publication.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FILMS } from "../motion/commercial.js";
import { stageFor } from "../motion/season-stage.js";
import { HOUSE_COLOURS } from "../motion/house-colours.js";
import { SHOP_OFFER, shopCopy } from "../motion/shop-offer.js";
import { pictureVerdict } from "./picture_gate.mjs";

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
  return [...hand].map((code) => {
    const id = key.startsWith("film-") && code === "a" ? "18-pro-max-silver" : ids[parseInt(code, 16)];
    assert(id, "Unknown phone in " + key);
    return id;
  });
}

export function checkProducts(m, recipe) {
  const products = recipe.file
    ? [recipe.file, recipe.file2].filter(Boolean)
    : phoneIds(recipe.hand, recipe.key).map((v) => "iphone-" + v);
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
