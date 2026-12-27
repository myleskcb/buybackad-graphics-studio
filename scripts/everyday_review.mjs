// Build an offline review. Copy only final pairs, with the exact same base
// name for both downloads. No web server, customer API or posting action.
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { families, everyday } from "../motion/everyday/catalog.js";
import { pool } from "../motion/everyday/pool.js";
import { soundPlan } from "./house_sound.mjs";
import { everydayCampaign } from "./everyday_campaign.mjs";
import { privateDir, candidate, houseSet } from "./house_stage.mjs";
import { checkRecipe } from "./shop_recipe.mjs";
const queue = everydayCampaign();
const src = privateDir + "/",
  out = privateDir + "/review/";
const load = (f) => fs.readFileSync(f, "utf8");
const data = families.map((name, i) => {
  const sets = queue.slice(i * 3, i * 3 + 3).map((r) => houseSet(r.id).shape);
  return [name, "Compare the " + sets[0] + ", " + sets[1] + " and " + sets[2] + " backgrounds."];
});
const report = load(src + "audit.csv");
fs.mkdirSync(out + "media", { recursive: true });
const items = queue.map((r) => {
  const item = pool.find((x) => x.id === r.id);
  const { recipe, ...traits } = item;
  const film = everyday.find((f) => f.key === r.key);
  const sound = soundPlan(r.id);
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
    release: candidate,
    background: r.houseSet,
    name: film.name,
    take: "ABC"[film.take],
    subject: !r.file ? "iPhone" : r.subject === "mac" ? "MacBook" : "iPad",
    live: !!r.stage_background,
    title: "Studio sound " + r.id,
    fullTitle: "Original sound design for iPhones LA",
    music: sound.track,
    effects: sound.cues.marks.map((m) => m.sound).join(" "),
    credit: meta.credit,
    file: meta.pair_id,
    yaw: film.path.map((p) => p[0]),
    sounds: sound.cues.marks.map((m) => m.sound),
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
