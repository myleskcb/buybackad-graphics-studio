import { productId } from "../motion/model-demand.js";
import { castCampaign } from "./house_cast.mjs";
import { phoneIds } from "./shop_recipe.mjs";
import fs from "node:fs";
import { soundPlan } from "./house_sound.mjs";
import { FILMS } from "../motion/commercial.js";
import { STAGE_LAYOUTS } from "../motion/stage-layout.js";
import { everyday, everydayLayouts } from "../motion/everyday/catalog.js";
import { plan, pool } from "../motion/everyday/pool.js";
import { pairs } from "../motion/everyday/pairs.js";
import { blank, readBoard } from "../motion/everyday/director.js";
import { houseSet, candidate, stable, privateDir, publicDir } from "./house_stage.mjs";

function register() {
  // Only the isolated CLI needs the extended shop audit tables.
  for (const s of everyday) if (!FILMS.some((x) => x.key === s.key)) FILMS.push(s);
  Object.assign(STAGE_LAYOUTS, everydayLayouts);
}

// IDs go on this permanent exclusion list only when the shop takes them
// into circulation. Reopening a proof or rating it never spends an edition.
export const historyFile = new URL("../spec/house-history.json", import.meta.url);
export function validateHistory(rows) {
  if (!Array.isArray(rows)) throw Error("Expected a list of issued editions");
  for (const row of rows) {
    houseSet(row.id);
    if (row.products && (!Array.isArray(row.products) || ![1,2].includes(row.products.length) ||
        !row.products.every(id => typeof id === "string" && /^[a-z0-9-]+$/.test(id))))
      throw Error("Invalid issued product history " + row.id);
    if (row.id in pairs || !/^webuy-[a-f0-9]{12}-[a-f0-9]{12}$/.test(row.pair) ||
        !/^[a-z]+\/\d+\/\d+$/.test(row.geometry) || !/^[a-f0-9]{64}$/.test(row.plateDigest))
      throw Error("Invalid shop record " + row.id);
  }
  for (const key of ["id", "geometry", "plateDigest", "pair"])
    if (new Set(rows.map((r) => r[key])).size !== rows.length) throw Error("Repeated shop " + key);
  return rows;
}
export const issued = validateHistory(JSON.parse(fs.readFileSync(historyFile)));

export function galleryCampaign() {
  register();
  const rows = plan(blank());
  if (rows.some((r) => issued.some((record) => record.id === r.id))) throw Error("Cannot publish an issued shop edition");
  return rows.map(({ recipe }) => ({ ...recipe, release: stable }));
}

export function everydayCampaign(input = process.env.EVERYDAY_RATINGS) {
  register();
  const board = input ? readBoard(JSON.parse(fs.readFileSync(input)), pool) : blank();
  return housePlan(board);
}

export function housePlan(board, history = issued) {
  // Reserve the customer board even between rebuilding its two manifests.
  const reserved = new Set([...Object.keys(pairs), ...plan(blank()).map((x) => x.id), ...board.recent, ...history.map((r) => r.id)]);
  const used = new Set(history.map((r) => r.geometry));
  const rows = plan(board, (x) => !reserved.has(x.id) && !used.has(houseSet(x.id).geometry));
  if (rows.length !== everyday.length)
    throw Error("A shop direction ran out of fresh takes. Review its ratings or add a new take.");
  const drafts = rows.map(({ recipe }) => {
    const { geometry } = houseSet(recipe.id);
    if (used.has(geometry)) throw Error("Repeated iPhones LA background " + geometry);
    used.add(geometry);
    return houseRecipe(recipe.id);
  });
  // Product grades refer to the published products only. A layout or
  // soundtrack grade should never silently downrank the device.
  const feedback = galleryCampaign().flatMap(r => {
    const grade = board.votes[r.id]?.details?.product;
    if (!grade) return [];
    const products = r.file ? [r.file] : phoneIds(r.hand,r.key).map(productId);
    return [{ products, grade }];
  });
  return castCampaign(drafts,history,feedback);
}

export function houseRecipe(id) {
  const row = pool.find((r) => r.id === id);
  if (!row || id in pairs) throw Error("Expected a private shop edition, got " + id);
  const { stage_background, track, musicStart, ...draft } = row.recipe;
  return { ...draft, track: soundPlan(id).track, release: candidate, houseSet: houseSet(id).key };
}

// --everyday always goes to private review. Explicit gallery rebuilds ignore
// the operator's votes, and cannot copy from the private exports directory.
export function everydayJob(argv) {
  const gallery = argv.includes("--gallery");
  if (!argv.includes("--everyday")) {
    if (gallery) throw Error("--gallery requires --everyday");
    return null;
  }
  return gallery
    ? { queue: galleryCampaign(), root: publicDir }
    : { queue: everydayCampaign(), root: privateDir };
}
