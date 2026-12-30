// Compile the existing house proofs into a Cinema shoot. The proof supplies
// the actual contact, palette, score and timing. Never mutate its release ID.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { everydayFilm } from "../../motion/everyday/catalog.js";
import { pairs } from "../../motion/everyday/pairs.js";
import { byId, family } from "../../motion/cinema/models.js";
import { SHOP_OFFER, shopCopy } from "../../motion/shop-offer.js";

// Other Everyday scores can use these rigs. Bind only calibrated bodies
// with the correct hinge, lens coordinates, proportions and phone count.
const supported = {
  hinge: [/^book-pro-16-/],
  duet: [/^17-pro-max-/, /^17-pro-max-/],
  rail: [/^(?:17-pro-max-|18-pro-max-burgundy$)/],
  prism: [/^tab-a16-/],
};
const sets = process.argv[3]
  ? JSON.parse(readFileSync(process.argv[3]))
  : {
      e02: ["hinge", "book-pro-16-silver"],
      e03: ["duet", "17-pro-max-deep-blue", "17-pro-max-cosmic-orange"],
      e04: ["rail", "18-pro-max-burgundy"],
      e08: ["prism", "tab-a16-blue"],
    };
const root = resolve(process.argv[2]);
mkdirSync(root, { recursive: true });
for (const [design, [set, ...models]] of Object.entries(sets)) {
  assert(/^e[0-9]{2}$/.test(design) && Object.hasOwn(supported, set));
  assert.equal(supported[set].length, models.length);
  assert.equal(new Set(models).size, models.length);
  assert(models.every((id, i) => supported[set][i].test(id)));
  const id = Object.keys(pairs).find((k) => k.startsWith(design));
  const ad = JSON.parse(readFileSync(".render/everyday/" + id + ".json"));
  const film = everydayFilm(ad.key);
  assert(film?.id === design && film.house && ad.logo && ad.face === film.face && ad.face === "barlow-cond");
  assert.equal(ad.products.length, models.length);
  assert(shopCopy(ad.texts) && ad.profile === SHOP_OFFER.offer_profile);
  assert.equal(ad.pair_id, pairs[id]);
  assert.equal(ad.track, film.track);
  assert.deepEqual(
    ad.cues.marks.map((m) => m.sound),
    film.sounds,
  );
  const audio = resolve(".render/everyday/" + id + ".mp4");
  assert.equal(createHash("sha256").update(readFileSync(audio)).digest("hex"), ad.video.digest);
  for (const id of models) assert(byId[id] && family(id) === (ad.subject || "iphone"), id);
  const { texts, colours, track, cues, credit } = ad;
  writeFileSync(
    join(root, design + ".json"),
    JSON.stringify(
      {
        design,
        source: id,
        set,
        models,
        texts,
        colours,
        track,
        cues,
        credit,
        audio,
        logo: resolve("scripts/brands/iphones-la.png"),
      },
      null,
      2,
    ),
  );
}
