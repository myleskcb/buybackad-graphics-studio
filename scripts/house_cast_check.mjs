import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { everyday } from "../motion/everyday/catalog.js";
import { HOUSE_COLOURS } from "../motion/house-colours.js";
import { gradientEnds } from "../motion/decor.js";
import { contrastOf, lum } from "../motion/engine.js";
import { blank } from "../motion/everyday/director.js";
import { orbitOutline } from "../motion/cinema/displays.js";
import { demand, productId } from "../motion/model-demand.js";
import { drawPhones, phonesUnpicked, renderedProducts } from "../motion/fullad.js";
import { galleryCampaign, housePlan, houseRecipe } from "./everyday_campaign.mjs";
import { checkPictures, checkProducts, phoneIds } from "./shop_recipe.mjs";
import { castCampaign, inventory, withProducts } from "./house_cast.mjs";

const read = (path) => JSON.parse(readFileSync(path));
const index = read("motion/phones/index.json").phones;
const byId = new Map(inventory.map((p) => [p.id, p]));
const products = (r) => (r.file ? [r.file] : phoneIds(r.hand, r.key).map(productId));
// Compare against serialized renderer identities, including the unprefixed e series.
for (const p of inventory.filter((p) => p.series)) {
  assert.deepEqual(renderedProducts({ phones: [{ meta: { id: p.hand } }] }), [p.id]);
}
assert.equal(productId("17e-soft-pink"), "17e-soft-pink");
assert.equal(productId("iphone-17-white"), "iphone-17-white");
assert.equal(productId("18-pro-max-glacier"), "iphone-18-pro-max-glacier");
for (const f of everyday.filter((s) => s.house)) {
  const { accent, ground } = HOUSE_COLOURS.find((p) => p.key === f.palette).colors;
  const words = contrastOf(accent, "#111111") >= contrastOf(accent, "#ffffff") ? "#111111" : "#ffffff";
  const digits = contrastOf(ground, accent) >= 3.5 ? ground : lum(accent) > 0.5 ? "#111111" : "#ffffff";
  assert.deepEqual(gradientEnds(accent, words), gradientEnds(accent, digits), f.id + " plate mismatch");
}
const q = housePlan(blank(), []);
const shots = q.filter((r) => !r.file).map((r) => products(r).map((k) => byId.get(k)));
const all = shots.flat();
const counts = (rows) =>
  Object.fromEntries(Object.entries(Object.groupBy(rows, (r) => r.series)).map(([k, v]) => [k, v.length]));
const recent = (rows) => rows.filter((r) => r.series >= 17).length / rows.length;
const same = (a, b) => a.length === b.length && a.every((v) => b.includes(v));
assert(recent(all) > 0.65 && recent(all) < 0.82);
assert(new Set(all).size >= 25);
assert(all.filter((p) => p.series === 16 && ["desert", "white"].includes(p.hue)).length <= 5);
assert(!all.some((p) => p.hand.includes("-as-")));
assert.equal(q.filter((r) => r.subject === "ipad" && r.hand !== "mini").length, 3);
assert(demand("iPhone 18 Pro Max", 18) > demand("iPhone 16 Pro Max", 18));
assert(demand("iPhone 17 Pro Max", 18) > demand("iPhone 17e", 18));
assert(!phonesUnpicked(["16-pro-max-white"]));
const gallery = galleryCampaign();
assert.equal(gallery.length, 48);
for (const r of q) {
  const draft = houseRecipe(r.id);
  const batch = products(r);
  assert.deepEqual(withProducts(draft, batch), r);
  assert.equal(batch.length, r.file ? 1 : draft.hand.length);
  checkPictures(r);
  checkProducts({ products: batch }, r);
  assert.throws(() => checkProducts({ products: ["bogus"] }, r));
  assert.throws(() => withProducts(draft, ["bad"]));
  assert.throws(() => withProducts(gallery[0], batch));
  if (!r.file) for (const id of r.hand) assert(existsSync("motion/turn3d/" + id + "/119.webp"));
}
for (const [i, row] of shots.entries()) {
  assert.equal(row.length, new Set(row.map((p) => p.hue)).size);
  const prior = shots.slice(Math.max(0, i - 2), i).flat();
  assert(!row.some((x) => prior.includes(x)));
  if (row.length > 1) assert(!shots.slice(0, i).some((prev) => same(prev, row)));
}
// A just-used finish is not the first product of a second job. Demand
// credit and finish fairness persist across the issue boundary.
const drafts = q.map((x) => houseRecipe(x.id));
const history = q.map((r) => ({ products: products(r) }));
const next = castCampaign(drafts, history);
assert.notDeepEqual(q, next);
assert(!products(next[0]).some((k) => history.at(-1).products.includes(k)));
assert.deepEqual(castCampaign(drafts, history), next);
const grade = (g) => Array.from({ length: 5 }, () => ({ products: products(q[0]), grade: g }));
const modelCount = (g) =>
  castCampaign(drafts, [], grade(g))
    .flatMap(products)
    .filter((id) => byId.get(id)?.model === all[0].model).length;
assert(modelCount("good") > modelCount("bad"));
const drawn = Array.from({ length: 10000 }, (_, i) => drawPhones(i, "1:1", index, 1)[0]);
const modern = drawn.filter((id) => /^iPhone 1[78]/.test(index.find((p) => p.id === id).model)).length;
assert(modern > 6500 && modern < 8200);
for (const id of [
  "book-pro-16-silver",
  "book-air-15-sky-blue",
  "tab-mini-purple",
  "tab-pro-13-silver",
  "tab-air-13-blue",
  "tab-a16-pink",
]) {
  for (let i = 0; i < 120; i++) {
    const polygons = orbitOutline(id, i);
    assert.equal(polygons.length, id.startsWith("book") ? 2 : 1);
    for (const poly of polygons) {
      assert(poly.length >= 4);
      for (const [x, y] of poly)
        assert(Math.min(x, y) >= -0.001 && Math.max(x, y) <= 1.001, id + " turn " + i);
    }
  }
}
console.log(
  "House",
  counts(all),
  all.length,
  "placements,",
  new Set(all).size,
  "distinct model / finish combinations",
);
console.log(
  "Maker",
  modern,
  "of 10,000 automatic single-phone seeds are 17 or 18. Replay, exclusions, history, silhouettes and grade response passed.",
);
