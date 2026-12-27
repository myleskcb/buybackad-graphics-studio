import assert from "node:assert/strict";
import { blank } from "../motion/everyday/director.js";
import { pairs } from "../motion/everyday/pairs.js";
import { pool } from "../motion/everyday/pool.js";
import { dressShopAd, houseSet, candidate, stable, privateDir, publicDir } from "./house_stage.mjs";
import { everydayJob, housePlan, galleryCampaign, validateHistory, houseRecipe } from "./everyday_campaign.mjs";

const gallery = galleryCampaign(), board = blank(), queue = housePlan(board, []);
assert.equal(parseInt(candidate.split(".")[1]), Number(stable.split(".")[1]) + 1);
assert.deepEqual(gallery.map((item) => item.id).sort(), Object.keys(pairs).sort());
assert(gallery.every((item) => item.release === stable && !item.houseSet));
assert.deepEqual(housePlan(board, []), queue);
assert.deepEqual(board, blank());
assert.equal(queue.length, 48);
assert.equal(new Set(pool.map(({ id }) => houseSet(id).key)).size, pool.length);
assert.equal(new Set(queue.map((r) => r.houseSet)).size, queue.length);
assert.equal(new Set(queue.map((r) => r.key)).size, queue.length);
assert(queue.every((item) => !(item.id in pairs) && item.release === candidate && !item.stage_background));
assert.notEqual(privateDir, publicDir);
assert.equal(everydayJob(["--everyday", "--gallery"]).root, publicDir);
assert.throws(() => everydayJob(["--gallery"]), /requires/);
const first = queue[0];
assert.equal(new Set(pool.map(({ id }) => houseSet(id).geometry)).size, pool.length);
const records = queue.slice(0, 2).map(({ id }, i) => ({
  id, geometry: houseSet(id).geometry, plateDigest: String(i).repeat(64),
  pair: "webuy-" + String(i).repeat(12) + "-" + String(i).repeat(12),
}));
assert.deepEqual(validateHistory(records), records);
assert(!housePlan(board, records).some((r) => r.id === first.id));
assert(!housePlan(board, [{ ...records[1], geometry: records[0].geometry }]).some((r) => r.id === first.id));
for (const key of ["id", "geometry", "pair", "plateDigest"])
  assert.throws(() => validateHistory([records[0], { ...records[1], [key]: records[0][key] }]), /Repeated/);
assert.throws(() => houseRecipe(gallery[0].id), /private/);
assert.throws(() => houseRecipe("../../test"), /private/);
board.votes[first.id] = { grade: "bad" };
assert(!housePlan(board, []).some((r) => r.id === first.id));
const next = housePlan(board, [])[0];
board.recent = [next.id];
assert(!housePlan(board, []).some((r) => r.id === next.id));
board.votes[housePlan(board, [])[0].id] = { grade: "bad" };
assert.throws(() => housePlan(board, []), /ran out/);
assert.deepEqual(galleryCampaign(), gallery);

const layers = [];
const original = { everyday: true, setArt() {} };
const ad = () => ({ stage: { s: original }, W: 1080, H: 1080, frame: (ctx,t) => layers.push([ctx,t]) });
const credit = { draw: (ctx,w,h) => layers.push([ctx,w,h]) };
const film = dressShopAd(ad(), first, credit);
assert.notEqual(film.stage.s.setArt, original.setArt);
assert(!original.houseSet);
film.frame("poster", 0);
film.frame("video", 1);
assert.deepEqual(layers, [["poster", 0], ["poster",1080,1080], ["video", 1], ["video",1080,1080]]);
assert.throws(() => dressShopAd(ad(), first), /credit/);
assert.throws(() => dressShopAd(ad(), { ...first, release: stable }, credit), /scenery/);
assert.throws(() => dressShopAd(ad(), { ...first, houseSet: queue[1].houseSet }, credit), /scenery/);
assert.throws(() => dressShopAd({ ...ad(), groundClip: "clip_city_gold" }, first, credit), /scenery/);
assert.equal(dressShopAd(ad(), gallery[0], credit).stage.s, original);
console.log("iPhones LA", candidate, "and gallery", stable, "have disjoint editions and sets. Ratings, exhaustion, proof and video credits passed.");
