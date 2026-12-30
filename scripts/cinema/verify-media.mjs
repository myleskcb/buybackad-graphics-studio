// Fast offline inventory audit. Read the ISO-BMFF video sample tables, not
// the extension or player-reported rounded duration. Only --closing uses ffmpeg.
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {allDevices, film, orbit, family, catalogId, byId} from "../../motion/cinema/models.js";
import {turnSize} from "../../motion/cinema/orbit.js";
const {devices}=JSON.parse(readFileSync("motion/cinema/catalog.json"));
const photos=JSON.parse(readFileSync("motion/phones/index.json")).phones.filter(p=>p.ok!==false);
const frames=JSON.parse(readFileSync("motion/turn3d.json")).phones;
const unique=new Set(allDevices);
assert.equal(unique.size,allDevices.length);
assert.deepEqual(devices.map(d=>d.id),allDevices);
assert.deepEqual(photos.map(p=>p.id).sort(),Object.keys(frames).sort());
const root="motion/cinema/";
function boxes(b,type){
  const found=[];
  for(let offset=0;offset+8<=b.length;){
    let len=b.readUInt32BE(offset),header=8;
    if(!len)len=b.length-offset;
    if(len===1){
      len=Number(b.readBigUInt64BE(offset+8));header=16;
    }
    assert(len>=header&&offset+len<=b.length,"Truncated MP4");
    if(b.toString("ascii",offset+4,offset+8)===type)found.push(b.subarray(offset+header,offset+len));
    offset+=len;
  }
  return found;
}
function one(b,type){
  const found=boxes(b,type);
  assert.equal(found.length,1,type);
  return found[0];
}
let movies=0,totalFrames=0;
function check(path,edge,count,silent){
  const file=readFileSync(root+path);
  assert(one(file,"mdat").length>100000,path);
  const tracks=boxes(one(file,"moov"),"trak").map(t=>one(t,"mdia"));
  const kind=t=>one(t,"hdlr").toString("ascii",8,12);
  if(silent)assert(!tracks.some(t=>kind(t)==="soun"),path);
  const video=tracks.filter(t=>kind(t)==="vide");
  assert.equal(video.length,1,path);
  const mdhd=one(video[0],"mdhd");
  const timescale=mdhd.readUInt32BE(mdhd[0]===1?20:12);
  const table=one(one(video[0],"minf"),"stbl");
  const sample=one(table,"stsd");
  assert.equal(sample.toString("ascii",12,16),"avc1",path);
  assert.deepEqual([sample.readUInt16BE(40),sample.readUInt16BE(42)],[edge,edge],path);
  assert.equal(one(table,"stsz").readUInt32BE(8),count,path);
  const stts=one(table,"stts");
  let duration=0,n=0;
  for(let offset=8;offset+8<=stts.length;offset+=8){
    const size=stts.readUInt32BE(offset);
    duration+=size*stts.readUInt32BE(offset+4);
    n+=size;
  }
  assert.equal(n,count,path);
  assert(Math.abs(duration/timescale-count/24)<.025,path+" "+duration/timescale);
  movies++;totalFrames+=n;
}
for(const id of allDevices){
  assert(byId[id],id);
  check(film(id),2048,192,true);
  check(film(id,true),id==="14-pro-max-gold"?864:720,192,false);
  if(family(id)==="iphone"){
    const key=catalogId(id);
    assert.equal(frames[key].n,120,id);
    assert(readFileSync("motion/phones/"+key+".webp").toString("ascii",8,12)==="WEBP",key);
  }else if(["pixel","galaxy"].includes(family(id))){
    const folder=devices.find(d=>d.id===id).angles;
    assert.equal(folder,"angles/"+id);
    for(let i=0;i<120;i++){
      const frame=readFileSync(root+folder+"/"+String(i).padStart(3,"0")+".webp");
      assert.equal(frame.toString("ascii",8,12),"WEBP",id);
      assert.equal(frame.readUIntLE(24,3)+1,624,id);
      assert.equal(frame.readUIntLE(27,3)+1,1152,id);
    }
  }else check(orbit(id),turnSize,120,true);
}
console.log(allDevices.length,"finishes,",photos.length,"phone backs,",movies,"MP4s,",totalFrames,"video frames");

// A white strobe in the upper lens can last a single frame. Decode both
// sizes and measure the last two frames of the settled 17 Pro shot.
if(process.argv.includes("--closing")){
  const ids=allDevices.filter(id=>id.startsWith("17-pro-"));
  assert.equal(ids.length,6);
  for(const id of ids)for(const preview of [false,true]){
    const path=root+film(id,preview);
    const frames=execFileSync("ffmpeg",["-v","error","-threads","2","-ss","7.9166",
      "-i",path,"-vf","scale=256:256:flags=area,format=gray","-frames:v","2","-f","rawvideo","-"]);
    const n=256*256;
    assert.equal(frames.length,n*2,path);
    let flash=0;
    for(let i=0;i<n;i++)if(Math.abs(frames[i]-frames[i+n])>40)flash++;
    assert(flash<48,path+" changed sharply in "+flash+" pixels at the cut");
  }
  console.log("Checked closing reflections in 12 films and previews");
}
