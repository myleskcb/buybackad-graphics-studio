import {android, androidModel, androidForPicture, angleURL} from "./android.js";
import {captured, inventory as models, byId, allDevices, film, orbit, swatch, family, products, modelTitle, finishTitle, catalogId, cinemaId} from "./models.js";
import {blackTie, loadCinemaFonts} from "./black-tie.js";
import {prepareLook,applyLook,loadImage,choices,sets} from "./displays.js";
import {sampleBuffer} from "../music.js";
import {originalKey} from "./music.js";
import {exportMp4, canEncode} from "../export.js";
import {contactError} from "../shop-offer.js";
import {campaign} from "./campaign.js";
import {turnCenters} from "../turn-centers.js";
import {contrastOf, canvas as surface, turn3dModels} from "../engine.js";
import {rgbToHex} from "../colour-science.js";

const $ = s => document.getElementById("bt-"+s);
const url = name => {
  const src = new URL(name, import.meta.url);
  if (/^films\/1[234]-(?!pro-)[^/]+\.mp4$/.test(name)) {
    src.searchParams.set("v", "20270101grille");
  } else if (/^films\/(?:iphone-)?(?:16(?:-plus)?|17)-(?:black|teal|white)(?:-preview)?\.mp4$/.test(name)) {
    src.searchParams.set("v", "20261228b");
  }
  return src.href;
};
const dialog = $("studio"), canvas = $("canvas");
let preview, fonts;
const read = () => ({
  product:products[family(device)],
  ...Object.fromEntries(["shop","city","number"].map(k=>[k,$(k).value.trim()]))
});
const vertical = () => $("aspect").value === "story";
const status = text => { $("status").textContent = text; };
let session, raf, busy = false;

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
  // A new film may decode its first frame while a screen is loading.
  // Keep the selected shot until the replacement film has sought to it.
  if (!dialog.open || $("play").disabled || preview.readyState<2) return;
  $("guides-row").hidden = !vertical();
  if (!preview.seeking) $("time").value = preview.currentTime;
  const dims = vertical() ? [405,720] : [720,720];
  if (canvas.width!==dims[0]) [canvas.width,canvas.height]=dims;
  const ctx = canvas.getContext("2d");
  const data = read();
  for (const k of Object.keys(data)) if (!data[k]) data[k] = $(k).placeholder;
  const index=Math.min(191,Math.floor(preview.currentTime*24));
  let plate=preview;
  try { plate=applyLook(preview,index,look); }
  catch(e) { status(e.message); $("make").disabled=true; }
  blackTie(ctx,plate,index,data);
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
function revealShot() {
  if (matchMedia("(max-width:685px)").matches) dialog.scrollTop = 0;
}
function seek(t) {
  if (busy || $("play").disabled) return;
  inspect(false);
  revealShot();
  preview.pause();
  $("time").value=t;
  preview.currentTime = t;
}
$("time").oninput = e => seek(+e.target.value);
dialog.querySelectorAll("[data-time]").forEach(b=>b.onclick=()=>seek(+b.dataset.time));
$("play").onclick = () => {
  inspect(false);
  revealShot();
  if (!preview.paused) return preview.pause();
  preview.muted = !$("sound").checked;
  preview.play().catch(()=>status("Tap Play to try again."));
};
$("sound").onchange = () => { preview.muted = !$("sound").checked; };
$("options").oninput = e => {
  if(["bt-aspect","bt-shop","bt-city","bt-number","bt-guides"].includes(e.target.id)) paint();
};
$("close").onclick = () => dialog.close();
dialog.oncancel = e => { if(busy) e.preventDefault(); };
dialog.onclose = () => {
  preview.pause();
  cancelAnimationFrame(raf);
};

let device, inspecting = false, dragging, wanted = 0;
const angle = $("angle"), turn = $("turn");
for (const [key,label] of Object.entries(products)) {
  const group = document.createElement("optgroup");
  group.label = label;
  for (const model in models) if (family(model)===key) group.append(new Option(modelTitle(model),model));
  $("model").append(group);
}

let look, revision=0;
for(const [title,entries] of choices){
  const group=document.createElement("optgroup");
  group.label=title;
  for(const [id,name] of entries) group.append(new Option(name,id));
  $("wall").append(group);
}
for(const [key,name] of sets) $("set").append(new Option(name,key));

async function readLogo(file) {
  const error=Error("Choose a PNG up to 8 MB and 4096 × 4096 pixels.");
  if(!file || file.size>8*1024*1024 || file.size<24) throw error;
  const header=new DataView(await file.slice(0,24).arrayBuffer());
  if(header.getUint32(0)!==0x89504e47 || header.getUint32(4)!==0x0d0a1a0a ||
     header.getUint32(16)>4096 || header.getUint32(20)>4096) throw error;
  const src=URL.createObjectURL(file);
  try { return await loadImage(src); }
  catch { throw error; }
  finally { URL.revokeObjectURL(src); }
}

// The iPad turn starts on the back. Phone and MacBook turns start on the screen.
function orient(back) {
  angle.value=(family(device)==="ipad")===back?345:165;
}

// Only the last complete selection can reach the encoder. File bytes stay local.
async function changeLook(focus) {
  const token=++revision, id=device, mac=family(id)==="mac";
  $("make").disabled=true;
  $("again").hidden=true;
  const show=$("show-logo").checked;
  $("png-row").hidden=!show;
  const file=$("png").files[0];
  if(!mac && focus==="screen") $("face").value="front";
  const front=!mac && $("face").value==="front";
  const settings={front, hide:!$("hide-logo").disabled && $("hide-logo").checked, wall:$("wall").value,
    set:$("set").value};
  try {
    if(show && file) settings.logo=await readLogo(file);
    const next=await prepareLook(id,settings);
    if (token!==revision || !dialog.open) return;
    look=next;
    turn.dataset.set=settings.set;
    if(show && !file){
      status("Choose your PNG or turn off Show my PNG.");
      if(focus) $("png").focus();
      return;
    }
    if(focus==="face" || focus==="screen") orient(!mac && !front);
    if(focus && inspecting){
      if(focus==="logo") orient(true);
      revealShot();
    } else if(focus && !$("play").disabled) {
      const lid=mac && focus==="logo";
      seek(lid?4:preview.currentTime>=112/24?preview.currentTime:6.25);
    }
    if(inspecting) spin();
    paint();
    $("make").disabled=$("play").disabled;
    if(focus==="logo" && mac) status(settings.hide?"Lid logo hidden. The screen logo is independent.":"The original lid logo is visible.");
    else if(focus==="logo" && front) status("The device logo is on the back. Turn the device in 360° to check it.");
    else if(focus) status("Screen choices appear on the display in the closing shot and 360° view.");
  } catch(e) {
    if (token!==revision) return;
    look=null;
    status(e.message || "Couldn’t load this screen. Choose another wallpaper.");
  }
}
$("face").onchange=()=>changeLook("face");
$("set").onchange=()=>changeLook("set");
$("wall").onchange=()=>changeLook("screen");
$("hide-logo").onchange=()=>changeLook("logo");
$("show-logo").onchange=()=>changeLook("screen");
$("png").onchange=()=>changeLook("screen");

function showTurn(source, centers, i) {
  const view=$("view");
  let result=source;
  try { result=applyLook(source,150,look,+angle.value); }
  catch(e) { status(e.message); }
  const composite=result!==source || !!centers;
  turn.classList.toggle("composite",composite);
  view.hidden=!composite;
  if(!composite) return;
  if(view.width!==result.width || view.height!==result.height) {
    view.width=result.width;
    view.height=result.height;
  }
  const ctx=view.getContext("2d");
  ctx.clearRect(0,0,view.width,view.height);
  ctx.drawImage(result,(centers?.[i*2] || 0)/2,(centers?.[i*2+1] || 0)/2);
}

// The tablet and notebook orbits are encoded at 24 fps with a keyframe
// every 4 views. While seeking, only keep the most recent drag position.
const reel = $("orbit");
function seekView() {
  if (!inspecting || reel.dataset.id!==device || reel.readyState<1 || reel.seeking) return;
  const t=(+angle.value/3+.25)/24;
  if (Math.abs(reel.currentTime-t)>.015) reel.currentTime=t;
  else if(reel.readyState>=2) showTurn(reel);
}
reel.onloadedmetadata = reel.onloadeddata = reel.onseeked = seekView;
reel.onerror = () => {
  if (inspecting && reel.dataset.id===device) status("This turn couldn’t load. The film still works.");
};

async function spin() {
  const request = ++wanted;
  const id = device;
  const mobile=androidModel(id);
  const portable = !mobile && family(id)!=="iphone";
  reel.hidden = !portable;
  $("phone").hidden = portable;
  if (portable) {
    if (reel.dataset.id!==id || reel.error) {
      reel.dataset.id=id;
      reel.src=url(orbit(id));
    } else seekView();
    return;
  }
  const frame = String(Number(angle.value)/3).padStart(3,"0");
  const key=catalogId(id);
  const phone = mobile ? {} : (await turn3dModels())[key];
  if (!inspecting || request!==wanted) return;
  if (!phone) { status("This turn is unavailable. The film still works."); return; }
  // Fetch the requested view only. Decoding all 120 angles of every colour
  // into the same tab can exhaust the memory of a phone.
  const img = new Image();
  img.src = mobile ? angleURL(id,frame) : url("../turn3d/"+key+"/"+frame+".webp?v="+phone.rev);
  try {
    await img.decode();
    if (inspecting && request===wanted) {
      $("phone").src=img.src;
      showTurn(img,turnCenters[phone.rev],Number(frame));
    }
  } catch {
    if (inspecting && request===wanted) status("This angle couldn’t load. Try another angle.");
  }
}
function inspect(on) {
  inspecting = on;
  $("inspect").setAttribute("aria-pressed",String(on));
  $("inspect").textContent = on ? "Film" : "360°";
  turn.hidden = angle.hidden = !on;
  canvas.hidden = $("time").hidden = on;
  if (on) {
    preview.pause();
    spin();
  } else {
    wanted++;
    paint();
  }
}
$("inspect").onclick = ()=>{inspect(!inspecting); revealShot();};
angle.oninput = spin;
turn.onpointerdown = e=>{
  turn.setPointerCapture(e.pointerId);
  dragging = {x:e.clientX, start:+angle.value};
};
turn.onlostpointercapture = ()=>{dragging=null;};
turn.onpointermove = e=>{
  if (!dragging || !turn.hasPointerCapture(e.pointerId)) return;
  const change = Math.round((e.clientX-dragging.x)*120/turn.clientWidth)*3;
  const value = ((dragging.start+change)%360+360)%360;
  if (+angle.value!==value) { angle.value=value; spin(); }
};
$("model").onchange = ()=>{
  const model = $("model").value;
  const finish = byId[device].color;
  choose(model+"-"+(models[model].includes(finish)?finish:models[model].at(/^1[456]-/.test(model)?-1:0)));
};

async function choose(id, time=+$("time").value) {
  const {model,color} = byId[id];
  const group = family(model);
  const changedFamily=!device || family(device)!==group;
  const label = modelTitle(model)+" in "+finishTitle(color,model);
  device = id;
  if(changedFamily) orient(group!=="mac" && $("face").value==="back");
  look=null;
  turn.classList.remove("composite");
  $("view").hidden=true;
  const mac=group==="mac";
  $("stage").classList.toggle("mac",mac);
  $("face").closest("label").hidden=mac;
  const hideLogo=$("hide-logo");
  hideLogo.closest("label").hidden=hideLogo.disabled=group==="iphone"||!!android[model];
  if(hideLogo.disabled)hideLogo.checked=false;
  $("hide-text").textContent=mac?"Hide lid logo":"Hide device logo";
  const picker=$("wall"),wall=picker.value;
  // Keep the device's own OS first after Match. Moving an optgroup can
  // change the selection, so preserve a manual choice across changes.
  const os=android[model]?"Studio screens":mac?"macOS":group==="ipad"?"iPadOS":"iOS";
  if(picker.children[1].label!==os){
    picker.insertBefore(picker.querySelector('optgroup[label="'+os+'"]'),picker.children[1]);
  }
  picker.value=wall;
  picker.options[0].textContent=android[model]?"Match finish · Studio":model==="tab-mini"?"iPad mini · Purple":"Match this device";
  revealShot();
  $("model").value = model;
  $("finish").textContent = finishTitle(color,model);
  $("swatches").replaceChildren(...models[model].map(name=>{
    const btn = document.createElement("button");
    btn.type = "button";
    btn.style.setProperty("--tint",swatch(model,name));
    btn.title = finishTitle(name,model);
    btn.setAttribute("aria-label",btn.title);
    btn.setAttribute("aria-pressed",String(name===color));
    btn.onclick = ()=>{
      if (name===color && preview.readyState>=2) return;
      choose(model+"-"+name);
      $("swatches").querySelector('[aria-pressed=true]').focus({preventScroll:true});
    };
    return btn;
  }));
  const shots = android[model]?["Lenses","Volume","Power"] : group==="mac" ? ["Keys","Ports","Lid"] :
    group==="ipad" ? ["Lens",model==="tab-mini"?"Edge":"Buttons","USB-C"] :
    [model==="iphone-air"?"Lens":"Lenses","Buttons",captured(id)?"Turn":/^(1[67]-|iphone-)/.test(model) ? "Camera Control" : color==="gold" ? "Turn" : "Side button"];
  ["first","second","side"].forEach((key,i)=>$(key).textContent=shots[i]);
  reel.setAttribute("aria-label",label);
  canvas.setAttribute("aria-label","Ad preview with "+label);
  $("phone").alt = label;
  $("phone").removeAttribute("src");
  if (inspecting) spin();
  $("play").disabled = $("make").disabled = true;
  $("again").hidden = true;
  $("again").onclick = null;
  status("Loading "+label+"…");
  cancelAnimationFrame(raf);
  if (preview) {
    preview.onplay=preview.onpause=preview.onended=preview.onseeked=null;
    preview.pause();
    preview.removeAttribute("src");
    preview.load();
  }
  const video = preview = document.createElement("video");
  const screenReady=changeLook();
  video.playsInline = video.muted = true;
  video.preload = "auto";
  canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);
  try {
    const loaded = wait(video,"loadeddata");
    video.src = url(film(id,true));
    await Promise.all([loaded,screenReady,fonts ||= loadCinemaFonts().catch(e=>{fonts=null; throw e;})]);
    if (!dialog.open || video!==preview) return;
    if (time) {
      const sought=wait(video,"seeked");
      video.currentTime=time;
      await sought;
    }
    if (!dialog.open || video!==preview) return;
    video.onplay = video.onpause = video.onended = update;
    video.onseeked = paint;
    $("play").disabled=false;
    if(look && (!$("show-logo").checked || $("png").files.length)){
      $("make").disabled=false;
      status("Choose a shot, then switch finishes to compare the same moment.");
    }
    update();
  } catch(e) { if (preview===video) status(e.message); }
}

export async function openCinema(options) {
  if (busy) return;
  session = options;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  for (const key of ["shop","city","number"]) $(key).value = options.words[key] || "";
  $("aspect").value = options.story ? "story" : "square";
  $("guides").checked = false;
  $("guides-row").hidden = !vertical();
  $("sound").checked = true;
  if (inspecting) inspect(false);
  $("face").value="back";
  device=null;
  $("wall").value="native";
  $("set").value="amber";
  $("png").value="";
  $("hide-logo").checked=$("show-logo").checked=false;
  const initial=androidForPicture(options.device) || cinemaId(options.device);
  const subject = options.subject==="android" ? (androidModel(initial)?family(initial):"pixel") : options.subject || (allDevices.includes(initial) && family(initial)) || "iphone";
  const selected = allDevices.includes(initial) && family(initial)===subject;
  await choose(selected ? initial : allDevices.find(id=>family(id)===subject) || allDevices[0],0);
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
    blackTie(ctx,applyLook(plate,i,words.look),i,words,({text,x,y,w,h,ink,small})=>{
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
      if (clear < n*.85) fixes.add("The line “"+text+"” is hard to read against the product. Try the other format.");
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
    plate.src = url(film(device));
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
        blackTie(ctx,applyLook(plate,index,words.look),index,words);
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
      "We buy "+words.product+" in "+words.city+".",
      "Used, broken or sealed? Text "+words.shop+" at "+words.number+" for a quote."
    ].join("\n");
    const product = $("model").selectedOptions[0].text+" · "+$("finish").textContent;
    const music = sound ? "After Hours · WeBuy.AD" : "No music.";
    const file = await campaign({name,photo,blob:out.blob,listing,music:product+"\n"+music});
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
  if (!look || look.id!==device) return;
  words.look=look;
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
