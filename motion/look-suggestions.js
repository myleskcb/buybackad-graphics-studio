// Palette -> face/effect pairs from the approved square previews. Repeated pairs
// keep their observed frequency. Keep the customer's review data out of the app.
const approved = {
  arctic_teal: "sport/gradient note/glass barrio/foil varsity/inline tech/outline_shadow squad/double_outline grotesk/double_outline boogie/inline retro/double_outline house/foil",
  black_gold: "protest/glass boogie/double_outline house/box boogie/foil tall/glass speed/glow house/box",
  black_green: "street/cutout",
  black_lime: "stencil/foil warp/hard_shadow tech/hard_shadow",
  black_on_aqua: "boogie/box house/box warp/glass toon/stamped",
  black_on_lilac: "house/sticker house/foil toon/sticker house/foil",
  black_on_lime: "arcade/pop_stack brush/long_shadow retro/inline boogie/hard_shadow varsity/sticker house/long_shadow luxe/box house/box toon/extrude",
  black_on_orange: "puff/pop_stack",
  black_on_pink: "brush/sticker",
  black_on_white: "puff/double_outline sport/hard_shadow house/pop_stack",
  black_on_yellow: "house/long_shadow varsity/glass cutout/pop_stack warp/sticker house/hard_shadow tech/block3d squad/gradient",
  black_pink: "varsity/glow puff/glow",
  black_red: "riot/extrude house/cutout",
  black_violet: "block/glass",
  black_white_orange: "block/inline grotesk/extrude house/hard_shadow",
  blue_green: "speed/pop_stack",
  blush_magenta: "speed/double_outline speed/extrude",
  bone_purple: "boogie/extrude puff/double_outline",
  cream_red: "boogie/gradient boogie/extrude house/inline",
  green_gold: "press/highlighter retro/double_outline warp/outline_shadow marker/inline block/extrude speed/long_shadow stadium/hard_shadow block/block3d street/inline",
  hot_pink_black_cobalt: "cutout/glass",
  lavender_violet: "street/sticker grotesk/double_outline cutout/pop_stack arcade/double_outline house/long_shadow varsity/sticker house/block3d",
  lemon_blue: "grotesk/outline_shadow house/sticker",
  lime_on_magenta: "marker/block3d house/block3d toon/hard_shadow",
  midnight_cyan: "grotesk/glow pop/block3d house/inline house/outline_shadow marker/long_shadow street/double_outline brush/double_outline",
  mint_green: "puff/gradient house/extrude house/block3d house/inline brush/extrude stadium/sticker tall/extrude stadium/glass protest/hard_shadow marker/pop_stack luxe/hard_shadow",
  navy_gold: "tall/inline house/glass grotesk/double_outline grotesk/extrude pop/foil warp/hard_shadow",
  navy_orange: "tech/outline_shadow house/outline_shadow cutout/outline_shadow street/glow warp/gradient",
  navy_white_red: "puff/outline_shadow warp/block3d",
  neon_lime_black_purple: "house/inline arcade/double_outline",
  plum_lime: "stadium/double_outline stencil/double_outline",
  purple_gold: "note/sticker",
  red_on_white: "house/extrude warp/double_outline boogie/hard_shadow warp/gradient house/hard_shadow house/pop_stack",
  red_white_blue: "street/inline puff/block3d sport/long_shadow house/foil street/pop_stack",
  red_yellow: "grotesk/double_outline warp/extrude retro/sticker boogie/long_shadow press/double_outline house/box",
  sand_teal: "house/foil retro/stamped marker/block3d squad/hard_shadow note/inline",
  silver_blue: "press/sticker riot/sticker pixel/outline_shadow house/double_outline varsity/inline",
  sky_cobalt: "house/sticker house/glass boogie/pop_stack luxe/extrude sport/hard_shadow toon/glass riot/block3d house/sticker house/box",
  teal_orange: "arcade/outline_shadow warp/inline",
  teal_pink: "tall/pop_stack",
  white_on_black: "street/double_outline",
  white_on_blue: "retro/extrude grotesk/box arcade/block3d puff/gradient retro/extrude house/double_outline tech/extrude",
  white_on_green: "house/block3d",
  white_on_navy: "speed/inline house/highlighter riot/hard_shadow house/pop_stack house/sticker speed/block3d",
  white_on_pink: "sport/outline_shadow house/gradient",
  white_on_purple: "warp/double_outline",
  white_on_red: "luxe/outline_shadow retro/outline_shadow sport/cutout cutout/double_outline cutout/hard_shadow house/double_outline",
  white_on_teal: "house/extrude marker/outline_shadow stadium/gradient house/block3d squad/cutout note/double_outline pixel/pop_stack tall/glow sport/long_shadow squad/sticker boogie/sticker house/extrude cutout/double_outline tech/inline house/pop_stack tall/extrude",
  white_on_violet: "riot/double_outline",
  white_pink: "boogie/extrude protest/extrude",
  yellow_black_magenta: "tall/hard_shadow grotesk/pop_stack speed/extrude house/foil squad/sticker",
  yellow_on_black: "barrio/pop_stack varsity/double_outline tech/extrude",
  yellow_on_red: "puff/outline_shadow house/double_outline boogie/gradient toon/stamped brush/block3d block/box grotesk/double_outline house/extrude sport/highlighter stencil/highlighter tech/outline_shadow speed/inline house/hard_shadow grotesk/gradient riot/inline cutout/sticker",
  yellow_on_violet: "varsity/sticker arcade/gradient protest/gradient house/inline house/extrude speed/outline_shadow varsity/hard_shadow block/hard_shadow brush/pop_stack toon/foil",
};
const avoid = new Set([
  "black_on_lilac/luxe/hard_shadow",
  "hot_pink_black_cobalt/stencil/block3d",
  "red_on_white/toon/hard_shadow",
  "orange_black_cobalt/luxe/box",
  "yellow_black_magenta/barrio/pop_stack",
  "orange_black_cobalt/stencil/hard_shadow",
  "white_on_violet/marker/long_shadow",
  "white_pink/tall/inline",
  "white_on_red/barrio/extrude",
  "neon_lime_black_purple/house/hard_shadow",
  "lavender_violet/marker/gradient",
  "yellow_on_red/speed/foil",
  "yellow_on_violet/warp/outline_shadow",
  "yellow_on_black/warp/double_outline",
  "black_gold/sport/outline_shadow",
  "red_yellow/luxe/block3d",
  "yellow_on_red/arcade/extrude",
  "sky_cobalt/protest/double_outline",
  "white_pink/luxe/gradient",
  "silver_blue/sport/extrude",
  "cyan_black_magenta/barrio/sticker",
  "red_on_white/brush/cutout",
  "white_on_teal/pop/hard_shadow",
  "cyan_black_magenta/house/extrude",
  "silver_blue/pop/extrude",
  "white_on_pink/grotesk/glass",
  "cream_red/warp/outline_shadow",
  "black_on_pink/house/inline",
  "white_pink/luxe/box",
  "cream_red/note/box",
  "mint_black_violet/barrio/double_outline",
  "yellow_on_violet/arcade/double_outline",
  "cyan_black_magenta/block/glass",
  "orange_black_cobalt/squad/double_outline",
  "lime_on_magenta/brush/glass",
  "hot_pink_black_cobalt/barrio/long_shadow",
  "yellow_black_magenta/block/box",
  "sand_teal/marker/pop_stack",
  "yellow_on_violet/press/long_shadow",
  "white_on_violet/block/outline_shadow",
  "white_pink/marker/double_outline",
  "teal_pink/cutout/block3d",
  "sand_teal/barrio/extrude",
  "yellow_on_violet/retro/double_outline",
  "yellow_on_violet/tech/gradient",
  "cream_red/press/long_shadow",
  "hot_pink_black_cobalt/luxe/block3d",
  "cyan_black_magenta/varsity/box",
  "neon_lime_black_purple/tech/block3d",
  "neon_lime_black_purple/marker/cutout",
  "cyan_black_magenta/pixel/outline_shadow",
  "black_on_yellow/barrio/stamped",
  "white_on_purple/tech/double_outline",
  "cream_red/warp/hard_shadow",
  "lavender_violet/toon/cutout",
  "lavender_violet/grotesk/box",
  "blush_magenta/cutout/block3d",
  "cream_red/protest/extrude",
  "sand_teal/pixel/gradient",
  "black_on_orange/grotesk/extrude",
  "blush_magenta/house/cutout",
  "orange_black_cobalt/street/sticker",
  "blush_magenta/squad/block3d",
  "yellow_black_magenta/marker/double_outline",
  "blush_magenta/luxe/gradient",
  "purple_gold/brush/long_shadow",
  "red_on_white/marker/block3d",
  "orange_black_cobalt/house/inline",
  "lemon_blue/pixel/pop_stack",
  "mint_black_violet/house/stamped",
  "black_on_pink/stadium/double_outline",
  "lime_on_magenta/squad/block3d",
  "bone_purple/marker/box",
  "orange_black_cobalt/warp/foil",
]);

// The original random generator uses 0..999,999,999. Use a separate seed
// interval so old recipes, pins, shared links and manual edits replay as before.
const start = 1_000_000_000, span = 100_000_000;
export const suggestionSeed = () => start + Math.floor(Math.random() * span);
const combos = Object.entries(approved).flatMap(([palette, pairs]) =>
  pairs.split(" ").map(pair => {
    const [face, effect] = pair.split("/");
    return { palette, face, effect };
  }));
const themes = {
  games: ["arcade","retro","speed","pixel"],
  tech: ["tech","arcade","grotesk","house"],
  audio: ["sport","retro","speed","boogie"],
  metal: ["house","grotesk","stadium"],
  cards: ["varsity","puff","retro","boogie"],
  cars: ["speed","stadium","sport","house"],
  other: ["house","grotesk","boogie"]
};
function theme(subject) {
  if (/^(console|gamingpc|pchandheld|headset)$/.test(subject)) return "games";
  if (/^(speaker|headphones|earbuds)$/.test(subject)) return "audio";
  if (/^(gold|silver|coins)$/.test(subject)) return "metal";
  if (/^(sports|pokemon)$/.test(subject)) return "cards";
  if (/^(car|classic|jdm|trucks|toyota|honda|bmw|mercedes|vans|semis)$/.test(subject)) return "cars";
  return subject === "strips" ? "other" : "tech";
}

// Suggest a combination inside the line's allowed colours. The renderer still
// checks the effect against the ground and gives hand choices precedence.
export function suggestLook(seed, subject, pairs, colours, random) {
  if (seed < start || seed >= start + span) return null;
  const draw = list => list[Math.floor(random() * list.length)];
  const lane = seed % 20, family = theme(subject);
  const dark = pairs.filter(k => colours[k].look === "dark");
  const night = dark.length && random() < .45 ? dark : pairs;
  const pool = combos.filter(c => night.includes(c.palette));
  const base = draw(pool.length ? pool : combos.filter(c => pairs.includes(c.palette)));
  if (lane < 8 && base) return { ...base, mode: "approved" };
  const palette = base?.palette || draw(night);
  const face = draw(["house","boogie","retro","puff","speed","riot","tall","varsity"]);
  if (lane < 13) return { mode: "variation", palette, face, effect: draw(["sticker","inline","extrude","outline_shadow"]) };
  if (lane < 17) {
    const tech = family === "games" || family === "tech";
    const options = family === "metal" ? pairs.filter(k => /gold|silver|navy/.test(k)) : tech ? dark : [];
    const colour = options.length ? draw(options) : palette;
    const fx = tech && colours[colour].look === "dark" ? ["glow","inline","sticker"] :
      family === "metal" ? ["foil","inline"] : ["sticker","hard_shadow","extrude"];
    return { mode: "theme", palette: colour, face: draw(themes[family]), effect: draw(fx) };
  }
  if (lane < 19) return { mode: "experiment", face: draw(["warp","cutout","press","toon","protest","brush","stencil","arcade"]), effect: draw(["sticker","foil","pop_stack","extrude"]) };
  return { mode: "open" };
}
export function suggestedEffect(idea, palette, face, original, effects, dark, busy) {
  const allowed = e => (!e.where || (e.where === "dark" ? dark : e.where === "light" ? !dark : !busy))
    && !avoid.has([palette, face, e.key].join("/"));
  return [idea.effect, original, "sticker", "inline", "hard_shadow"].map(k => effects.find(e => e.key === k)).find(e => e && allowed(e))
    || effects.find(allowed);
}
