import fs from "node:fs";
import { FILMS } from "../motion/commercial.js";
import { STAGE_LAYOUTS } from "../motion/stage-layout.js";
import { everyday, everydayLayouts } from "../motion/everyday/catalog.js";
import { plan, pool } from "../motion/everyday/pool.js";
import { blank, readBoard } from "../motion/everyday/director.js";

export function everydayCampaign(input = process.env.EVERYDAY_RATINGS) {
  // Only the isolated CLI needs the extended shop audit tables.
  for (const s of everyday) if (!FILMS.some((x) => x.key === s.key)) FILMS.push(s);
  Object.assign(STAGE_LAYOUTS, everydayLayouts);
  const board = input ? readBoard(JSON.parse(fs.readFileSync(input)), pool) : blank();
  const rows = plan(board);
  if (rows.length !== 48) throw Error("A direction is out of eligible takes. Review the remaining designs first.");
  return rows.map((x) => x.recipe);
}
