// Complete paired exports, validated by season_stage_audit --year-studies.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { CLIPS } from "../motion/clips.js";
import { yearCampaign } from "./year_campaign.mjs";
import { directors } from "../motion/year-studies.js";
import { NEW_YEAR } from "../motion/season.js";
import { STAGE_LAYOUTS, distinct } from "../motion/stage-layout.js";
import { TRACKS } from "../motion/tracks.js";
import { checkRecipe } from "./shop_recipe.mjs";
const hailuo = process.argv.includes("--hailuo");
const source = hailuo ? ".render/year-hailuo/" : ".render/year-studies/",
  root = hailuo ? ".render/hailuo-review/" : ".render/year-review/",
  queue = yearCampaign(hailuo);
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
  songs = new Map(),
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
for (const [i, recipe] of queue.entries()) {
  const film=directors.find(f=>f.id===recipe.id);
  const base = source + film.id,
    data = JSON.parse(fs.readFileSync(base + ".json"));
  checkRecipe(data, recipe);
  let reference;
  if (hailuo) {
    const original=".render/year-studies/"+film.id;
    const studio=JSON.parse(fs.readFileSync(original+".json"));
    for(const key of ["layout","face","palette","texts","products","track","frame","fire"])
      assert.deepEqual(data[key],studio[key],film.id+" changed "+key);
    assert.deepEqual(data.cues.marks,studio.cues.marks);
    const video=fs.readFileSync(original+".mp4");
    assert.equal(createHash("sha256").update(video).digest("hex"),studio.video.digest);
    reference="media/"+studio.video.filename;
    write(reference,video);
  }
  const song = TRACKS.find((t) => t.id === film.track),
    burst = NEW_YEAR.find((t) => t.id === film.festive).burst;
  songs.set(song.id, (songs.get(song.id) || 0) + 1);
  assert(songs.get(song.id) <= 2, song.title + " in a third scene");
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
    fx = [...data.cues.marks, ...(hailuo?[{t:data.cues.scene.t,sound:data.cues.scene.kind+" · Hailuo"}]:[]), ...data.fire.map((t) => ({ t, sound: burst + " fireworks" }))].sort((a, b) => a.t - b.t);
  const cut = film.id.toUpperCase(),
    label = cut + " • " + film.name;
  cards.push({
    id: film.id,
    name: film.name,
    family: group[film.index],
    reference,
    day: hailuo ? CLIPS[data.clip].label : STAGE_LAYOUTS[data.layout].name,
    idea: film.idea,
    track,
    fx,
    credit: data.credit,
    move: strokes[film.index],
    pair: data.pair_id,
    video: "media/" + data.video.filename,
    poster: "media/" + data.image.filename,
  });
  chapters += "[CHAPTER]\nTIMEBASE=1/1000\nSTART=" + i * 8000 + "\nEND=" + (i + 1) * 8000 + "\ntitle=" + label + "\n";
  seq += "file '" + path.resolve(base + ".mp4") + "'\nduration 8\n";
}
assert.equal(cards.length, hailuo ? 5 : 16);
const matrix=hailuo && process.argv.includes("--matrix");
if (matrix) {
  const tiles=yearCampaign(true,true).map(recipe=>{
    const id=recipe.id+"-"+recipe.stage_background;
    const src=".render/year-matrix/"+id;
    const proof=JSON.parse(fs.readFileSync(src+".plan.json"));
    const scene=directors.find(s=>s.id===recipe.id);
    assert.equal(proof.clip,recipe.stage_background);
    assert(proof.check.clean && proof.logo && !proof.issues.length && proof.live.moving.length===18);
    write("media/"+id+".jpg",fs.readFileSync(src+".jpg"));
    return `<article><section><div class="tag"><b>${recipe.id.toUpperCase()} · ${scene.name}</b><span>${proof.live.minimumContrast}:1 minimum</span></div>
      <h2>${CLIPS[proof.clip].label}</h2>
      <a href="media/${id}.jpg"><img width="1200" height="400" src="media/${id}.jpg" alt="Opening, mid-turn and closing frame for ${scene.name}"></a>
      <p>${proof.cues.scene.kind} · ${proof.cues.scene.t.toFixed(2)}s</p></section></article>`;
  });
  write("backgrounds.html",`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Hailuo background checks · iPhones LA</title><link href="review.css" rel="stylesheet">
    <style>main{padding-bottom:36px}#grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,570px),1fr));gap:16px}
    img{width:100%;height:auto;display:block}h2{letter-spacing:-.02em;font-size:23px}a{color:var(--lime)}</style>
    <main><p><a href="index.html">← Rate the five videos</a></p><h1>Background checks</h1>
    <p>${tiles.length} combinations for iPhones LA. Each strip shows 0.00, 2.35 and 7.96 seconds. Open it for a larger view.</p>
    <p>Each card shows the lowest text contrast measured across 18 samples and the sound cue for the loop.</p>
    <div id="grid">${tiles.join("")}</div></main></html>`);
}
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
    .replaceAll("Commercial selects", hailuo ? "Hailuo · New Year 2027" : "New Year 2027")
    .replace("HOLIDAY 2026 &nbsp; / &nbsp; WINTER 2027", hailuo ? "WE BUY.AD &nbsp; / &nbsp; 5 MOVING BACKGROUNDS" : "WE BUY.AD &nbsp; / &nbsp; 16 NEW DIRECTIONS")
    .replace('max="32"', 'max="'+cards.length+'"')
    .replace(
      "Watch with sound. Rate each idea and note which details you’d keep or change.",
      hailuo ? "Rate the Hailuo version. Compare it with the studio version at the same moment. Downloads include the moving background." : "Play each eight-second ad with sound. Rate the whole ad, then note which details you’d like to keep or change.",
    )
    .replace('<button id="play"', '<button type="button" id="mute" aria-pressed="false">Mute</button><button id="play"')
    .replace(
      '<div id="grid">',
      '<div class="review-links"><strong id="matches"></strong><a href="reel.mp4">Full reel · 2:08</a><a href="audit.csv" download>Audit ↓</a><a href="credits.txt">Music credits</a></div><div id="grid">',
    )
    .replace('<strong id="matches"></strong>', '<strong id="matches"></strong>'+(matrix?'<a href="backgrounds.html">All 15 combinations</a>':''))
    .replace("2:08",hailuo?"0:40":"2:08")
    .replace(
      "OfferUp approval stays in the shop dashboard.",
      "These ratings are separate from the other boards. This review does not change the posting schedule.",
    ),
);
write(
  "review.js",
  read("review.js")
    .replace("ipla-commercial-review-ny27-v1", hailuo ? "ipla-hailuo-2027-v1" : "ipla-2027-16-directors-v1")
    .replace('["All","New Year","Hybrid","Christmas","Everyday"]', JSON.stringify([...new Set(["All", ...cards.map(s=>s.family)])]))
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
    .replace('  const listen=get(".listen");',`
  if(s.reference){
    const compare=document.createElement("button");
    let ref=false;
    const switchVersion=useRef=>{
      if(ref===useRef)return;
      const t=player.currentTime,play=!player.paused;
      ref=useRef;
      player.removeAttribute("poster");
      player.src=ref?s.reference:s.video;
      player.currentTime=t;
      player.load();
      player.onloadedmetadata=()=>{
        player.currentTime=t;
        if(play)player.play().catch(()=>notice("Press play to continue."));
      };
      compare.textContent=ref?"Back to Hailuo":"Compare studio version";
      compare.setAttribute("aria-pressed",String(ref));
      get(".rate").hidden=ref;
      get(".rate").style.display=ref?"none":"";
      get(".files").style.display=ref?"none":"";
      get("details").hidden=ref;
      get(".tag span").textContent=ref?"Studio reference":s.day;
    };
    compare.textContent="Compare studio version";
    compare.onclick=()=>{stop();switchVersion(!ref);};
    player.resetVersion=()=>switchVersion(false);
    get(".note").before(compare);
  }
  const listen=get(".listen");`)
    .replace("  playing=v;", "  v.resetVersion?.();playing=v;")
    .replace("b.textContent=g;b.ariaPressed", 'b.textContent=g;b.setAttribute("aria-label",s.id.toUpperCase()+" "+g);b.ariaPressed')
    .replace("Keep the opening, soften the hit…", "What would you keep or change?")
    .replace("s.id.toUpperCase(),s.name,votes", "s.id.toUpperCase(),s.name,s.day,s.track,s.pair,votes")
    .replace("commercial-ratings.txt", hailuo?"iPhones-LA-Hailuo.txt":"iPhones-LA-New-Year-directions.txt") +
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
fs.writeFileSync(source + "chapters.txt", hailuo ? chapters.replace("16 directions","Hailuo backgrounds") : chapters);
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
  String(cards.length*8),
  "-movflags",
  "+faststart",
  root + "reel.mp4",
]);
console.log(cards.length, "pairs ready in", root);
