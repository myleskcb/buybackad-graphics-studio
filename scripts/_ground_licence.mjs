/* A ground photograph's licence, read from its folder's ATTRIBUTION.json (2026-12-06, the backgrounds audit).

   The owner's rule since 2026-11-21 (DESIGN-LAW 161, 170): a photograph behind a paid ad is public domain or
   CC0 and needs no credit. The folders are mixed (bg-web is about half CC0 and public domain, bg-offer mostly
   CC BY-SA), so the record is per file. The studio's own drawings and renders (assets/bg, assets/scenes,
   assets/showcase/bg) are the house's. build_full_grounds.mjs, build_recipes.mjs and ground_census.mjs read
   this one copy. */
import { readFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url).pathname;
const HOUSE = /^assets\/(bg|scenes|showcase\/bg)\//;
const LICENCES = {};
for (const dir of ['bg-free', 'bg-web', 'bg-offer', 'landmarks']) {   // landmarks: the towns' own (fullad.js townOf)
  let A; try { A = JSON.parse(readFileSync(`${ROOT}assets/${dir}/ATTRIBUTION.json`, 'utf8')); } catch (e) { continue; }
  for (const r of Array.isArray(A) ? A : Object.values(A.items || A)) {
    if (!r || !r.file) continue;
    LICENCES[`assets/${dir}/${r.file}`] = r.license ? String(r.license) : r.from && HOUSE.test(r.from) ? 'house' : '';
  }
}

/** 'house', the licence its folder records ('CC0', 'Public domain', 'CC BY-SA 4.0' ...), or '' when none is recorded */
export const licenceOf = src => HOUSE.test(src) ? 'house' : LICENCES[src] || '';
/** may stand behind a paid ad: public domain, CC0 or the house's own */
export const freeLicence = src => /^(house|cc0|public domain)$/i.test(licenceOf(src));

/* CREDITED CARS (2026-12-11, the owner, asked whether credited car photographs may stand on ads with a small
   credit line: "sure yes"). Rule 161 stands for every other line; a car is the exception because Commons holds
   almost no free photograph of most models people sell (Camry, CR-V, Escalade, Cybertruck...). A CC BY or
   CC BY-SA photograph tagged as a car's own (spec/ground-tags.json: shows product, subject car, its make and
   model) may stand behind that car's ad only (fullad.js groundFits), and carries its credit
   ("Photo: artist / licence (modified)", build_full_grounds.mjs creditOf, drawn by fullad.js photoCredit). */
export const creditedLicence = src => /^cc[ -]by(-sa)?[ -]\d/i.test(licenceOf(src));
export const creditedCar = (src, tag) => !!tag && tag.shows === 'product' && tag.subject === 'car' && !!tag.make && !!tag.model && creditedLicence(src);
/** may stand behind a paid ad: a free licence, or a credited photograph of a car behind that car's own ad */
export const mayDraw = (src, tag) => freeLicence(src) || creditedCar(src, tag);
