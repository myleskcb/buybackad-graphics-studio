import { productId } from "../../motion/model-demand.js";
// Local gallery. No production IDs are rated or published from review files.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { everydayCampaign } from "../everyday_campaign.mjs";
import { privateDir } from "../house_stage.mjs";
import { checkProducts } from "../shop_recipe.mjs";
import { shopCopy } from "../../motion/shop-offer.js";
import { everydayFilm } from "../../motion/everyday/catalog.js";
const root = process.argv[2];
const read = (path) => JSON.parse(readFileSync(path));
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const cuts = [
  [
    "e02",
    "Opening night",
    "MacBook Pro",
    "A low pass across the keyboard follows the hinge up to the illuminated display.",
  ],
  [
    "e03",
    "Counterweight",
    "iPhone 17 Pro Max",
    "Two finishes turn toward one another as the brass-edged stairs rise behind them.",
  ],
  [
    "e04",
    "Burgundy rail",
    "iPhone 18 Pro Max",
    "A sideways camera move follows the lens stack out to the brushed metal set.",
  ],
  [
    "e08",
    "Ice blue",
    "iPad A16",
    "The light catches the camera rim before crossing the polished logo as the view opens.",
  ],
];
const films = cuts.map(([id, name, device, idea]) => {
  const data = read(join(root, id + ".json"));
  const { pair, texts } = data;
  assert(shopCopy(texts) && data.review && data.id === id);
  const dig = (ext) =>
    createHash("sha256")
      .update(readFileSync(join(root, pair + "." + ext)))
      .digest("hex")
      .slice(0, 12);
  assert.equal(pair, "webuy-" + dig("jpg") + "-" + dig("mp4"));
  return `<article><video controls playsinline preload="metadata" aria-label="${name}" poster="${pair}.jpg" src="${pair}.mp4"></video>
  <div class="playback" hidden><button type="button">Play</button><input aria-label="Seek ${name}" type="range" value="0" min="0" max="8" step="0.01"><button type="button">Mute</button><button type="button">Expand</button></div>
  <section><small>${id.toUpperCase()} · ${device}</small><h2>${name}</h2><p>${idea}</p>
  <a download href="${pair}.mp4">Video ↓</a><a download href="${pair}.jpg">Matching photo ↓</a></section></article>`;
});
const shots = everydayCampaign();
const titles = new Map(
  read("motion/phones/index.json").phones.map((p) => [
    productId(p.id),
    p.model + " · " + p.finish,
  ]),
);
const catalog = {
  "qs-macbook-pro-16-m5": "MacBook Pro 16″",
  "qs-macbook-air-15-m5": "MacBook Air 15″",
  "qs-ipad-11-a16": "iPad (A16)",
  "qs-ipad-pro-13-m5": "iPad Pro 13″",
  "qs-ipad-air-13-m4": "iPad Air 13″",
  "qs-ipad-mini-7-a17-pro": "iPad mini (A17 Pro)",
};
const series = new Map();
const titleFor = (id) => {
  if (titles.has(id)) {
    const name = titles.get(id),
      key = name.split(" ").slice(0, 2).join(" ").replace(/e$/, "");
    series.set(key, (series.get(key) || 0) + 1);
    return name;
  }
  const [base, finish] = id.split("--");
  return (
    catalog[base] +
    " · " +
    finish
      .split("-")
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(" ")
  );
};
mkdirSync(join(root, "Proofs"), { recursive: true });
const plates = shots.map((recipe) => {
  const base = join(privateDir, recipe.id);
  const data = read(base + ".plan.json");
  assert(data.check.clean && data.makerCredit && shopCopy(data.texts));
  checkProducts(data, recipe);
  const src = "Proofs/" + recipe.id + ".jpg";
  copyFileSync(base + ".jpg", join(root, src));
  const label = escape(data.products.map(titleFor).join(" + "));
  return `<figure><figcaption><small>${recipe.id.toUpperCase()} · ${escape(everydayFilm(recipe.key).name)}</small> ${label}</figcaption><a href="${src}"><img loading="lazy" width="1200" height="400" src="${src}" alt="${label}"></a></figure>`;
});
assert.equal(plates.length, 48);
const total = [...series.values()].reduce((a, b) => a + b, 0);
const distribution = [...series]
  .sort(([a], [b]) => b.localeCompare(a))
  .map(
    ([name, count]) =>
      `<div class="row"><span>${name}</span><span class="bar"><i style="width:${(count / total) * 100}%"></i></span><strong>${count}</strong></div>`,
  )
  .join("");
writeFileSync(
  join(root, "index.html"),
  `<!doctype html><html lang=en><meta charset="utf-8"><title>iPhones LA • Cinema review</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><style>
*{box-sizing:border-box}body{background:#0b1017;color:#f4f7ff;margin:0 auto;max-width:1152px;padding:26px 4vw 64px;font:16px/1.42 -apple-system,BlinkMacSystemFont,Arial,sans-serif}
small{color:#82c8ff;text-transform:uppercase;font-weight:700;font-size:13px;letter-spacing:.08em}h1,h2{line-height:1.1;letter-spacing:-.035em}h1{font-size:clamp(34px,5vw,62px);margin:14px 0}h2{font-size:30px;margin:8px 0}p{color:#c7ced8;margin:8px 0 18px;max-width:65ch}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,355px),1fr));gap:26px;margin:32px 0 60px}article{overflow:hidden;background:#141d28;border-radius:16px;box-shadow:0 0 0 1px #263344}video,img{display:block;width:100%;height:auto}video{aspect-ratio:1;background:black}section{padding:22px}a{color:#94ceff;text-underline-offset:4px;margin-right:18px;font-weight:600}section p{min-height:68px}figure{margin:24px 0 36px;border-top:1px solid #364453}figcaption{margin:16px 0;color:#c7ced8}figcaption small{margin-right:16px}figure a{display:block;margin:0}
.row{display:grid;grid-template-columns:90px 1fr 45px;gap:15px;align-items:center;font-weight:600;margin:6px 0}
.bar{background:#233143;border-radius:3px;overflow:hidden}.bar i{display:block;background:#82c8ff;height:10px}
input{appearance:none;max-width:100%;font:inherit;border-radius:8px;color:inherit;background:#141d28;border:1px solid #496180;padding:11px 16px;margin:18px 10px 0 0}
output{font-size:14px;color:#c7ced8}figcaption small{display:inline-block}
.playback:not([hidden]){display:flex;align-items:center;gap:8px;background:#101721;padding:6px 12px}
.playback button{color:#c2e3ff;border:0;background:transparent;font:inherit;font-size:14px;font-weight:650;min-height:42px;padding:4px;cursor:pointer}
.playback input{appearance:auto;min-width:0;flex:1;margin:0;padding:0;accent-color:#94ceff;cursor:pointer}
video{cursor:pointer}
</style><body><small>iPhones LA &nbsp; / &nbsp; Private review</small><h1>Four camera moves</h1>
<p>Play with sound. Each eight-second film includes the shop offer. The photo is a frame from the finished video.</p>
<a href="#proofs">Jump to the 48 casting proofs ↓</a><main>${films.join("")}</main>
<h2 id="proofs">Everyday casting</h2><p>These are separate shop proofs from the standard engine. Each strip shows three moments from one ad. This review has no effect on ratings or scheduled posts.</p>
<p>${total} phone placements across ${shots.filter((s) => !s.file).length} ads. Pairs count twice.</p>
${distribution}
<input type="search" id="filter" aria-label="Filter proofs" placeholder="Model, finish or ad code"><output id="count" aria-live="polite">48 proofs</output>
${plates.join("")}
<script>
const filter=document.querySelector('#filter'), figures=[...document.querySelectorAll('figure')];
filter.addEventListener('input',()=>{
 const q=filter.value.trim().toLowerCase();
 for(const f of figures)f.hidden=!f.textContent.toLowerCase().includes(q);
 const n=figures.filter(f=>!f.hidden).length;
 document.querySelector('#count').textContent=n+(n===1?' proof':' proofs');
});
</script>
<script>
// Native transport bars cover the phone number on square posters.
for(const film of document.querySelectorAll('video')){
 const bar=film.nextElementSibling, [toggle,mute,expand]=bar.querySelectorAll('button'), scrub=bar.querySelector('input');
 const native=()=>{film.controls=true;bar.hidden=true};
 film.controls=false;bar.hidden=false;
 toggle.onclick=()=>film.paused?film.play().catch(native):film.pause();
 film.onclick=()=>{if(!film.controls)toggle.click()};
 film.onplay=()=>{
   for(const v of document.querySelectorAll('video'))if(v!==film)v.pause();
   toggle.textContent='Pause';
 };
 film.onpause=()=>toggle.textContent=film.ended?'Replay':'Play';
 film.ontimeupdate=()=>scrub.value=film.currentTime;
 scrub.oninput=()=>film.currentTime=+scrub.value;
 mute.onclick=()=>film.muted=!film.muted;
 film.onvolumechange=()=>mute.textContent=film.muted?'Unmute':'Mute';
 expand.hidden=!film.requestFullscreen&&!film.webkitEnterFullscreen;
 expand.onclick=()=>{
   if(film.requestFullscreen)film.requestFullscreen().catch(native);
   else film.webkitEnterFullscreen();
 };
 film.onfullscreenchange=()=>film.controls=document.fullscreenElement===film;
}
</script></body></html>`,
);
