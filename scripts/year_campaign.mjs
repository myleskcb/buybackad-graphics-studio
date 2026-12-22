import { SHOP_OFFER } from "../motion/shop-offer.js";
import { backgroundsFor } from "../motion/stage-backgrounds.js";
import { directors, yearTrack, yearLayouts } from "../motion/year-studies.js";
import { FILMS } from "../motion/commercial.js";
import { TRACKS } from "../motion/tracks.js";
import { STAGE_LAYOUTS } from "../motion/stage-layout.js";

// Only the isolated campaign CLI needs to extend its original audit tables.
function registerYear() {
  for (const film of directors) {
    if (FILMS.some((f) => f.key === film.key)) continue;
    FILMS.push(film);
    TRACKS.push(yearTrack(film.track));
    if (yearLayouts[film.layout]) STAGE_LAYOUTS[film.layout] = yearLayouts[film.layout];
  }
}
export function yearRecipes() {
  return directors.map(({ id, key, hand, layout, season, festive, track, house, headline, line, index }) => ({
    id,
    key,
    hand,
    layout,
    season,
    festive,
    track,
    house,
    headline,
    line,
    effectsLevel: 0.59,
    points: ["New, Used, Sealed", "New, Used, Damaged", "Sealed, Open Box, Used"][index % 3],
  }));
}

// One proof per approved electronics loop. These are separate from the dated releases.
export const trials = {
  yr01: "clip_city_gold",
  yr02: "clip_phone_light",
  yr03: "clip_city_aerial",
  yr05: "clip_neon_street",
  yr06: "clip_circuit",
};
export function yearCampaign(hailuo = false, matrix = false) {
  registerYear();
  const rows = yearRecipes();
  if (matrix)
    return rows.flatMap((r, i) =>
      backgroundsFor(directors[i], SHOP_OFFER).map((stage_background) => ({ ...r, stage_background })),
    );
  return hailuo ? rows.filter((r) => trials[r.id]).map((r) => ({ ...r, stage_background: trials[r.id] })) : rows;
}
