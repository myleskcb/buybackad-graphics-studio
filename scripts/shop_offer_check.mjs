// Offline contract tests. No browser, account, posting or paid calls.
import assert from "node:assert/strict";
import { fullStyle, fullWords } from "../motion/fullad.js";
import { SHOP_OFFER, contactError, shopCopy } from "../motion/shop-offer.js";
import { stageFor } from "../motion/season-stage.js";
import { collection } from "./commercial_set.mjs";
import { queue } from "./season_queue.mjs";
import { checkPictures, checkProducts, phoneIds } from "./shop_recipe.mjs";
import { holidayQueue, releases } from "../netlify/lib/seasonal-feed.mjs";
import rotation from "../netlify/lib/shop-rotation.mjs";

const all = [...queue, ...collection];
const bad = [
  { number_label: "MESSAGE   US" },
  { number_label: "CALL OR TEXT" },
  { number_label: "" },
  { number: "MESSAGE US" },
  { number: "(562) 999-4995" },
  { number: "" },
  { feed_line: "message us" },
  { site: "example.com" },
  { site: " ", feed_site: "example.com" },
];
for (const patch of bad)
  assert(
    fullWords({ ...SHOP_OFFER, ...patch }).some((x) => x.level === "fix"),
    JSON.stringify(patch),
  );
const manual = { marketplace: "offerup", biz: "iPhones.LA", number: "5629994994", number_label: "TEXT US" };
assert(!contactError(manual));
assert(contactError({ ...manual, number: "5556781234" }));
assert(!contactError({ ...manual, marketplace: "", number_label: "CALL OR TEXT", site: "shop.example" }));
assert(!contactError({ ...manual, biz: "Another Store", number: "5556781234", number_label: "CALL NOW" }));

for (const row of [...rotation, ...releases]) {
  checkProducts(
    row,
    queue.find((x) => x.id === row.id),
  );
  assert(shopCopy(row.texts), row.id);
}
const first = releases[0];
const today = Date.parse(first.date.replace(/^(....)(..)(..)$/, "$1-$2-$3T12:00:00Z"));
const hasFirst = () => holidayQueue([], "https://webuy.ad", today).some((x) => x.pair_id === first.pair_id);
assert(hasFirst());
const original = first.texts;
try {
  for (const [position, wrong] of [
    [1, "Message us"],
    [3, "Message us"],
    [3, ""],
    [4, "555-1111"],
    [5, ""],
    [6, ""],
    [7, "shop.example"],
  ]) {
    first.texts = original.slice();
    first.texts[position] = wrong;
    assert(!hasFirst());
  }
} finally {
  first.texts = original;
}
assert(hasFirst());

const random = Math.random;
try {
  Math.random = () => {
    throw Error("A fixed offer drew a random choice");
  };
  for (const row of all) {
    checkPictures(row);
    const input = {
      ...SHOP_OFFER,
      offer_id: row.id,
      aspect: "1:1",
      season: row.season,
      festive: row.festive,
      season_stage: row.key,
      stage_background: row.stage_background || "",
      stage_layout: row.layout || "classic",
      stage_type: row.house ? "house" : "",
      phones: row.file ? [row.file, row.file2].filter(Boolean) : phoneIds(row.hand, row.key),
      track: row.track,
      ...(row.cue_track ? { cue_track: row.cue_track } : {}),
      headline: row.headline,
      feed_line: row.line,
      points: row.points,
    };
    const st = fullStyle(input, 15);
    assert.deepEqual(st, fullStyle({ ...input, seed: 199, ground_photo: { src: "stale.webp" } }, 199), row.id);
    assert(stageFor(st).native);
    assert.equal(stageFor(st).clip || "", row.stage_background || "");
    assert.equal(st.ground_photo?.clip || "", row.stage_background || "");
    assert.equal(st.track, row.track);
    assert.equal(st.font, stageFor(st).face);
    assert.throws(() => fullStyle({ ...input, track: "none" }, 15));
    assert.throws(() => fullStyle({ ...input, season_stage: "unknown" }, 15));
  }
} finally {
  Math.random = random;
}
assert.throws(() => checkPictures({ file: "airpods-case-open" }));
console.log(
  all.length +
    " fixed recipes, " +
    (releases.length + rotation.length) +
    " released pairs, bad-copy and missing-asset checks passed",
);
