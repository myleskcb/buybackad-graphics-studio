// Coordinates in FullAd's 1000-unit square. Type and perks boxes are [centre x,
// centre y, max width, max height]. The camera is [centre x, top, scale].
// Keep the original camera for saved looks that predate layout selection.
export const STAGE_LAYOUTS = {
  classic: {
    name: "Classic podium",
    camera: [500, 0, 1],
    title: [500, 593, 905, 105],
    line: [500, 688, 888, 43],
    perks: [500, 762, 920, 80],
    action: 897,
  },
  marquee: {
    name: "Theatre marquee",
    camera: [500, 324, 0.81],
    title: [500, 212, 820, 101],
    line: [500, 305, 816, 40],
    perks: [500, 793, 820, 62],
    action: 901,
  },
  medallion: {
    name: "Collector’s medallion",
    camera: [716, 166, 0.78],
    title: [274, 266, 368, 207],
    line: [500, 715, 796, 48],
    perks: [273, 512, 366, 210],
    action: 870,
    split: true,
    column: true,
    reverse: true,
    foil: true,
  },
  ticket: {
    name: "Box office",
    camera: [342, 324, 0.87],
    title: [500, 201, 820, 108],
    line: [500, 293, 820, 42],
    perks: [758, 562, 304, 252],
    action: 882,
    column: true,
    reverse: true,
  },
  ribbon: {
    name: "Gift wrap",
    camera: [500, 0, 0.96],
    title: [500, 557, 820, 101],
    line: [500, 684, 805, 44],
    perks: [238, 865, 296, 195],
    action: 901,
    column: true,
    stacked: true,
    foil: true,
  },
  spread: {
    name: "Magazine spread",
    camera: [258, 148, 0.87],
    title: [709, 262, 402, 202],
    line: [500, 82, 820, 49],
    perks: [711, 508, 390, 200],
    action: 757,
    split: true,
    column: true,
    footer: true,
  },
  crest: {
    name: "Winter crest",
    camera: [500, 156, 0.91],
    title: [500, 95, 820, 105],
    line: [500, 682, 820, 45],
    perks: [500, 766, 820, 64],
    action: 896,
    brandY: 170,
    paper: true,
  },
  premiere: {
    name: "Premiere",
    camera: [500, 230, 0.81],
    title: [500, 99, 820, 111],
    line: [500, 203, 820, 43],
    perks: [500, 691, 820, 64],
    action: 800,
    reverse: true,
    footer: true,
  },
};

// Compare placements in the rendered result, independent of the recipe's name,
// output resolution, wording and colours. Small shifts from font metrics, a
// product turning, or a longer CTA don't count as a fresh composition.
export function composition(rects, width) {
  return ["headline", "product", "selling points", "line", "number", "call to action", "claim", "footer"].map((key) => {
    const r = rects[key];
    return r && [(r[0] + r[2]) / (2 * width), (r[1] + r[3]) / (2 * width)];
  });
}
export function distinct(a, b) {
  return a.filter((p, i) => p && b[i] && Math.hypot(p[0] - b[i][0], p[1] - b[i][1]) >= 0.09).length >= 2;
}

// Try the least used layouts first. Resolve ties predictably. Runs in both
// the maker and campaign builder, with the caller's own history.
export function layoutChoices(seed, history) {
  const ids = Object.keys(STAGE_LAYOUTS);
  const cost = (id) =>
    history.filter((h) => h.id === id).length + (history.slice(-3).some((h) => h.id === id) ? history.length + 1 : 0);
  const start = Math.abs(seed | 0) % ids.length;
  return ids
    .slice(start)
    .concat(ids.slice(0, start))
    .sort((a, b) => cost(a) - cost(b));
}
