// Offline campaign review. Everything is relative so the folder can move.
import {readFileSync, writeFileSync, copyFileSync, mkdirSync} from "node:fs";
import {join} from "node:path";
import {execFileSync} from "node:child_process";

const [frames,dir,brief] = process.argv.slice(2);
const {shop,city,number} = JSON.parse(readFileSync(brief));
const profiles = JSON.parse(readFileSync(new URL("./iphones.json",import.meta.url)));
const write = (file,text) => writeFileSync(join(dir,file),text+"\n");
write("Caption.txt", `We buy iPhones in ${city}.

Used, broken or sealed? Text ${shop} at ${number} for a quote. Include the model, storage and condition.`);
write("Posting notes.txt", `Private draft for review. No ad has been posted.

Use Black-Tie-2K.mp4 for a square feed post. Pair it with Black-Tie-2K.jpg.
Use Black-Tie-Vertical.mp4 for a story or reel. Check the platform preview with the caption, controls and text margins visible. Its paired photo is Black-Tie-Vertical.jpg.

Verify the contact and the offer in the closing shot before posting. Both photos come from their matching film at 6.25 seconds. The clean camera studies are for review only.

Both films already include After Hours. The Music folder contains the 48 kHz stereo master and five aligned stems. Start each stem at zero. Use either the master or all five stems. The final hit is on Ending. The recording uses electric piano, piano, upright bass, vibraphone and percussion samples from the Versilian Community Sample Library (CC0) with original sequencing and synthesized low end.`);
const shots = [["Lenses","26","0"],["Controls","62","2"],["Turn","96","3.34"],["Offer","150","6.25"]];
mkdirSync(join(dir,"Camera"),{recursive:true});
for (const [name,f] of shots)
  copyFileSync(join(frames,f.padStart(4,"0")+".jpg"), join(dir,"Camera",name+".jpg"));
for (const cut of ["2K","Vertical"]) {
  const file = join(dir,"Black-Tie-"+cut);
  execFileSync("ffmpeg",["-v","error","-y","-ss","6.25","-i",file+".mp4","-frames:v","1","-q:v","1",file+".jpg"]);
}
const models = Object.entries(profiles).map(([key,p])=>{
  const label = key.slice(7).replace("-pro"," Pro"+(key==="iphone-11-pro"?"":" Max")).replace("air","Air");
  const H=p.height, w=p.width, l=50-w/2, top=167-H;
  const lenses = p.lenses.map(([x,z])=>`<g transform="translate(${50+x} ${167-z})"><circle r="5.65" fill="#0d1014" stroke="#e8cea6" stroke-width=".8"/><circle r="2.7" fill="#2b3641"/><circle cx="-.9" cy="-1" r=".65" fill="white"/></g>`).join("");
  const buttons = p.upperRight.map((z,i)=>`<rect x="${50+w/2}" y="${167-z-(i===2?2.5:5)}" width="1.6" height="${i===2?5:10}" rx=".7" fill="#eed19d"/>`).join("");
  return `<details class="model"><summary><svg aria-hidden="true" viewBox="0 0 100 174"><rect x="${l}" y="${top}" width="${w}" height="${H}" rx="11" fill="#24221f" stroke="#a49174" stroke-width="1"/>${buttons}${lenses}</svg><b>${label}</b><small>${p.composition}</small></summary>
    <p>${w} × ${H} mm</p><p>Lens centres<br>${p.lenses.map(([x,z])=>x+" / "+z).join("<br>")}</p>
    <p>Controls<br>${p.upperRight.join(" · ")}</p><p>Rear ${p.rear}</p></details>`;
}).join("");
write("Review.html",`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Black tie · Camera study</title>
<style>
*{box-sizing:border-box}body{background:#0e0d0b;color:#fff7eb;max-width:1240px;margin:auto;padding:4vw;font:16px/1.55 -apple-system,system-ui,sans-serif}
header,.row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
header{border-bottom:1px solid #534836;padding-bottom:18px}
small,header{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#ebce9f;font-weight:600}
section{margin:36px 0}h1,h2{font:normal clamp(41px,6vw,82px)/1 Georgia;margin:14px 0 24px;letter-spacing:-.04em}h2{font-size:clamp(28px,4vw,50px)}p{color:#d2ccc0;max-width:70ch}
main{display:grid;grid-template-columns:1.3fr 1fr;gap:5%;align-items:center;margin:42px auto 62px}video{width:100%;max-height:73vh;border-radius:8px;background:#070605;aspect-ratio:1/1}
button,a{font:inherit;color:#ffe6b9}button{padding:9px 14px;border-radius:24px;background:none;border:1px solid #6b604d;cursor:pointer}button[aria-pressed=true]{background:#f3dbb3;color:#19120c}
nav{display:flex;gap:8px;flex-wrap:wrap}.cuts{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:24px 0}.cuts img{width:100%;border-radius:6px;display:block;margin-bottom:6px}.cuts button{padding:0;font-size:13px;border:none;text-align:left}
.atlas{display:grid;grid-template-columns:repeat(6,1fr);gap:17px;align-items:start}
.model{min-width:0;text-align:center;font-size:13px}.model svg{display:block;margin:0 auto;width:82%;max-height:176px}.model small{display:block;font-size:10px}
summary{cursor:pointer}section{border-top:1px solid #534836;padding:35px 0}
@media(max-width:850px){main{display:block;margin:20px 0}video{margin-bottom:25px}.atlas{grid-template-columns:repeat(3,1fr)}.model{font-size:12px}}
</style>
<header><span>WeBuy.AD &nbsp; / &nbsp; Studio</span><span>Private review &nbsp; · &nbsp; 01</span></header>
<main><video controls playsinline src="Black-Tie-2K.mp4" poster="Black-Tie-2K.jpg"></video><div>
<small>Blender Cycles &nbsp; · &nbsp; Gold iPhone 14 Pro Max</small>
<h1>Black tie</h1><nav><button aria-pressed="true" data-cut="2K">Square</button><button aria-pressed="false" data-cut="Vertical">Story</button></nav>
<p id="size">2048 × 2048 &nbsp; / &nbsp; 24 fps &nbsp; / &nbsp; 8 seconds</p>
<div class="cuts">${shots.map(([name,,t])=>`<button data-t="${t}"><img alt="" src="Camera/${name}.jpg">${name}</button>`).join("")}</div>
<p>Choose a shot to cue the film. Listen for the last chord of <a href="Music/After Hours.wav">After Hours</a> under the number.</p>
<nav><a href="Black-Tie-2K.jpg" id="photo">Matching photo</a> · <a href="Caption.txt">Caption</a> · <a href="Posting notes.txt">Posting notes</a></nav>
</div></main>
<section><small>01 &nbsp; / &nbsp; Camera studies</small><h2>Light on gold</h2><p>Open any still at full resolution. The shell, camera collars and switches come from the supplied model. New optical layers inside the lenses catch the moving strip lights.</p>
<div class="cuts">${shots.map(([name])=>`<a href="Camera/${name}.jpg"><img alt="" src="Camera/${name}.jpg">${name}</a>`).join("")}</div></section>
<section><small>02 &nbsp; / &nbsp; Product library</small><h2>18 rear views</h2>
<p>Follow the two lenses from the vertical pair on 12 to the diagonal pair on 13 through 15 and back to vertical on 16. On the Pro models, the triangular arrangement stays recognizable as the lens spacing changes.</p>
<p>Select a model to see the measurements. Each lens is located horizontally from the centre and vertically from the foot. All values are in millimetres on the supplied meshes. The outlines, lens diameters and side bars are schematic. The larger body is shown for files with two Pro sizes.</p>
<div class="atlas">${models}</div></section>
<script>
const v=document.querySelector("video");
for(const b of document.querySelectorAll("[data-cut]"))b.onclick=()=>{
  const t=v.currentTime,playing=!v.paused,cut=b.dataset.cut;
  for(const a of document.querySelectorAll("[data-cut]"))a.setAttribute("aria-pressed",a===b);
  v.poster=document.getElementById("photo").href="Black-Tie-"+cut+".jpg";
  v.src="Black-Tie-"+cut+".mp4";
  document.getElementById("size").textContent=(cut==="2K"?"2048":"1152")+" × 2048   /   24 fps   /   8 seconds";
  v.currentTime=t;
  if(playing)v.play();
};
for(const b of document.querySelectorAll("[data-t]"))b.onclick=()=>{v.pause();v.currentTime=+b.dataset.t;};
</script></html>`);
