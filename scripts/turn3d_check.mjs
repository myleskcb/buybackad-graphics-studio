// The editor marks these phones as 3D. Check every advertised turn against
// the same manifest, including the revision carried on cached image URLs.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const { step, phones } = JSON.parse(readFileSync(new URL("../motion/turn3d.json", import.meta.url)));
let frames = 0;
for (const [id, model] of Object.entries(phones)) {
  const dir = new URL("../motion/turn3d/" + id + "/", import.meta.url);
  assert.equal(model.n * step, 360, id);
  assert.equal(readdirSync(dir).filter(n => n.endsWith(".webp")).length, model.n, id);
  assert(model.swing <= 1.5 && model.hDev <= model.h, id);
  const hash = createHash("sha1");
  let bytes = 0;
  for (let i = 0; i < model.n; i++) {
    const image = readFileSync(new URL(String(i).padStart(3, "0") + ".webp", dir));
    assert.equal(image.toString("ascii", 8, 12), "WEBP", id);
    hash.update(image);
    bytes += image.length;
    frames++;
  }
  assert.equal(bytes, model.bytes, id);
  assert.equal(hash.digest("hex").slice(0, 10), model.rev, id);
}
console.log(Object.keys(phones).length, "finishes,", frames, "frames matched the 3D catalog");
