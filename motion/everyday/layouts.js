// FullAd stage units. Each score is read top to bottom. The product can
// own a full band, share a panel with the conditions (W), or sit beside
// the entire offer (S). Reversing the panel never mirrors a photograph.
export function layoutFor(score, name, narrow) {
  const [rows, side, ...flags] = score.split(".");
  const foil = flags.includes("foil");
  const column = /[SW]/.test(rows),
    left = side === "L";
  const height = { B: 98, H: 104, L: foil ? 92 : 46, C: 68, A: 114 };
  const subject = rows.match(/[PSW]/)[0];
  const gap = column ? 32 : 25;
  const size = 926 - (rows.length - 1) * gap - [...rows].reduce((n, key) => n + (height[key] || 0), 0);
  const slots = {};
  let y = 37;
  for (const r of rows) {
    const h = height[r] || size;
    slots[r] = y + h / 2;
    y += h + gap;
  }
  const cy = slots[subject],
    split = subject === "S";
  const center = column ? (left ? 294 : 706) : 500;
  const zoom = Math.min(size / 480, column ? (narrow ? 0.756 : 0.99) : 1);
  const edge = left ? 718 : 282;
  const above = flags.includes("above");
  const radius = flags.includes("arch") ? 213 : flags.includes("cut") ? 5 : 46;
  return {
    name,
    column,
    split,
    foil,
    reverse: flags.includes("flip"),
    camera: [center, cy - 282 * zoom, zoom],
    ...(column
      ? { window: [center - 208, cy - Math.min(250, size / 2 + 8), 416, Math.min(500, size + 16), radius] }
      : {}),
    brandY: slots.B - 86,
    title: split ? [edge, cy + (above ? 123 : -122), 378, 202] : [500, slots.H, 820, 104],
    line: [500, slots.L, foil ? 780 : 820, 46],
    perks: column ? [edge, cy + (split ? (above ? -113 : 113) : 0), 362, 208] : [500, slots.C, 820, 68],
    action: slots.A,
  };
}
