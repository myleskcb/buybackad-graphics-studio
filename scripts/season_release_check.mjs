// Run before releasing the queue. Uses the real Netlify handler with a local
// in-memory library, and reads the exact JPEG and H.264 files to be published.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {checkProducts} from "./shop_recipe.mjs";
import {shopCopy} from "../motion/shop-offer.js";
import rotation from "../netlify/lib/shop-rotation.mjs";
import {queue, MOVED} from "./season_queue.mjs";
import {releases} from "../netlify/lib/seasonal-feed.mjs";
import {adLibraryRoute, jpegSize} from "../netlify/lib/adlibrary.mjs";
import {holidayQueue} from "../netlify/lib/seasonal-feed.mjs";
import {NEW_YEAR,bursts,seasonOf} from "../motion/season.js";
import {calendarLook,winter,ledge} from "../motion/seasonal-art.js";
import {TRACKS} from "../motion/tracks.js";
import {scoreStyle} from "../motion/direction.js";
const origin="https://webuy.ad", digest=b=>createHash("sha256").update(b).digest("hex");
const dir="assets/offerup-ny27/";
const extract=(file,n)=>execFileSync("ffmpeg",["-v","error","-i",file,
  "-vf","select=eq(n\\,"+n+")","-frames:v","1","-q:v","1","-f","image2pipe","-vcodec","mjpeg","-"]);
const pixels=jpg=>execFileSync("ffmpeg",["-v","error","-f","image2pipe","-vcodec","mjpeg","-i","-",
  "-f","rawvideo","-pix_fmt","yuvj420p","-"],{input:jpg,maxBuffer:8e6});
const apart=(a,b)=>{let most=0;for(let i=0;i<a.length;i++)most=Math.max(most,Math.abs(a[i]-b[i]));return most;};
assert.equal(releases.length,24);
assert.equal(new Set(releases.map(x=>x.pair_id)).size,24);
assert.equal(NEW_YEAR.filter(v=>v.winter).length,4);
const all=[...releases,...rotation];
assert.equal(new Set(all.map(x=>x.pair_id)).size,queue.length);
assert.equal(rotation.length,25);
const year = releases.filter(r=>r.date >= "20261225");
assert.equal(year.length,16);
assert.equal(new Set(year.filter(r=>r.season==="new_year").map(r=>r.date)).size,10);
assert.equal(new Set(year.filter(r=>r.stage_background).map(r=>r.stage_background)).size,5);
assert.equal(year.filter(r=>r.season==="off").length,4);
assert.equal(rotation.filter(r=>r.stage_background).length,2);
assert.equal(rotation.filter(r=>r.season==="off").length,2);
for (const id of ["y159","y167"]) {
  const row = rotation.find(r=>r.id===id);
  assert.equal(row.season,"off");
  assert.deepEqual(row.products,rotation.find(r=>r.id==="x"+id.slice(1)).products);
}
for(const row of all) {
  const {date,id,pair_id,image,video,frame}=row;
  const recipe=queue.find(x=>x.id===id);
  checkProducts(row,recipe);
  assert.equal(row.stage,recipe.key);
  assert.equal(row.date,recipe.date);
  assert.equal(row.stage_background,recipe.stage_background);
  assert.equal(row.layout,recipe.layout);
  assert.equal(row.texts[2],recipe.points);
  assert.equal(row.house,recipe.house);
  assert.equal(row.season,recipe.season);
  assert.equal(row.track,recipe.track);
  assert.equal(row.texts[0],recipe.headline);
  assert.equal(row.texts[1],recipe.line);
  assert.equal(row.texts[5],"IPHONES LA");
  assert.equal(row.texts[6],"LONG BEACH");
  if (!date) assert.match(id,/^[xy]1[56]\d$/);
  else if (date<"20261225") {
    assert.match(id,/^xm0[1-8]$/);
    assert.equal(row.season,"christmas");
  } else assert(NEW_YEAR.some(v=>v.id===id));
  assert.equal(image.filename,pair_id+".jpg"); assert.equal(video.filename,pair_id+".mp4");
  assert.equal(pair_id,"webuy-"+(date?"ny"+date+"-":"")+image.digest.slice(0,12)+"-"+video.digest.slice(0,12));
  for(const media of [image,video]) {
    const buf=fs.readFileSync(dir+media.filename);
    assert.equal(digest(buf),media.digest);assert.equal(buf.length,media.bytes);
    assert(media.bytes<20*1024*1024);
    if(process.argv.includes("--live")){
      const res=await fetch(origin+"/"+dir+media.filename);
      assert.equal(res.status,200,media.filename);assert.equal(digest(Buffer.from(await res.arrayBuffer())),media.digest);
    }
  }
  assert.equal(jpegSize(fs.readFileSync(dir+image.filename)).w,1080);
  const streams=JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-of","json",dir+video.filename])).streams;
  const v=streams.find(s=>s.codec_type==="video"), a=streams.find(s=>s.codec_type==="audio");
  assert.equal(v.codec_name,"h264");assert.equal(a.codec_name,"aac");assert.equal(a.channels,2);
  assert.equal(v.width,1080);assert.equal(v.height,1080);assert.equal(+v.nb_frames,240);
  assert(row.products.length>0 && shopCopy(row.texts),id+" shop contact or offer");
  assert(frame>90 && frame<=216);
  // Re-encode the precise frame with the release JPEG settings. On the
  // computer that made the pair the complete file, including every pixel, is identical.
  // Another one's FFmpeg rounds differently (Mac against Linux, all 49 pairs, 2026-12-26: at most 11 of
  // 255 at any pixel, where the frames beside it are 58 or more away). There the photo must be this frame
  // and neither one beside it. A changed or stale file has already failed its digest above.
  const extracted=extract(dir+video.filename,frame);
  let match="identical JPEG";
  if(digest(extracted)!==image.digest){
    const photo=pixels(fs.readFileSync(dir+image.filename)), off=apart(photo,pixels(extracted));
    const beside=[frame-1,frame+1].map(n=>apart(photo,pixels(extract(dir+video.filename,n))));
    assert(photo.length===1080*1080*1.5 && off<=16 && Math.min(...beside)>=40,id+" does not match its encoded frame "+[off,...beside]);
    match="the same frame, made with another FFmpeg ("+off+" of 255 at most, beside it "+beside.join(" and ")+")";
  }
  console.log(id,date,frame,match);
}
for(const x of ["Holiday sale","Happy holidays","Feliz Navidad","Christmas cash"]) assert.equal(seasonOf({headline:x}),"christmas");
assert.equal(seasonOf({headline:"Christmas",season:"off"}),"off");
for(const v of NEW_YEAR){
  const st=scoreStyle({season:"new_year",festive:v.id,seed:2027,track:"km_werq",duration:8});
  assert.match(st.track,/^nye_/);assert.equal(st.melody,"auld_lang_syne");
  for(const e of bursts({st,tl:{hit:1}})) assert(Math.abs((e.t-1)*st.bpm/240-Math.round((e.t-1)*st.bpm/240))<1e-6);
}
// Fixed LA midnight, actual Thanksgiving per year, and everyday hooks.
const idea = iso=>calendarLook(Date.parse(iso),0);
assert.equal(idea("2027-07-01T18:00Z").line,"EXTRA SUMMER CASH");
assert.equal(idea("2027-03-12T18:00Z").icon,"bloom");
assert.equal(idea("2027-09-19T18:00Z").icon,"leaf");
assert.equal(idea("2026-11-26T23:00Z").line,"THANKSGIVING WEEK");
assert.equal(idea("2026-11-27T08:00Z").season,"christmas");
assert.equal(idea("2026-12-25T07:59Z").season,"christmas");
assert(winter(idea("2026-12-25T08:00Z")));
assert.equal(idea("2027-01-04T08:00Z").season,"off");
for (const season of ["christmas","new_year"]) {
  const library=TRACKS.filter(t=>t.kind===season);
  const picks=library.map((_,take)=>scoreStyle({season,take,seed:903,track:"none"}).track);
  // six Christmas edits since the two Deck the Halls edits were retired (2026-12-21, build_motion_tracks.py RETIRED_SEASON)
  assert.equal(library.length,season==="christmas"?6:4);
  assert.deepEqual(picks.sort(),library.map(t=>t.id).sort());
  for(const id of picks)assert(fs.statSync("motion/sounds/tracks/"+id+".mp3").size>150000);
  assert.equal(scoreStyle({season,track:"upload"},new Set(["track"])).track,"upload");
  assert.equal(scoreStyle({season,no_music:true}).track,"none");
}
// Seek backward after an export. The cap must be deterministic, grow from
// empty or start fully packed, and stay within the measured top padding.
function cap(snow,t,season="christmas"){
  const path=[],noop=()=>{};
  const c={save:noop,restore:noop,translate:noop,beginPath:noop,moveTo:noop,arc:noop,
    fill:noop,closePath:noop,lineTo:(x,y)=>path.push(y),quadraticCurveTo:(x,y)=>path.push(y),
    createLinearGradient:()=>({addColorStop:noop})};
  ledge(c,{season,snow,seed:77},0,0,260,70,t,1,14);
  return path;
}
assert.deepEqual(cap("fall",6),[]);
assert.deepEqual(cap("build",6,"off"),[]);
assert.equal(Math.abs(Math.min(...cap("build",0))),0);
assert(Math.min(...cap("build",5)) < -10);
assert.deepEqual(cap("build",5),cap("settled",0));
assert(Math.max(...cap("settled",0))<4);
assert.deepEqual(cap("build",1),cap("build",1));
const t=Date.parse("2026-12-25T08:00:00Z"),day=86400000;
const posted=new Set();
for(let i=-7;i<=10;i++){
  const now=t+i*day, regular={id:"normal"}, result=holidayQueue([regular],origin,now);
  assert.equal(result.includes(regular),i<0||i>9);
  const due=result.filter(x=>x.pair_id && Date.parse(x.post.due_at)===now);
  // Dec 19 to 21 went out saying "MESSAGE US"; their remade releases moved to Dec 22 and 23 (MOVED, DESIGN-LAW 202).
  const emptied=Object.values(MOVED).includes(new Date(now).toISOString().slice(0,10).replace(/-/g,""));
  if(i>=-6&&i<=9) assert(emptied?due.length===0:due.length>=1&&due.length<=3);
  if(i>=0 && i<10) {
    const themed = due.filter(item=>year.some(r=>r.season==="new_year" && r.pair_id===item.pair_id));
    assert(themed.length>=1,"No New Year design on day "+i);
    if(i===0) assert.equal(themed[0].post.slot_id,"ipla-ny27-20261225-ny13");
  }
  for(const r of due){
    assert(!posted.has(r.post.slot_id));
    posted.add(r.post.slot_id);
    assert(holidayQueue([],origin,Math.max(t-6*day,now-2*day)).some(x=>x.pair_id===r.pair_id));
    assert(!holidayQueue([],origin,now+day).some(x=>x.pair_id===r.pair_id));
  }
}
assert.equal(posted.size,24);
const data=new Map();
const deps={store:{async set(k,v){data.set(k,v)},async delete(k){data.delete(k)},async get(k,opt){
  const value=data.get(k); if(value==null)return null;
  if(opt?.type==="json")return JSON.parse(value);
  return value;
}},accountsReady:true,now:()=>t,whoami:async()=>"shop@example.com",account:async()=>({role:"admin",plan:"pro"}),count:async()=>true};
async function api(route,body,status=200,raw=false){
  const url=new URL(route,origin+"/api/ads/");
  const req=new Request(url,{method:body?"POST":"GET",body:raw?body:JSON.stringify(body),headers:{"Content-Type":raw?"application/octet-stream":"application/json"}});
  const res=await adLibraryRoute(req,url,url.pathname.replace(/^\/api/,""),{},deps);
  assert.equal(res.status,status,route+" "+res.status);
  return res.headers.get("content-type").includes("json")?res.json():res;
}
const path=new URL((await api("mine")).links.json).pathname;
const jpg=fs.readFileSync(dir+releases[0].image.filename),mp4=fs.readFileSync(dir+releases[0].video.filename);
const body={title:"Video",category:"phones",image:"data:image/jpeg;base64,"+jpg.toString("base64"),paired_video:digest(mp4)};
const {item}=await api("save",body,201);
assert.equal(item.post,null);assert(item.pending_video);
assert.equal((await api(path+"?due=1")).items.length,0);
const campaign=await api(path+"?due=1&campaign=ipla-ny27");
assert.equal(campaign.pair_version,1);assert.equal(campaign.items.length,3);
const video={id:item.id,format:"mp4",w:1080,h:1080,bytes:mp4.length,seconds:8,sha256:digest(mp4)};
await api("video/begin",{...video,sha256:digest(jpg)},409);
const upload=await api("video/begin",video,201);
for(let i=0;i<upload.count;i++) await api("video/part?id="+item.id+"&n="+i,mp4.subarray(i*upload.part_bytes,(i+1)*upload.part_bytes),200,true);
const {item:done}=await api("video/done",{id:item.id},201);
assert(done.post);assert.equal(done.image.filename,done.pair_id+".jpg");assert.equal(done.video.filename,done.pair_id+".mp4");
for(const f of [done.image,done.video]){
 const r=await api(f.url);
 assert(r.headers.get("content-disposition").includes(f.filename));
 assert.equal(digest(Buffer.from(await r.arrayBuffer())),f.digest);
 await api(f.url+"0",undefined,409);
}
assert.equal((await api(path+"?due=1")).items.length,1);
assert.equal((await api(path+"?due=1&campaign=ipla-ny27&category=cars")).items.length,0);
assert.equal((await api("save",body)).duplicate,true);
console.log("24 dated releases and 25 schedule pairs verified. Previews, date boundaries, upload holds, digests and pinned downloads passed.");
