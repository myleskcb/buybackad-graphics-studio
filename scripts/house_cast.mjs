// Shop-owned drafts only. Published gallery IDs, customer picks, and an
// already-issued pair can never acquire a different product from this pass.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { generation, newest, demand, productId } from "../motion/model-demand.js";
import { devices } from "../motion/everyday/portable.js";
import { orbit, byId } from "../motion/cinema/models.js";

const read = (path) => JSON.parse(readFileSync(path));
const turns = read("motion/turn3d.json").phones;
const photos = read("motion/phones/index.json").phones;
const tablets = Object.fromEntries(read("spec/product-demand.json").lines.ipad.models);
const ready = photos.filter(
  (p) =>
    p.ok &&
    turns[p.id]?.n === 120 &&
    !p.id.includes("-as-") &&
    generation(p.model) >= 14 &&
    existsSync("motion/phones/" + p.id + ".webp"),
);
const latest = newest(ready.map((p) => p.model));
const phones = ready.map(({ id, model, finish }) => ({
  id: productId(id),
  hand: id,
  model,
  series: generation(model),
  hue: finish
    .toLowerCase()
    .replace(/ titanium$/, "")
    .replace(/^(deep|space) /, ""),
  demand: demand(model, latest),
}));
const pads = Object.entries(devices).flatMap(([hand, [group, file, key]]) => {
  if (group !== "ipad") return [];
  return Object.entries(byId)
    .filter(([, v]) => v.model === key)
    .flatMap(([modelId, { color }]) => {
      const id = file + "--" + color;
      if (!existsSync("assets/cutouts/" + id + ".webp") || !existsSync("motion/cinema/" + orbit(modelId)))
        return [];
      // Only the A17 mini in this orbit library has a rear wordmark.
      return [
        {
          id,
          hand,
          model: file,
          hue: color,
          demand: tablets[file.slice(3)] * (key === "tab-mini" ? 0.25 : 1),
        },
      ];
    });
});
export const inventory = [...phones, ...pads];
const byProduct = new Map(inventory.map((p) => [p.id, p]));
assert.equal(byProduct.size, inventory.length, "Ambiguous model alias");
const count = (arr, test) => arr.reduce((n, row) => n + Number(test(row)), 0);

// Give a MODEL one share, regardless of how many finishes are available.
// The most under-served model earns the next slot. A pair consumes two slots.
// Catalog demand is an editorial prior, not a claim about shop transactions.
function draw(options, shots, current, votes) {
  const groups = new Map();
  for (const item of options) {
    if (!groups.has(item.model)) groups.set(item.model, []);
    groups.get(item.model).push(item);
  }
  const weights = new Map();
  for (const [model, [p]] of groups) {
    const preference = 1 + 0.25 * Math.tanh((votes.get(model) || 0) / 2);
    weights.set(model, p.demand * preference);
  }
  const total = [...weights.values()].reduce((a, b) => a + b, 0);
  const past = [...shots.flat(), ...current];
  const recent = [...shots.slice(-2).flat(), ...current];
  const ranked = [];
  for (const [model, items] of groups) {
    const due = ((past.length + 1) * weights.get(model)) / total - count(past, (x) => x.model === model);
    for (const item of items) {
      if (current.some((x) => x.hue === item.hue)) continue;
      const same = (x) => x.id === item.id;
      const hue = (x) => x.hue === item.hue;
      const pair =
        current.length && shots.some((row) => row.length === 2 && row.some(same) && row.includes(current[0]));
      const repeat = 8 * Number(pair) + 4 * count(recent, same) + 2 * count(recent, hue);
      const used = count(past, same) + 0.12 * count(past, hue);
      ranked.push({ item, score: due - repeat, used });
    }
  }
  ranked.sort(
    (a, b) =>
      b.score - a.score || a.used - b.used || (a.item.id < b.item.id ? -1 : Number(a.item.id !== b.item.id)),
  );
  if (!ranked.length) throw Error("No suitable Cinema models for the requested layout");
  return ranked[0].item;
}

export function castCampaign(recipes, history = [], feedback = []) {
  const past = { phone: [], ipad: [] },
    votes = new Map();
  const known = (products) => products.map((id) => byProduct.get(id)).filter(Boolean);
  for (const { products = [], grade } of feedback) {
    for (const { model } of known(products)) {
      votes.set(model, (votes.get(model) || 0) + (grade === "good" ? 1 : grade === "bad" ? -1 : 0));
    }
  }
  for (const { products = [] } of history) {
    const row = known(products);
    if (row.length) past[row[0].series ? "phone" : "ipad"].push(row);
  }
  return recipes.map((recipe) => {
    if (recipe.subject && recipe.subject !== "ipad") return recipe;
    const tablet = recipe.subject === "ipad";
    const shots = tablet ? past.ipad : past.phone;
    const row = [];
    const length = tablet ? 1 : recipe.hand.length;
    for (let i = 0; i < length; i++) row.push(draw(tablet ? pads : phones, shots, row, votes));
    shots.push(row);
    return withProducts(
      recipe,
      row.map((x) => x.id),
    );
  });
}

// Replay the exact approved proof even if demand or recent history has changed.
export function withProducts(recipe, products) {
  assert(recipe.houseSet && /^film-e\d\d$/.test(recipe.key));
  if (recipe.subject === "mac") {
    assert.deepEqual(products, [recipe.file]);
    return recipe;
  }
  const tablet = recipe.subject === "ipad";
  assert.equal(products.length, tablet ? 1 : recipe.hand.length);
  assert.equal(new Set(products).size, products.length);
  const cast = products.map((id) => byProduct.get(id));
  assert(
    cast.every((p) => p && !!p.series === !tablet),
    "Unknown or mismatched Cinema model",
  );
  return tablet
    ? { ...recipe, hand: cast[0].hand, file: cast[0].id }
    : { ...recipe, hand: cast.map((p) => p.hand) };
}

export function verifiedHand(hand, key) {
  assert(
    /^film-e\d\d$/.test(key) && hand.length >= 1 && hand.length <= 2 && new Set(hand).size === hand.length,
  );
  assert(hand.every((id) => byProduct.get(productId(id))?.hand === id && turns[id]));
  return [...hand];
}
