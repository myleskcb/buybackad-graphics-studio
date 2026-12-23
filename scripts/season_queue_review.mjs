// Portable preview and ratings board for the published shop queue.
import fs from "node:fs";
import { TRACKS } from "../motion/tracks.js";
import { queue as scheduled, originals } from "./season_queue.mjs";
import { CLIPS } from "../motion/clips.js";
import { FILMS } from "../motion/commercial.js";
import { yearFilm, yearTrack } from "../motion/year-studies.js";
import { STAGE_LAYOUTS } from "../motion/stage-layout.js";
import rotation from "../netlify/lib/shop-rotation.mjs";
import { releases } from "../netlify/lib/seasonal-feed.mjs";
const variety = process.argv.includes("--variety");
const queue = variety ? originals : scheduled;
const root = variety ? ".render/layout-review" : ".render/holiday-queue",
  lib = "tools/spot-review/";
const read = (file) => fs.readFileSync(lib + file, "utf8");
fs.mkdirSync(root + "/media", { recursive: true });
const ideas = {
  pine: "The tree and hanging ornaments frame the product in green and gold.",
  mint: "A turning peppermint pinwheel draws the eye to the product.",
  box: "The phones lift from a ribboned box, then turn together.",
  globe: "A glass globe catches reflections over the snowy village.",
  snow: "A snowman and pine tree frame the product as snow settles on the button.",
  parcel: "The product arrives between stacks of gifts on a scarlet stage.",
  deco: "Gold arches and drifting stars frame the offer.",
  clock: "Two phones part for the countdown and settle against a midnight clock.",
  lights: "Violet searchlights sweep behind the product as fireworks open overhead.",
  orbit: "Blue arcs sweep around the product as fireworks break on the beat.",
  toast: "Gold bubbles rise from a clock face in warm light.",
  frost: "Evergreens and a gift bow frame a wintry fireworks display.",
};
const ordered = variety
  ? queue
  : [...releases, ...rotation].sort((a, b) => {
      // Start with the upcoming dated releases, then the corresponding
      // schedules. Keep Christmas available for side-by-side review.
      const order = r => (r.id.startsWith("x") ? "2" : "1") + (r.date || "99999999") + r.id;
      return order(a).localeCompare(order(b));
    });
const spots = ordered.map((r) => {
  const source = (variety ? ".render/variety/" : ".render/queue/") + r.id;
  const m = JSON.parse(fs.readFileSync(source + ".json"));
  const q = queue.find((x) => x.id === r.id);
  const product = { macdesk: "Mac desktops", mac: "MacBook", ipad: "iPad" }[q.subject] || "iPhone";
  const hybrid = variety ? ["ny13", "ny14", "ny15", "ny16", "y165"] : ["ny14", "ny15", "y165"];
  const family = r.season === "christmas" ? "Christmas" : r.season === "off" ? "Everyday"
    : hybrid.includes(r.id) ? "Hybrid" : "New Year";
  const day = r.date
    ? (r.date.startsWith("2026") ? "Dec " : "Jan ") + Number(r.date.slice(-2)) + " · Draft slot"
    : r.id.startsWith("y") ? "Dec 25 – Jan 3 · Schedule" : "Through Dec 24 · Schedule";
  const track = (yearTrack(r.track) || TRACKS.find((t) => t.id === r.track)).title;
  const film = yearFilm(q.key) || FILMS.find((f) => f.key === q.key);
  const background = q.stage_background ? "Hailuo" : "Studio";
  const scene = q.stage_background ? " Hailuo · " + CLIPS[q.stage_background].label + "." : "";
  const pair = variety ? m : r;
  const [video, poster] = [pair.video, pair.image].map((a, i) => {
    const file = variety ? source + (i ? ".poster.jpg" : ".mp4") : "assets/offerup-ny27/" + a.filename;
    fs.copyFileSync(file, root + "/media/" + a.filename);
    return "media/" + a.filename;
  });
  const style = r.house ? "Studio block" : "Theme lettering";
  return {
    id: r.id,
    name: variety ? STAGE_LAYOUTS[m.layout].name + " · " + m.name.split(" · ").at(-1) : r.name,
    layout: variety ? STAGE_LAYOUTS[m.layout].name : undefined,
    product,
    style,
    family,
    day: variety ? "Review only" : day,
    background,
    idea: (film?.idea || ideas[q.key]) + scene + " " + style + ".",
    track,
    tempo: m.tempo,
    video,
    poster,
  };
});
fs.writeFileSync(root + "/spots.js", "const spots=" + JSON.stringify(spots, null, 2) + ";\n");
fs.writeFileSync(
  root + "/index.html",
  read("index.html.in")
    .replaceAll("Commercial selects", variety ? "Layout studies" : "OfferUp collection")
    .replace('max="32"', 'max="' + spots.length + '"')
    .replace(
      "Watch with sound. Rate each idea and note which details you’d keep or change.",
      variety
        ? "Compare seven layouts across 47 ads. Play with sound, rate each design or download the matching video and photo. Your live schedule is unchanged."
        : "24 dated offers and 25 designs for existing schedules. New Year runs Dec 25 through Jan 3 in Los Angeles. Ratings stay on this device. The shop handles approval.",
    )
    .replace(
      '<div id="grid">',
      '<div class="pickers">' +
        (variety ? '<label>Layout <select id="layout"></select></label>' : '<label>Background <select id="background"></select></label>') +
        '<label>Product <select id="product"></select></label><label>Lettering <select id="style"></select></label></div><div id="grid">',
    ),
);
fs.writeFileSync(
  root + "/review.js",
  read("review.js")
    .replace("ipla-commercial-review-ny27-v1", variety ? "ipla-layout-review-v1" : "ipla-seasonal-queue-dec25-v2")
    .replace(',"Everyday"', variety ? "" : ',"Everyday"')
    .replace(
      "const grades=",
      `const fields=${JSON.stringify(variety ? ["layout", "product", "style"] : ["background", "product", "style"])};
  for (const field of fields) {
    $(field).add(new Option("All",""));
    for(const v of new Set(spots.map(r=>r[field]))) $(field).add(new Option(v,v));
    $(field).onchange=filter;
  }
const grades=`,
    )
    .replace("match=(family", "match=fields.every(k=>!$(k).value||$(k).value===s[k]) && (family"),
);
fs.writeFileSync(
  root + "/review.css",
  read("review.css") +
    "\n.pickers{display:flex;gap:20px;flex-wrap:wrap;margin:20px 0}.pickers label{display:flex;gap:10px;align-items:center} .title h2{font-size:clamp(17px,1.6vw,24px)}\n",
);
