// Complete paired exports, validated by season_stage_audit --year-studies.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { directors, registerYear } from "../motion/year-studies.js";
import { NEW_YEAR } from "../motion/season.js";
import { STAGE_LAYOUTS, distinct } from "../motion/stage-layout.js";
import { TRACKS } from "../motion/tracks.js";
import { checkRecipe } from "./shop_recipe.mjs";
const source = ".render/year-studies/",
  root = ".render/year-review/",
  queue = registerYear();
const read = (name) => fs.readFileSync("tools/spot-review/" + name, "utf8");
const write = (name, text) => fs.writeFileSync(root + name, text);
fs.mkdirSync(root + "media", { recursive: true });
const stats = fs.readFileSync(source + "audit.csv", "utf8");
const group = [
  "Gala",
  "Editorial",
  "Gala",
  "Nightlife",
  "Nightlife",
  "Gala",
  "Holiday mix",
  "Motion",
  "Motion",
  "Nightlife",
  "Gala",
  "Editorial",
  "Holiday mix",
  "Nightlife",
  "Holiday mix",
  "Motion",
];
const cards = [],
  positions = [],
  songs = new Set(),
  paths = new Set();
const strokes = [
  "Gold reveal",
  "Shutter turn",
  "Split countdown",
  "Rail glide",
  "Twin tilt",
  "Iris lift",
  "Gift twist",
  "Comet brake",
  "Double drop",
  "City bank",
  "Turntable",
  "Cover drop",
  "Pendulum",
  "Bass rock",
  "Unwrap",
  "Final sprint",
];
let chapters = ";FFMETADATA1\ntitle=iPhones LA • New Year 2027 • 16 directions\n",
  seq = "";
for (const [i, film] of directors.entries()) {
  const base = source + film.id,
    data = JSON.parse(fs.readFileSync(base + ".json"));
  checkRecipe(data, queue[i]);
  const song = TRACKS.find((t) => t.id === film.source),
    burst = NEW_YEAR.find((t) => t.id === film.festive).burst;
  assert(!songs.has(song.id));
  songs.add(song.id);
  assert(!paths.has(JSON.stringify(film.path)));
  paths.add(JSON.stringify(film.path));
  for (const other of positions) assert(distinct(data.entry.positions, other));
  positions.push(data.entry.positions);
  for (const [ext, asset] of [
    [".mp4", data.video],
    [".poster.jpg", data.image],
  ]) {
    assert(stats.includes(asset.filename));
    const bytes = fs.readFileSync(base + ext);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), asset.digest);
    write("media/" + asset.filename, bytes);
  }
  const track = song.title,
    fx = [...data.cues.marks, ...data.fire.map((t) => ({ t, sound: burst + " fireworks" }))].sort((a, b) => a.t - b.t);
  const cut = film.id.toUpperCase(),
    label = cut + " • " + film.name;
  cards.push({
    id: film.id,
    name: film.name,
    family: group[i],
    day: STAGE_LAYOUTS[data.layout].name,
    idea: film.idea,
    track,
    fx,
    credit: data.credit,
    move: strokes[i],
    pair: data.pair_id,
    video: "media/" + data.video.filename,
    poster: "media/" + data.image.filename,
  });
  chapters += "[CHAPTER]\nTIMEBASE=1/1000\nSTART=" + i * 8000 + "\nEND=" + (i + 1) * 8000 + "\ntitle=" + label + "\n";
  seq += "file '" + path.resolve(base + ".mp4") + "'\nduration 8\n";
}
assert.equal(cards.length, 16);
write("audit.csv", stats);
write("spots.js", "const spots=" + JSON.stringify(cards, null, 2) + ";\n");
write(
  "credits.txt",
  cards.map((s) => [s.id.toUpperCase() + " • " + s.name, s.track, s.credit || "", s.pair].filter(Boolean).join("\n")).join("\n\n") +
    "\n",
);
write(
  "index.html",
  read("index.html.in")
    .replaceAll("Commercial selects", "New Year 2027")
    .replace("HOLIDAY 2026 &nbsp; / &nbsp; WINTER 2027", "WE BUY.AD &nbsp; / &nbsp; 16 NEW DIRECTIONS")
    .replace('max="32"', 'max="16"')
    .replace(
      "Watch with sound. Rate each idea and note which details you’d keep or change.",
      "Play each eight-second ad with sound. Rate the whole ad, then note which details you’d like to keep or change.",
    )
    .replace('<button id="play"', '<button type="button" id="mute" aria-pressed="false">Mute</button><button id="play"')
    .replace(
      '<div id="grid">',
      '<div class="review-links"><strong id="matches"></strong><a href="reel.mp4">Full reel · 2:08</a><a href="audit.csv" download>Audit ↓</a><a href="credits.txt">Music credits</a></div><div id="grid">',
    )
    .replace(
      "OfferUp approval stays in the shop dashboard.",
      "These ratings are separate from the other boards. This review does not change the posting schedule.",
    ),
);
write(
  "review.js",
  read("review.js")
    .replace("ipla-commercial-review-ny27-v1", "ipla-2027-16-directors-v1")
    .replace('["All","New Year","Hybrid","Christmas","Everyday"]', '["All","Gala","Editorial","Nightlife","Motion","Holiday mix"]')
    .replace(
      '$("empty").hidden=!!cards().length;',
      '$("empty").hidden=!!cards().length;$("matches").textContent=cards().length+" of "+spots.length+" ads";',
    )
    .replace(
      'get(".note").textContent=s.track+"  ·  "+Math.round(s.tempo)+" BPM";',
      `
  get(".note").textContent="♫  "+s.track;
  const details=document.createElement("details");
  const summary=document.createElement("summary");
  summary.textContent="Sound cues  /  "+s.move;
  details.append(summary);
  const cues=document.createElement("div");
  for(const mark of s.fx){
    const btn=document.createElement("button");
    btn.textContent=mark.t.toFixed(2)+"s "+mark.sound;
    btn.onclick=()=>{stop();player.currentTime=Math.max(0,mark.t-.55);player.play().catch(()=>notice("Press play to resume."))};
    cues.append(btn);
  }
  details.append(cues);get(".note").after(details);`,
    )
    .replace("b.textContent=g;b.ariaPressed", 'b.textContent=g;b.setAttribute("aria-label",s.id.toUpperCase()+" "+g);b.ariaPressed')
    .replace("Keep the opening, soften the hit…", "What would you keep or change?")
    .replace("s.id.toUpperCase(),s.name,votes", "s.id.toUpperCase(),s.name,s.day,s.track,s.pair,votes")
    .replace("commercial-ratings.txt", "iPhones-LA-New-Year-directions.txt") +
    `
$("mute").onclick=()=>{
 const muted=$("mute").getAttribute("aria-pressed")!=="true";
 $("mute").setAttribute("aria-pressed",String(muted));$("mute").textContent=muted?"Unmute":"Mute";
 document.querySelectorAll("video").forEach(v=>v.muted=muted);
};
`,
);
write(
  "review.css",
  read("review.css") +
    `
header,main{width:min(1560px,93%)}header{padding:16px 0}.intro{padding:26px 0 16px}.intro p{max-width:620px}h1{letter-spacing:-.04em}
.title h2{font-size:clamp(20px,1.55vw,25px);letter-spacing:-.02em}.tag{gap:5px;flex-wrap:wrap;letter-spacing:.012em}
#tools{gap:8px}.controls,nav{gap:7px}.review-links{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin:5px 0 18px;font-size:13px}.review-links strong{margin-right:auto;color:var(--light)}
#mute[aria-pressed=true]{color:var(--lime);border-color:var(--lime)}
article section>p:not(.note){font-size:15px;color:#d1d1d4}.note{margin:12px 0 10px;color:#f6f5f3}
details{font-size:13px;margin:0 0 18px}summary{color:var(--lime);cursor:pointer}details div{display:flex;flex-wrap:wrap;gap:5px;padding-top:10px}details button{font-size:12px;padding:5px 10px;font-weight:500}
.rate button{min-height:43px}.listen{min-height:34px}.rate button:hover:not([aria-pressed="true"]){border-color:var(--select);color:var(--select)}
@media(min-width:1460px){#grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:1280px){#tools{position:static}article{scroll-margin-top:10px}}
@media(max-width:540px){nav,.controls{gap:6px}section{padding:15px}.controls button,nav button{font-size:13px}#matches{width:100%}.intro{padding-top:20px}#actions{flex-wrap:wrap}}
`,
);
fs.writeFileSync(source + "playlist.txt", seq);
fs.writeFileSync(source + "chapters.txt", chapters);
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-f",
  "concat",
  "-safe",
  "0",
  "-i",
  source + "playlist.txt",
  "-f",
  "ffmetadata",
  "-i",
  source + "chapters.txt",
  "-map",
  "0:v",
  "-map",
  "0:a",
  "-map_metadata",
  "1",
  "-map_chapters",
  "1",
  "-c:v",
  "copy",
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  "-af",
  "aresample=async=1:first_pts=0",
  "-t",
  "128",
  "-movflags",
  "+faststart",
  root + "reel.mp4",
]);
console.log("16 original mixes, 16 camera paths, 120 distinct composition comparisons. Review in " + root);
