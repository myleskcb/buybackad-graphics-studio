// Moving sets are editorial choices. Never let a generic background shuffle
// replace the world of a commercial or introduce a second product.
import { CLIPS, clipStill } from "./clips.js";
import { HOUSE_COLOURS } from "./house-colours.js";
import { metroOf } from "./metros.js";
import { lum, oklchOf } from "./engine.js";
import { fixedOffer } from "./shop-offer.js";

const cast = {
  yr01: ["city_gold", "phone_light"],
  yr02: ["phone_light"],
  yr03: ["city_aerial", "city_gold"],
  yr04: ["city_gold"],
  yr05: ["neon_street"],
  yr06: ["circuit", "city_aerial"],
  yr08: ["phone_light"],
  yr09: ["neon_street"],
  yr11: ["city_gold"],
  yr12: ["phone_light"],
  yr16: ["circuit", "neon_street"],
};
export function backgroundsFor(scene, st) {
  if (!scene?.path) return [];
  const cat = ["mac", "macdesk"].includes(st.subject) ? "computers" : "phones";
  const colors = HOUSE_COLOURS.find((x) => x.key === scene.palette)?.colors;
  if (!colors || lum(colors.ink) <= lum(colors.ground)) return [];
  const hues = [colors.accent, colors.ground]
    .map(oklchOf)
    .filter((k) => k.C >= 0.04)
    .map((k) => k.h);
  return (scene.backgrounds || cast[scene.id] || [])
    .map((x) => "clip_" + x)
    .filter((id) => {
      const clip = CLIPS[id];
      if (!clip || (clip.lines && !clip.lines.includes(cat)) || clip.not?.includes(cat)) return false;
      if (clip.where && clip.where !== metroOf(st.area)) return false;
      if (clip.shows === "product" && st.subject && st.subject !== "iphone") return false;
      return (
        !clip.C ||
        clip.C < 0.08 ||
        clip.hue == null ||
        hues.some((h) => Math.min(Math.abs(h - clip.hue), 360 - Math.abs(h - clip.hue)) <= 30)
      );
    });
}
export function chosenBackground(scene, st) {
  const options = backgroundsFor(scene, st);
  if (st.stage_background) return options.includes(st.stage_background) ? st.stage_background : "";
  if (fixedOffer(st)) return "";
  return options.find((id) => !CLIPS[id].byHand) || "";
}
export function applyBackground(style, id) {
  style.background = id ? "photo" : "radial";
  style.full_clip = id;
  style.full_ground = id ? "moving" : "gradient";
  style.ground_photo = id ? { src: clipStill(id), clip: id, focus: [0.5, 0.5], treat: "grade" } : null;
  return style;
}
// Clear the headline actions and all pyrotechnics. Align the clip's native
// light peak with its own panned sound between two of the director's marks.
export function scoreBackground(ad, id) {
  const scene = CLIPS[id].scene,
    cues = ad.cues;
  const marks = [...cues.times, ...(cues.fire || [])].sort((a, b) => a - b);
  const gaps = marks
    .slice(1)
    .map((t, i) => [marks[i], t])
    .filter(([a, b]) => a >= ad.spot.end && b - a >= 0.94);
  const [a, b] = gaps.sort(([x, y], [u, v]) => v - u - (y - x))[0] || [];
  if (a == null) return;
  const t = Math.round((a + b) * 15) / 30;
  ad.sceneT = t;
  ad.clipOffset = scene.moment == null ? 0 : scene.moment - t;
  cues.scene = { t, kind: scene.sfx };
}
