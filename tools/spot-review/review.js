"use strict";
const $ = id=>document.getElementById(id), key="ipla-commercial-review-ny27-v1";
const grades=["Good","Neutral","Bad"], families=["All","New Year","Hybrid","Christmas","Everyday"];
let votes={}, family="All", timer, playing=null;
const cards = () => Array.from(document.querySelectorAll("article")).filter(el=>el.style.display!=="none");
function stop() {
  const old=playing;
  playing=null;
  if(old) {old.pause();old.loop=true;}
  $("next").hidden=true;
  $("play").textContent="▶ Play selection";
}
async function show(card) {
  stop();
  if(!card)return;
  const v=card.querySelector("video");
  playing=v;
  v.loop=false;
  v.currentTime=0;
  card.scrollIntoView({block:"start"});
  $("next").hidden=false;
  $("play").textContent="■ Stop";
  try {await v.play();} catch {if(playing===v){stop();notice("Press play on the video to continue.");}}
}
function advance(){
  if(!playing)return;
  const list=cards(), pos=list.indexOf(playing.closest("article"));
  show(list[pos+1]);
}
$("next").onclick=advance;
$("play").onclick=()=>playing ? stop() : show(cards()[0]);
try { votes=JSON.parse(localStorage.getItem(key)||"{}"); } catch {}
function notice(text) {
  clearTimeout(timer); $("toast").textContent=text; $("toast").hidden=false;
  timer=setTimeout(()=>$("toast").hidden=true,4000);
}
function update(save) {
  if(save) try {localStorage.setItem(key,JSON.stringify(votes));}catch{notice("Browser storage unavailable. Export to keep your ratings.");}
  const list=spots.map(x=>votes[x.id]?.rating).filter(Boolean);
  $("score").textContent=list.length+" / "+spots.length+" reviewed";
  document.querySelector("progress").value=list.length;
  $("counts").textContent=grades.map(g=>list.filter(v=>v===g).length+" "+g).join(" · ");
}
function filter() {
  const value=$("status").value;
  for(const el of document.querySelectorAll("nav button")) el.ariaPressed=String(family===el.textContent);
  for(const s of spots){
    const card=$(s.id), match=(family==="All"||family===s.family) && (value==="All ratings"||value===(votes[s.id]?.rating||"Unrated"));
    card.style.display=match?"flex":"none";
    if(!match){
      if(card.contains(playing)) stop();
      card.querySelector("video").pause();
    }
  }
  $("play").disabled=!cards().length;
  $("empty").hidden=!!cards().length;
}
for(const label of families) {
  const el=document.createElement("button");el.textContent=label;el.onclick=()=>{family=label;filter();};
  document.querySelector("nav").append(el);
}
$("status").onchange=filter;
for (const s of spots) {
  const card=document.createElement("article");card.id=s.id;
  const vote=votes[s.id] ||= {rating:"",note:""};
  card.innerHTML='<video preload="none" playsinline loop></video><section><div class="tag"><b></b><span></span></div><div class="title"><h2></h2><button class="listen" type="button">▶ Play</button></div><p></p><p class="note"></p><div class="rate"></div><textarea rows="2" placeholder="Keep the opening, soften the hit…"></textarea><div class="files"></div></section>';
  const get=sel=>card.querySelector(sel);
  get("b").textContent=s.id.toUpperCase()+" / "+s.family.toUpperCase();
  get("span").textContent=s.day || "Review only";
  get("h2").textContent=s.name;
  get("p").textContent=s.idea;
  get(".note").textContent=s.track+"  ·  "+Math.round(s.tempo)+" BPM";
  const player=get("video");
  player.src=s.video;player.poster=s.poster;player.setAttribute("aria-label",s.name);
  const listen=get(".listen");
  listen.setAttribute("aria-label","Play or pause "+s.name);
  listen.onclick=()=>{ if(player.paused) player.play().catch(()=>notice("Could not open "+s.name)); else player.pause(); };
  player.onclick=()=>listen.click();
  player.onplay=()=>{
    if(playing && player!==playing)stop();
    document.querySelectorAll("video").forEach(v=>{if(v!==player)v.pause();});
    card.classList.add("playing");listen.textContent="Ⅱ Pause";
  };
  player.onpause=()=>{card.classList.remove("playing");listen.textContent="▶ Play";};
  player.onended=()=>{if(playing===player)advance();};
  for (const g of grades) {
    const b=document.createElement("button");b.textContent=g;b.ariaPressed=String(vote.rating===g);
    b.onclick=()=>{vote.rating=vote.rating===g?"":g;for(const btn of get(".rate").children)btn.ariaPressed=String(btn.textContent===vote.rating);update(true);filter();};
    get(".rate").append(b);
  }
  const ta=get("textarea");ta.value=vote.note;ta.setAttribute("aria-label","Notes for "+s.name);ta.oninput=()=>{vote.note=ta.value;update(true);};
  for(const [label,url] of [["MP4 ↓",s.video],["MATCHING JPG ↓",s.poster]]){
    const a=document.createElement("a");a.href=url;a.download=url.split("/").pop();a.textContent=label;get(".files").append(a);
  }
  $("grid").append(card);
}
function report() {return spots.map(s=>[s.id.toUpperCase(),s.name,votes[s.id].rating||"Unrated",votes[s.id].note.trim()].filter(Boolean).join(" — ")).join("\n");}
$("copy").onclick=async()=>{try {await navigator.clipboard.writeText(report());notice("Ratings copied");}catch{$("save").click();}};
$("save").onclick=()=>{
  const a=document.createElement("a");a.download="commercial-ratings.txt";a.href=URL.createObjectURL(new Blob([report()],{type:"text/plain"}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
update();filter();
