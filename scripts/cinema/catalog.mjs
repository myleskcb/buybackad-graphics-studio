// Generate public metadata solely from the two committed inventories.
// Reject partial entries before deployment, including stale legacy aliases.
import fs from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import * as studio from "../../motion/cinema/models.js";
const {allDevices,byId,family,modelTitle,finishTitle,swatch,film,orbit}=studio;
const json=path=>JSON.parse(fs.readFileSync(path));
const phones=json("motion/phones/index.json").phones.filter(d=>d.ok!==false);
const turns=json("motion/turn3d.json").phones;
const content=path=>fs.readFileSync("motion/cinema/"+path);
const devices=[];
const draft=process.argv.includes("--draft");
for(const id of allDevices){
  const {model,color}=byId[id],type=family(id);
  const frameId=studio.catalogId?.(id)??id;
  const turn=turns[frameId];
  let turnRev;
  const android=type==="pixel"||type==="galaxy";
  if(draft&&((type==="iphone"&&!turn)||!fs.existsSync("motion/cinema/"+film(id))))continue;
  const digest=createHash("sha1");
  const movie=content(film(id));
  assert(movie.length>500000 && content(film(id,true)).length>150000,id);
  digest.update(movie);
  if(type==="iphone"){
    assert(turn?.n===120 && turn.rev,id);
    digest.update(turn.rev);
  }else if(android){
    const hash=createHash("sha1");
    for(let i=0;i<120;i++){
      const bytes=content("angles/"+id+"/"+String(i).padStart(3,"0")+".webp");
      assert.equal(bytes.toString("ascii",8,12),"WEBP",id);
      hash.update(bytes);
    }
    turnRev=hash.digest("hex").slice(0,12);
    digest.update(turnRev);
  }else{
    const reel=content(orbit(id));
    assert(reel.length>150000,id);
    digest.update(reel);
  }
  const entry={id,model,type,name:modelTitle(model),finish:finishTitle(color,model),color:swatch(model,color),
    rev:digest.digest("hex").slice(0,12)};
  if(type==="iphone"){entry.frames=frameId;entry.turnRev=turn.rev;}
  if(android){entry.angles="angles/"+id;entry.turnRev=turnRev;}
  assert(/^#[0-9a-f]{6}$/i.test(entry.color),id);
  devices.push(entry);
}
if(!draft){
  const expected=phones.map(d=>d.id).sort();
  assert.deepEqual(devices.filter(d=>d.type==="iphone").map(d=>d.frames).sort(),expected);
  assert.deepEqual(Object.keys(turns).sort(),expected);
}
const path="motion/cinema/catalog.json";
const output=JSON.stringify({devices},null,1)+"\n";
if(process.argv.includes("--check"))assert.equal(fs.readFileSync(path,"utf8"),output);
else fs.writeFileSync(path,output);
console.log(devices.length,"studio films and matching 360° views");
