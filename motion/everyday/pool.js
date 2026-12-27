import { everyday, families } from "./catalog.js";
import { devices } from "./portable.js";
import { shortlist, remember } from "./director.js";

export const pool = everyday.flatMap((s) => {
  const portable = devices[s.cast[0]];
  // For a fixed Cinema model the four offer treatments keep that model.
  // For handsets the ordered casting list is part of the art direction.
  const choices = portable ? ["WE BUY", "CASH FOR", "SELL YOUR", "WE BUY"] : s.cast;
  return choices.map((hand, j) => {
    const title = portable ? hand : s.family === 15 || s.family === 6 ? "CASH FOR" : "WE BUY";
    const noun = portable ? (portable[0] === "mac" ? "MACBOOKS" : "iPADS") : "iPHONES";
    const product = portable ? s.cast[0] : hand;
    const id = s.id + "abcd"[j];
    const line =
      portable && j === 3
        ? "TEXT FOR A QUOTE"
        : s.family === 13
          ? "READY TO UPGRADE?"
          : ["GET A QUOTE", "TEXT YOUR MODEL", "LOCAL BUYER", "UPGRADING?", "SELL ONE OR MORE"][
              (s.family + s.take) % 5
            ];
    const headline = s.house
      ? title + " " + noun
      : portable
        ? ["Upgrading?", "Get a quote", "Selling yours?", "Local buyer"][j]
        : s.take === 0
          ? "Upgrading?"
          : "Get a quote";
    const recipe = {
      id,
      key: s.key,
      layout: s.layout,
      season: "off",
      festive: "",
      track: s.track,
      ...(s.musicStart ? { musicStart: s.musicStart } : {}),
      house: s.house,
      hand: product,
      effectsLevel: 0.84,
      headline,
      line: s.house ? line : "WE BUY " + noun,
      points: ["New, Used, Sealed", "New, Used, Damaged", "Sealed, Open Box, Used"][s.take],
      ...(portable ? { subject: portable[0], file: portable[1] + "--" + portable[3] } : {}),
      ...(s.backgrounds.length ? { stage_background: "clip_" + s.backgrounds[0] } : {}),
    };
    return {
      id,
      design: s.id,
      direction: s.direction,
      layout: s.sheet.split(".")[0],
      motion: s.kind,
      music: s.track,
      effects: s.sounds.join(" "),
      background: s.backgrounds[0] || s.direction,
      palette: s.palette,
      product,
      fit: 98 - 4 * j,
      recipe,
    };
  });
});

export function plan(board, eligible = () => true) {
  const history = { ...board, recent: board.recent.slice() };
  return families.flatMap((direction) => {
    const { winners } = shortlist(pool, history, { eligible: (x) => x.direction === direction && eligible(x) });
    const items = winners.map((x) => x.item).sort((a, b) => a.design.localeCompare(b.design));
    for (const item of items) remember(history, item);
    return items;
  });
}
