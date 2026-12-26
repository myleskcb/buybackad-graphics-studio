// FullAd recipes. Dated studio slots and existing shop schedules are separate:
// the latter never create a feed item or a second posting opportunity.
import { collection } from "./commercial_set.mjs";
import { trials, yearRecipes } from "./year_campaign.mjs";
import { yearFilm } from "../motion/year-studies.js";
const products = {
  studio: ["macdesk", "photo-mac-studio-angle", "MACS"],
  imac: ["macdesk", "qs-imac-24-m4--blue", "iMACS"],
  violet: ["macdesk", "qs-imac-24-m4--purple", "iMACS"],
  air: ["mac", "qs-macbook-air-15-m5--sky-blue", "MACBOOKS"],
  gold: ["mac", "qs-macbook-air-15-m5--starlight", "MACBOOKS"],
  notebook: ["mac", "qs-macbook-pro-16-m5--silver", "MACBOOKS"],
  pro: ["ipad", "qs-ipad-pro-13-m5--silver", "iPADS"],
  tablet: ["ipad", "qs-ipad-air-13-m4--blue", "iPADS"],
  mini: ["ipad", "qs-ipad-mini-7-a17-pro--purple", "iPADS"],
};
const days = [30, 30, 31, 31, 101, 101, 102, 102, 103, 103, 28, 29, 25, 26, 27, 28];
// The owner, 2026-12-21: every holiday ad carries (562) 999-4994, and the ones that went up
// saying "MESSAGE US" are remade and posted again. XM01 to XM04 were dated Dec 19 to 21, so their
// remade pairs move to Dec 22 and 23 (MOVED keeps the day each was first released on).
const dates = [22, 23, 22, 23, 22, 23, 24, 24];
export const MOVED = { xm01: "20261219", xm02: "20261219", xm03: "20261220", xm04: "20261221" };
const grade = ["Used, Broken, Sealed", "Cracked, Used, New", "New, Used, Damaged", "Sealed, Open Box, Used"];
export const originals = [
  // The four drafts already in review keep their models and condition lines.
  ["xm01", "parcel", "41", "kings_horns", "Holiday cash", "WE BUY iPHONES"],
  ["xm02", "pine", "63", "tree_soul"],
  ["xm03", "globe", "0", "tree_guitar", "New iPhone?", "SELL YOUR OLD ONE"],
  ["xm04", "mint", "1", "king_swing", "Sweet deal", "CASH FOR YOUR iPHONE"],
  ["xm05", "snow", "tablet", "king_walk"],
  ["xm06", "pine", "gold", "kings_horns", "Christmas cash", "WE BUY MACBOOKS"],
  ["xm07", "box", "40", "king_swing", "Unwrap cash", "WE BUY iPHONES"],
  ["xm08", "parcel", "imac", "kings_lift"],
  ["ny01", "clock", "23", "nye_sax", "Midnight in LA", "WE BUY iPHONES"],
  ["ny02", "orbit", "tablet", "nye_piano"],
  ["ny03", "toast", "5", "nye_piano", "Cheers to 2027", "WE BUY iPHONES"],
  ["ny04", "lights", "31", "nye_flute", "Hello 2027", "CASH FOR iPHONES"],
  ["ny05", "lights", "notebook", "nye_piano"],
  ["ny06", "deco", "4", "nye_finale", "Hello, 2027", "WE BUY iPHONES"],
  ["ny07", "lights", "violet", "nye_flute"],
  ["ny08", "clock", "04", "nye_sax"],
  ["ny09", "deco", "pro", "nye_finale"],
  ["ny10", "orbit", "62", "nye_sax"],
  ["ny11", "toast", "studio", "nye_finale"],
  ["ny12", "deco", "air", "nye_flute"],
  ["ny13", "pine", "43", "nye_sax", null, "HOLIDAY CASH • NEW YEAR"],
  ["ny14", "parcel", "mini", "nye_piano", null, "HELLO 2027"],
  ["ny15", "orbit", "3", "nye_piano", "New year", "CASH FOR iPHONES"],
  ["ny16", "frost", "25", "nye_finale", "Holiday cash", "WE BUY iPHONES"],
  // Existing approved shop schedules. One pair per offer and season.
  ["x161", "pine", "studio", "tree_soul", "WE BUY MACS", "MAC MINI & MAC STUDIO", true],
  ["x151", "mint", "46", "king_swing", "Sweet deal", "WE BUY iPHONES"],
  ["x156", "globe", "6", "kings_lift"],
  ["x166", "parcel", "notebook", "tree_soul", "Holiday cash", "WE BUY MACBOOKS"],
  ["x160", "snow", "imac", "king_walk"],
  ["x157", "pine", "78", "tree_guitar", "Christmas cash", "WE BUY iPHONES"],
  ["x155", "box", "24", "kings_horns"],
  ["x152", "mint", "9a", "king_swing"],
  ["x165", "snow", "1", "tree_guitar", "New iPhone?", "SELL YOUR OLD ONE"],
  ["x167", "pine", "pro", "kings_horns", "Holiday cash", "WE BUY iPADS"],
  ["x153", "parcel", "b1", "tree_soul"],
  ["x154", "globe", "7", "king_walk", "BROKEN iPHONE?", "HOLIDAY CASH", true],
  ["x159", "snow", "air", "kings_lift"],
  ["x163", "mint", "tablet", "king_swing", "Sweet deal", "CASH FOR YOUR iPAD"],
  ["y151", "clock", "36", "nye_sax"],
  ["y156", "toast", "6", "nye_piano", "Cheers to 2027", "WE BUY iPHONES"],
  ["y157", "orbit", "78", "nye_flute"],
  ["y160", "lights", "imac", "nye_flute"],
  ["y161", "deco", "studio", "nye_finale", "Hello 2027", "MAC MINI & MAC STUDIO"],
  ["y163", "lights", "pro", "nye_piano", "New year", "CASH FOR iPADS"],
  ["y165", "frost", "14", "nye_finale"],
  ["y153", "deco", "b1", "nye_sax"],
  ["y154", "orbit", "7", "nye_flute", "BROKEN iPHONE?", "NEW YEAR CASH", true],
].map(([id, key, hand, track, head, sub, block], i) => {
  const [subject, file, noun = "iPHONES"] = products[hand] || [];
  const year = track.startsWith("nye_"),
    house = block || !head,
    n = Number(id.slice(2)) - 1;
  const day = id.startsWith("ny") ? days[n] : id.startsWith("xm") ? dates[n] : null;
  const date = day ? String(day < 100 ? 20261200 + day : 20270000 + day) : null;
  const headline = head || "WE BUY " + noun;
  const line = sub || (year ? "HAPPY NEW YEAR" : "HAPPY HOLIDAYS");
  const points =
    i < 4
      ? grade[i]
      : id.endsWith("154")
        ? "Cracked, Used, Damaged"
        : id.endsWith("161")
          ? "Local, Fast, Cash"
          : i % 2
            ? "New, Used, Sealed"
            : "Sealed, Open Box, Used";
  return {
    id,
    key,
    subject,
    file,
    hand,
    track,
    headline,
    line,
    points,
    house,
    date,
    festive: year ? (date ? id : "ny0" + (1 + (i % 9))) : "",
    season: year ? "new_year" : "christmas",
  };
});

// Slots, LA dates and schedule assignments stay fixed. Use the same named
// directions as the review boards. Keep the standard spots on mixed days
// beside a New Year offer, and the countdown on New Year's Eve.
const treatments = {
  ny13: "yr01", // Dec 25
  ny15: "yr15",
  ny11: "06b", // Mac Studio
  ny16: "yr05",
  ny01: "yr02",
  ny02: "11c", // iPad Air
  ny03: "yr03",
  ny04: "yr11",
  ny05: "01b", // MacBook Pro
  ny06: "yr13",
  ny07: "05b", // iMac
  ny08: "yr06",
  ny10: "yr16",
  y151: "yr09",
  y156: "yr10",
  y160: "09c", // iMac
  y154: "yr08",
  y159: "11b", // MacBook Air
  y167: "05c", // iPad Pro
};
const sources = [...yearRecipes(), ...collection];
// These existing schedules now have a run after the changeover too.
// The y prefix controls the window, independently of an everyday design.
const carry = ["x159", "x167"].map((id) => ({
  ...originals.find((slot) => slot.id === id), id: "y" + id.slice(1),
}));
const motion = { ...trials, yr09: "clip_neon_street", yr08: "clip_phone_light" };
// Owner, 2026-12-26: "please make it real listenable music" (DESIGN-LAW 204). Every dated ad that had not gone up
// plays one whole song, alone, and no song twice on a day. So do the three repeating ads that are New Year scenes, each
// its scene's song. Only the sound changed: the picture stays on the beats of the recording it was cut to (cue_track; a
// New Year scene names its own, year-studies.js).
export const songs = {
  ny15: "werq", // Dec 27
  ny11: "galactic_rap", ny16: "aurea_carmina",
  ny12: "inspired",
  ny01: "voltaic", ny02: "enter_the_party",
  ny03: "raving_energy", ny04: "realizer",
  ny05: "inspired", ny06: "werq", // Jan 1
  ny07: "galactic_rap", ny08: "voltaic",
  ny09: "aurea_carmina", ny10: "raving_energy",
  y151: "galactic_rap", y154: "realizer", y156: "inspired", // the shop's own schedules
};
// A finished file that went out with its scene's old mix, and keeps it. To remake it, take it out of here.
const finished = ["ny13"];
function scored(recipe) {
  const { id, key, track } = recipe, scene = yearFilm(key);
  if (finished.includes(id)) return { ...recipe, track: scene.cue, effectsLevel: 0.59 };
  if (!songs[id]) return recipe;
  const song = "song_" + songs[id];
  return scene?.track === song ? recipe : { ...recipe, track: song, cue_track: scene?.cue || track, effectsLevel: 0 };
}
export const queue = [...originals, ...carry].map((slot) => {
  const { id, date } = slot;
  if (!treatments[id]) return scored(slot);
  const source = sources.find((r) => r.id === treatments[id]);
  // The premiere countdown has a different tempo from NY03. Recast it
  // with the same blue iMac and copy as the approved shop listing.
  const film = id === "y160"
    ? { ...source, subject: slot.subject, file: slot.file, headline: slot.headline }
    : source;
  if (!film || (date && film.file !== slot.file) || film.subject !== slot.subject) throw Error("Wrong product family for " + id);
  const recipe = { ...film, id, date };
  if (motion[film.id]) recipe.stage_background = motion[film.id];
  // A recurring listing already promises particular models and conditions.
  if (!date) {
    recipe.hand = slot.hand;
    recipe.file = slot.file;
    if (id === "y151") recipe.line = slot.line;
    recipe.points = slot.points;
    if (id === "y154") Object.assign(recipe, { headline: slot.headline, line: slot.line });
  }
  return scored(recipe);
});
