import {blackTie, loadCinemaFonts} from "./black-tie.js";
import {sampleBuffer} from "../music.js";
import {originalKey} from "./music.js";
import {exportMp4, canEncode} from "../export.js";
import {contactError} from "../shop-offer.js";
import {campaign} from "./campaign.js";
import {contrastOf, canvas as surface} from "../engine.js";
import {rgbToHex} from "../colour-science.js";

const $ = s => document.getElementById("bt-"+s);
const url = name => new URL(name,import.meta.url).href;
const dialog = $("studio"), canvas = $("canvas");
const preview = document.createElement("video");
preview.playsInline = true;
preview.preload = "auto";
const read = () => Object.fromEntries(["shop","city","number"].map(k=>[k,$(k).value.trim()]));
const vertical = () => $("aspect").value === "story";
const status = text => { $("status").textContent = text; };
let assets, session, raf, busy = false;

function wait(video,event) {
  return new Promise((resolve,reject)=>{
    const done = e => {
      clearTimeout(timer);
      video.removeEventListener(event,done);
      video.removeEventListener("error",done);
      if(e?.type===event) resolve();
      else reject(Error("The film couldn’t load. Check the connection and try again."));
    };
    const timer = setTimeout(done,30000);
    video.addEventListener(event,done);
    video.addEventListener("error",done);
  });
}
function paint() {
  if (!dialog.open || preview.readyState<2) return;
  $("guides-row").hidden = !vertical();
  if (!preview.seeking) $("time").value = preview.currentTime;
  const dims = vertical() ? [405,720] : [720,720];
  if (canvas.width!==dims[0]) [canvas.width,canvas.height]=dims;
  const ctx = canvas.getContext("2d");
  const data = read();
  for (const k of Object.keys(data)) if (!data[k]) data[k] = $(k).placeholder;
  blackTie(ctx,preview,Math.min(191,Math.floor(preview.currentTime*24)),data);
  if (vertical() && $("guides").checked) {
    // A composition aid. Never sent to the encoder.
    ctx.save();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    ctx.setLineDash([5,4]);
    ctx.strokeRect(21,83,338,498);
    ctx.restore();
  }
  if (session.marks()) session.drawMarks(ctx,canvas.width,canvas.height);
}
function animate() {
  paint();
  if (dialog.open && !preview.paused) raf = requestAnimationFrame(animate);
}
function update() {
  cancelAnimationFrame(raf);
  $("play").textContent = preview.ended ? "Replay" : preview.paused ? "Play" : "Pause";
  animate();
}
preview.onplay = preview.onpause = preview.onended = update;
preview.onseeked = paint;
function seek(t) {
  if (busy || preview.readyState < 1) return;
  preview.pause();
  preview.currentTime = t;
}
$("time").oninput = e => seek(+e.target.value);
dialog.querySelectorAll("[data-time]").forEach(b=>b.onclick=()=>seek(+b.dataset.time));
$("play").onclick = () => {
  if (!preview.paused) return preview.pause();
  preview.muted = !$("sound").checked;
  preview.play().catch(()=>status("Tap Play to try again."));
};
$("sound").onchange = () => { preview.muted = !$("sound").checked; };
$("options").oninput = paint;
$("close").onclick = () => dialog.close();
dialog.oncancel = e => { if(busy) e.preventDefault(); };
dialog.onclose = () => { preview.pause(); cancelAnimationFrame(raf); };

export async function openCinema(options) {
  if (busy) return;
  session = options;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  for (const key of ["shop","city","number"]) $(key).value = options.words[key] || "";
  $("aspect").value = options.story ? "story" : "square";
  $("play").disabled = $("make").disabled = true;
  status("Loading Black tie…");
  try {
    if (!assets) {
      const loaded = wait(preview,"loadeddata");
      preview.src = url("gold-preview.mp4");
      assets = Promise.all([loaded,loadCinemaFonts()]);
    }
    await assets;
    if (!dialog.open) return;
    $("guides").checked = false;
    $("guides-row").hidden = !vertical();
    preview.muted = true;
    $("sound").checked = true;
    preview.currentTime = 0;
    $("play").disabled = $("make").disabled = false;
    status("Preview with Play. This cut uses its own lettering, product and music.");
    update();
  } catch(e) { assets = null; status(e.message); }
}

function validate(words) {
  if (!words.shop || !words.city) return "Enter your business name and city.";
  if ([words.shop,words.city].some(s=>s.length>20 || /[<>]|https?:|www\./i.test(s)))
    return "Use up to 20 characters each for the business and city. Leave out websites.";
  if (!/^[+() .0-9-]{7,22}$/.test(words.number) || !/^\d{7,15}$/.test(words.number.replace(/\D/g,"")))
    return "Enter the complete phone number for texts.";
  return contactError({biz:words.shop,marketplace:"offerup",number_label:"TEXT US",number:words.number});
}

// Read the same lettering over real frames from every shot before encoding.
// Closed captions and controls are absent from the canvas used for the file.
async function measure(ad,plate,words) {
  const ctx = surface(ad.W,ad.H).getContext("2d",{willReadFrequently:true});
  const scale = ad.H/2048;
  const fixes = new Set();
  for (const i of [0,26,47,48,79,80,111,112,150,191]) {
    await ad.prepareFrame(i/24);
    const lines = [];
    blackTie(ctx,plate,i,words,({text,x,y,w,h,ink,small})=>{
      if (x-w/2 < 32 || (x+w/2)*scale > ad.W-32*scale || y-h/2 < 32 || y+h/2>2016 ||
          h < (small ? 21 : 56) || lines.some(l=>Math.abs(l.y-y)<(l.h+h)/2 && Math.abs(l.x-x)<(l.w+w)/2))
        fixes.add("Shorten the shop, city or number so the lettering fits.");
      lines.push({x,y,w,h});
      const row = ctx.getImageData(Math.floor((x-w/2)*scale),Math.floor(y*scale),Math.ceil(w*scale),1).data;
      let n=0, clear=0;
      for (let j=0;j<row.length;j+=16) {
        const ratio = contrastOf(ink,rgbToHex([row[j],row[j+1],row[j+2]]));
        if (ratio >= (small ? 4.5 : 3)) clear++;
        n++;
      }
      if (clear < n*.85) fixes.add("The line “"+text+"” is hard to read against the phone. Try the other format.");
    });
  }
  return {block:true,findings:[...fixes].map(say=>({level:"fix",say}))};
}

async function encode(words,portrait,master,sound,gate) {
  const [W,H] = portrait ? (master ? [1152,2048] : [1080,1920]) : (master ? [2048,2048] : [1080,1080]);
  if ((gate.maxPx && Math.max(W,H)>gate.maxPx) || !await canEncode(W,H))
    throw Error("That size isn’t available for this account or browser. Try Standard in Chrome.");
  const plate = document.createElement("video");
  plate.playsInline = plate.muted = true;
  plate.preload = "auto";
  try {
    const loaded = wait(plate,"loadeddata");
    plate.src = url("gold.mp4");
    const [,audioBuf] = await Promise.all([loaded,sound ? sampleBuffer(originalKey(8)) : null]);
    if (sound && audioBuf?.numberOfChannels!==2) throw Error("After Hours couldn’t load. Try again or choose no music.");
    let index = 0;
    const ad = {
      W,H,st:{duration:8},
      async prepareFrame(t) {
        index = Math.round(t*24);
        const ready = wait(plate,"seeked");
        plate.currentTime = (index+.4)/24;
        await ready;
      },
      frame(ctx) {
        blackTie(ctx,plate,index,words);
        if (gate.watermark) session.drawMarks(ctx,ctx.canvas.width,ctx.canvas.height);
      }
    };
    status("Checking text size, margins and contrast…");
    if (!await session.preflightGate(ad.st,[W,H],()=>measure(ad,plate,words))) return;
    const out = await exportMp4(ad,(p,s)=>status(s+" · "+Math.round(100*p)+"%"),{fps:24,audioBuf});
    if (sound && !out.audio) throw Error("This browser couldn’t include the score. Try another browser or turn off music.");
    status("Choosing a matching photo…");
    const {name,photo} = await VideoStill.pair(out.blob,{windows:[[5.65,7.88]],maxPx:gate.maxPx});
    const listing = [
      "We buy iPhones in "+words.city+".",
      "Used, broken or sealed? Text "+words.shop+" at "+words.number+" for a quote."
    ].join("\n");
    const file = await campaign({name,photo,blob:out.blob,listing,music:sound ? "After Hours · WeBuy.AD" : "No music."});
    if (!await gate.count()) { dialog.close(); return; }
    const save = () => session.save(file,name.slice(0,-4)+".zip");
    $("again").onclick = save;
    $("again").hidden = false;
    save();
    status("Campaign ready · "+W+" × "+H+" · MP4, photo, caption and posting notes. Nothing posted.");
  } finally {
    plate.removeAttribute("src");
    plate.load();
  }
}

$("make").onclick = async () => {
  if (busy) return;
  const words = read(), problem = validate(words);
  if (problem) { status(problem); return; }
  preview.pause();
  busy = true;
  $("options").disabled = $("close").disabled = true;
  dialog.querySelector(".bt-monitor").inert = true;
  try {
    status("Checking download…");
    const retry = () => { if (!dialog.open) dialog.showModal(); $("make").click(); };
    const gate = await session.gate(retry);
    if (!gate) { dialog.close(); return; }
    status("Loading the 2K render…");
    await encode(words,vertical(),$("size").value==="master",$("sound").checked,gate);
  } catch(e) {
    status((e.message || "Couldn’t save this campaign.")+" Try again.");
  } finally {
    busy = false;
    $("options").disabled = $("close").disabled = false;
    dialog.querySelector(".bt-monitor").inert = false;
  }
};
