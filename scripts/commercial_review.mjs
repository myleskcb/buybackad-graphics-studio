import { SHOP_OFFER, shopCopy } from "../motion/shop-offer.js";
// Local, unlisted review. No publishing, scheduling or changes to saved ads.
// Build after season_stage_check.mjs --commercials --encode and the media audit.
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { collection } from "./commercial_set.mjs";
import { FILMS } from "../motion/commercial.js";
import { HOUSE_COLOURS } from "../motion/house-colours.js";
import { FONTS } from "../motion/catalog.js";
import { TRACKS } from "../motion/tracks.js";
import { STAGE_LAYOUTS } from "../motion/stage-layout.js";

const root = ".render/house-review";
const read = (f) => fs.readFileSync("tools/spot-review/" + f, "utf8");
const ideas = [
  "A gold phone turns out of profile. A soft rush of air gives way to a camera click as the light travels across the finish.",
  "The MacBook slides in from the left, rises into a silver arc and settles to a brushed beat.",
  "A small iPad drops between twin lights. The camera pushes in for the shimmer on the glass.",
  "Three words take turns hitting the beat. The phone rocks back on each stamp.",
  "The MacBook bounces against a row of marquee lights as the headline taps out the rhythm.",
  "Two finishes tilt in time with a wave through the headline. Listen for the snap, slide and final stamp.",
  "Two phones drop in sequence, fan apart and trade places in depth to a short drum roll.",
  "A pair of MacBooks rises from opposite sides and changes levels on the slide.",
  "Two iPads unfold from the center, first spreading out, then moving up and down like a pair of scales.",
  "An iMac rides across the display window. A soft lift leads into a click as it takes its place.",
  "A silver phone makes two turns inside a circular window. A light tick marks the change in direction.",
  "Gold rails pass behind a MacBook as it glides from one side of the podium to the other.",
  "Earbuds swing around a turning phone and snaps into place inside a cyan orbit.",
  "Headphones and a watch slide into position around a purple iMac. A key click punctuates the move.",
  "An iPad crosses the orbit while the earbuds circle out to the right. The drum roll ends on a docking sound.",
  "A light switch clicks and two beams cross behind a copper phone as it turns toward the viewer.",
  "The Mac Studio moves into a warm pool of light. A soft sweep builds to the switch click.",
  "A circular iris opens around the phone. The camera pulls back before the final sparkle.",
  "A satin bow flies off a red box. The phones separate over the rim as the wrapping falls away.",
  "A gold bow lifts off under tree lights. A MacBook rises with the rustle of paper and sleigh bells.",
  "A turning peppermint pinwheel sets up the twist of the phone. The lid pops on the brass accent.",
  "A phone turns inside a snow globe. A glass tap and soft wind accompany the flakes settling on the button.",
  "A MacBook floats between a snowman and a tree as sleigh bells pass across the snowy scene.",
  "An iPad glides over the frozen lake. A bell flourish catches the last flash of light on the ice.",
  "Two phones part for the last three ticks. At zero, the first firework opens above the city.",
  "A gold clock counts down beside the iMac. Three wooden taps give way to saxophone and fireworks.",
  "Blue and copper phones drift apart over the skyline. A burst of light replaces the countdown.",
  "A copper finish turns inside a gold frame as a gold skyline passes behind it.",
  "The MacBook glides past two layers of city lights. A rising sweep follows the horizon.",
  "A pair of phones follows passing lights against violet towers, with stereo swishes tracing the traffic.",
  "A monochrome crop moves across the phone like a proof sheet. Two shutter clicks mark the poses.",
  "The MacBook crosses a moving band of light. A paper brush and stamp finish the page.",
  "A red field, shifting crop marks and an iPad moving into cover position, timed to a camera click.",
  "Two finishes rebound across lime streaks. A short zip follows each change in direction.",
  "The iMac shoots across blue speed lines and brakes on a low drum hit.",
  "The phone banks inside a round frame as orange streaks race through. A drum roll leads to the final stamp.",
];
assert.equal(ideas.length, collection.length);
fs.mkdirSync(root + "/media", { recursive: true });
const audit = fs.readFileSync(".render/house-commercials/audit.csv", "utf8");
const spots = collection.map(({ id }, i) => {
  const src = ".render/house-commercials/" + id;
  const m = JSON.parse(fs.readFileSync(src + ".json"));
  const s = FILMS[i],
    track = TRACKS.find((t) => t.id === m.track);
  assert(m.profile === SHOP_OFFER.offer_profile && shopCopy(m.texts) && !m.clip);
  assert(s.key === m.key && s.track === m.track && m.check.clean && m.motion.ok && m.effectsLevel === collection[i].effectsLevel);
  assert(audit.includes(m.video.filename) && audit.includes(m.image.filename), id + " needs a new audit");
  const [video, poster] = [m.video, m.image].map((a, j) => {
    const bytes = fs.readFileSync(src + (j ? ".poster.jpg" : ".mp4"));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), a.digest);
    const file = "media/" + a.filename;
    fs.writeFileSync(root + "/" + file, bytes);
    return file;
  });
  const product = m.name.split(" · ").at(-1);
  return {
    id,
    name: s.name,
    product,
    day: product,
    direction: s.direction,
    family: s.season === "christmas" ? "Christmas" : s.season === "new_year" ? "New Year" : "Everyday",
    layout: STAGE_LAYOUTS[m.layout].name,
    palette: HOUSE_COLOURS.find((c) => c.key === m.palette).name,
    face: FONTS[m.face][0],
    idea: ideas[i],
    track: track.title,
    credit: track.credit || "",
    sound: s.sounds.join(" · ") + (m.fire.length ? " · fireworks" : ""),
    video,
    poster,
  };
});
const fields = ["direction", "product", "layout"];
const write = (f, data) => fs.writeFileSync(root + "/" + f, data);
write("audit.csv", audit);
write("spots.js", "const spots=" + JSON.stringify(spots, null, 2) + ";\n");
write(
  "index.html",
  read("index.html.in")
    .replace("HOLIDAY 2026 &nbsp; / &nbsp; WINTER 2027", "WEBUY.AD &nbsp; / &nbsp; 36 HOUSE FILMS")
    .replaceAll("Commercial selects", "House commercials")
    .replace('max="32"', 'max="36"')
    .replace(
      "Watch with sound. Rate each idea and note which details you’d keep or change.",
      "Play with sound. Compare three takes per direction and rate each one. Every photo comes from its video.",
    )
    .replace("OfferUp approval stays in the shop dashboard.", "Review only. Nothing here changes the posting schedule.")
    .replace(
      '<div id="grid">',
      '<div class="pickers">' +
        fields.map((f) => "<label>" + f[0].toUpperCase() + f.slice(1) + ' <select id="' + f + '"></select></label>').join("") +
        '<a href="audit.csv" download>Audit sheet ↓</a><strong id="matches"></strong></div><div id="grid">',
    ),
);
write(
  "review.js",
  read("review.js")
    .replace("ipla-commercial-review-ny27-v1", "ipla-36-house-v1")
    .replace('["All","New Year","Hybrid","Christmas","Everyday"]', '["All","Everyday","Christmas","New Year"]')
    .replace(
      "const grades=",
      `const fields=${JSON.stringify(fields)};
  for (const field of fields) {
    $(field).add(new Option("All",""));
    for(const v of new Set(spots.map(r=>r[field]))) $(field).add(new Option(v,v));
    $(field).onchange=filter;
  }
const grades=`,
    )
    .replace("match=(family", "match=fields.every(k=>!$(k).value||$(k).value===s[k]) && (family")
    .replace('$("empty").hidden=', '$("matches").textContent=cards().length+" of "+spots.length; $("empty").hidden=')
    .replace("s.family.toUpperCase()", "s.direction.toUpperCase()")
    .replace('s.track+"  ·  "+Math.round(s.tempo)+" BPM"', 's.layout+" · "+s.palette+" · "+s.face+"\\n♫  "+s.track+"\\nFX   "+s.sound')
    .replace("s.name,votes[s.id].rating", "s.direction,s.name,s.product,s.layout,s.palette,s.face,s.track,votes[s.id].rating"),
);
write(
  "review.css",
  read("review.css") +
    `
.pickers{display:flex;gap:12px 20px;flex-wrap:wrap;margin:14px 0 22px;align-items:center}
.pickers label{display:flex;gap:10px;align-items:center}
#matches{color:var(--light);font-size:14px;margin-left:auto}
.title h2{font-size:clamp(19px,1.64vw,25px)}
.note{white-space:pre-line;line-height:1.65;color:#dddfdb}
.tag{letter-spacing:.02em;flex-wrap:wrap}
.intro p{max-width:630px}
@media(max-width:660px){.pickers label{justify-content:space-between;width:100%}.pickers select{width:65%}}
`,
);
console.log(root + "/index.html", spots.length, "private reviews");
