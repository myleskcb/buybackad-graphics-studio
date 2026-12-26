// Build an offline review. Copy only final pairs, with the exact same base
// name for both downloads. No web server, customer API or posting action.
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { families, everyday } from "../motion/everyday/catalog.js";
import { pool } from "../motion/everyday/pool.js";
import { TRACKS } from "../motion/tracks.js";
import { everydayCampaign } from "./everyday_campaign.mjs";
import { checkRecipe } from "./shop_recipe.mjs";
const queue = everydayCampaign();
const src = ".render/everyday/",
  out = ".render/everyday-48/";
const load = (f) => fs.readFileSync(f, "utf8");
const ideas = [
  "Gold edges and measured turns under soft studio light.",
  "Watch the camera rail catch the light as the finish turns.",
  "A low sun moves across the water behind the offer.",
  "Two devices trade depth and tilt in counterpoint.",
  "A magazine cover built around the buying headline.",
  "Frosted panels move behind the product at different speeds.",
  "Watch and earbuds lock into place around the phone.",
  "Hailuo city footage with a sound cue for the change in light.",
  "Brass lines and green paint take their cues from motorsport.",
  "Light follows the product around a turntable.",
  "Layers of cut paper shift on the musical accents.",
  "Hard turns and bold type hit the drums.",
  "The studio warms up as the sun drops over the horizon.",
  "Two generations trade places in the spotlight.",
  "A scanning light measures the product as it turns.",
  "The buying offer and real phone number lead the composition.",
];
const data = families.map((name, i) => [name, ideas[i]]);
const report = load(src + "audit.csv");
fs.mkdirSync(out + "media", { recursive: true });
const items = queue.map((r) => {
  const item = pool.find((x) => x.id === r.id);
  const { recipe, ...traits } = item;
  const film = everyday.find((f) => f.key === r.key);
  const record = TRACKS.find((t) => t.id === r.track);
  const meta = JSON.parse(load(src + r.id + ".json"));
  checkRecipe(meta, r);
  for (const [key, suffix] of [
    ["video", ".mp4"],
    ["image", ".poster.jpg"],
  ]) {
    const { digest, filename } = meta[key];
    assert(report.includes('"' + filename + '"'), "Missing audit for " + r.id);
    const file = src + r.id + suffix;
    assert.equal(createHash("sha256").update(fs.readFileSync(file)).digest("hex"), digest);
    fs.copyFileSync(file, out + "media/" + filename);
  }
  return {
    ...traits,
    name: film.name,
    take: "ABC"[film.take],
    subject: !r.file ? "iPhone" : r.subject === "mac" ? "MacBook" : "iPad",
    live: !!r.stage_background,
    title: record.title.split(" · ")[0],
    fullTitle: record.title,
    credit: meta.credit,
    file: meta.pair_id,
    yaw: film.path.map((p) => p[0]),
    sounds: film.sounds,
    cues: meta.cues.times,
    scene: meta.cues.scene,
  };
});
const json = (x) => JSON.stringify(x).replaceAll("<", "\\u003c");
const html = load("tools/everyday-review/index.html")
  .replace("/*DATA*/", () => "const items=" + json(items) + ", families=" + json(data) + ";")
  .replace("/*DIRECTOR*/", () => load("motion/everyday/director.js").replace(/^export /gm, ""))
  .replace("/*REVIEW*/", () => load("tools/everyday-review/review.js"));
fs.copyFileSync("assets/fonts/schibsted-grotesk-var.woff2", out + "studio.woff2");
fs.copyFileSync(src + "audit.csv", out + "audit.csv");
fs.writeFileSync(out + "index.html", html);
console.log(items.length + " review pairs in " + out);
