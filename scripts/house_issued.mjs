// Run only after the shop has used the selected ads. This command neither
// publishes media nor changes a rating, approval or posting schedule.
import { withProducts } from "./house_cast.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { historyFile, issued, validateHistory, houseRecipe, galleryCampaign } from "./everyday_campaign.mjs";
import { privateDir, houseSet } from "./house_stage.mjs";
import { checkRecipe } from "./shop_recipe.mjs";

const [action, ...ids] = process.argv.slice(2);
if (action !== "--record" || !ids.length) throw Error("Usage: node scripts/house_issued.mjs --record e01b [more IDs]");
const gallery = galleryCampaign();
const additions = ids.map((id) => {
  const draft = houseRecipe(id);
  assert(!gallery.some((r) => r.id === id) && !issued.some((r) => r.id === id), id + " unavailable");
  const base = privateDir + "/" + id;
  const item = JSON.parse(fs.readFileSync(base + ".json"));
  const proof = JSON.parse(fs.readFileSync(base + ".plan.json"));
  const recipe = withProducts(draft,proof.products);
  checkRecipe(item, recipe);
  const audit = fs.readFileSync(privateDir + "/audit.csv", "utf8");
  for (const [key, ext] of [["image", ".poster.jpg"], ["video", ".mp4"]]) {
    const media = item[key];
    assert.equal(createHash("sha256").update(fs.readFileSync(base + ext)).digest("hex"), media.digest);
    assert.equal(media.filename, item.pair_id + (key === "image" ? ".jpg" : ".mp4"));
    assert(audit.includes('"' + media.filename + '"'), "Audit the shop set before recording " + id);
  }
  assert.equal(item.pair_id, "webuy-" + item.image.digest.slice(0, 12) + "-" + item.video.digest.slice(0, 12));
  return { id, products: item.products, pair: item.pair_id, geometry: houseSet(id).geometry, plateDigest: item.plateDigest };
});
const updated = validateHistory([...issued, ...additions]);
const temp = new URL("house-history.json.tmp", historyFile);
fs.writeFileSync(temp, JSON.stringify(updated, null, 2) + "\n", { flag: "wx" });
try {
  assert.deepEqual(JSON.parse(fs.readFileSync(historyFile)), issued, "History changed. Retry the command.");
  fs.renameSync(temp, historyFile);
} finally {
  fs.rmSync(temp, { force: true });
}
console.log("Recorded issued editions in spec/house-history.json:", ids.join(", "));
