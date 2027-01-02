// Render the complete maker catalog on macOS. Keep the USDZ library private.
// swiftc -O scripts/render_usdz.swift -o "$RENDER_USDZ"
// node scripts/cinema/phone-catalog.mjs [id ...]
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {join} from "node:path";
import {homedir} from "node:os";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {createHash} from "node:crypto";
const root=process.env.MODELS || join(homedir(),"Library/Mobile Documents/com~apple~CloudDocs/webuy-3d-models");
const index=JSON.parse(readFileSync("motion/phones/index.json")).phones.filter(p=>p.ok!==false);
const sources=new Map(readFileSync(join(root,"CATALOGUE.jsonl"),"utf8").trim().split("\n").map(l=>{
  const item=JSON.parse(l);
  return [item.file,item.path];
}));
const manifest=JSON.parse(readFileSync("motion/turn3d.json"));
const folder=process.env.ORBIT_OUT;
if(!folder || !process.env.RENDER_USDZ)throw Error("Set ORBIT_OUT and RENDER_USDZ to private build paths");
mkdirSync(folder,{recursive:true});
const catalog={};
const rose={"14-pro-gold":"b99a88","14-pro-max-gold":"b99a88","16-pro-desert":"b59080","16-pro-max-desert":"b59080"};
function add(id,model,label,file,extra={}){
  if(!sources.has(file))throw Error(file);
  catalog[id]={model,label,file,...extra};
}
for(const p of index){
  const model=p.model.slice(7).toLowerCase().replaceAll(" ","-");
  const id=p.id, label=p.finish, key=id.slice(model.length+1);
  if(model==="11" || model.startsWith("12") || model==="16" || model==="16-plus" || model==="17" || model==="air")continue;
  if(/^1[78]-pro/.test(model)){
    if(model==="18-pro")add(id,model,label,"iphone-18-pro-e-sim.usdz",{drop:"wUOhcMgiBmCgGaw",finish:label,yaw:180});
    continue;
  }
  if(model==="17e")add(id,model,label,"iphone-17e-e-sim-"+key+".usdz");
  else if(model==="16e")add(id,model,label,"iphone16_e_"+key+".usdz");
  else if(model==="15"||model==="15-plus")add(id,model,label,"iphone_"+model.replace("-","_")+"_"+key+"_5G.usdz",{yaw:180});
  else if(model.startsWith("16-pro"))add(id,model,label,"iphone-"+model+"-no-sim-"+key+"-titanium.usdz");
  else {
    const shade=label.replace(/^\(PRODUCT\)\s*/i,"Product ").replace(/ red$/i," Red").toLowerCase().replaceAll(" ","_");
    const color=key==="red"?"product_red":key==="yellow"?"starlight":shade;
    add(id,model,label,"iphone_"+model.replaceAll("-","_")+"_"+color+"_5G"+(model.startsWith("13")?"_ios15":"")+".usdz",{yaw:180,tint:key==="yellow"});
  }
}
for(const [file] of sources)if(file.startsWith("iphone_12_")){
  const parts=file.match(/^iphone_(12(?:_pro_max|_pro|_mini)?)_(.+)_5G_ios14.usdz$/);
  if(!parts)continue;
  const model=parts[1].replaceAll("_","-"), key=parts[2].replace("product_red","red").replaceAll("_","-");
  add(model+"-"+key,model,key.split("-").map(s=>s[0].toUpperCase()+s.slice(1)).join(" "),file,{yaw:180});
}
const ids=process.argv.slice(2);
const jobs=ids.length?ids:Object.keys(catalog).filter(id=>!manifest.phones[id]||rose[id]||process.env.REBUILD==="1");
const save=()=>writeFileSync(process.env.ORBIT_MANIFEST||join(folder,"manifest.json"),JSON.stringify(manifest,null,1)+"\n");
const run=promisify(execFile);
async function worker(){
  while(jobs.length){
    const id=jobs.shift(), spec=catalog[id];
    if(!spec)throw Error(id);
    const {file,yaw=0,drop,finish,tint}=spec;
    const dir=join(folder,id);
    mkdirSync(dir,{recursive:true});
    const target=rose[id] || (tint && index.find(p=>p.id===id).metal.slice(1));
    const pastel=/^15-(?:plus-)?(pink|blue|green|yellow)$/.exec(id);
    const yellow=/^14-(plus-)?yellow$/.test(id);
    if(yellow && !process.env.PANELS)throw Error("Point PANELS to the 14 and 14 Plus native screens");
    const options=[yaw,...(target?Buffer.from(target,"hex"):[])].join(",");
    const meta=join(dir,"render.json");
    if(!existsSync(meta)){
      const {stdout}=await run(process.env.RENDER_USDZ,[join(root,sources.get(file)),dir,"1080","--env=1.6","--room=0.2","--orbit="+options,...(yellow?["--yellow14="+join(process.env.PANELS,id+".png")]:[]),...(pastel?["--phone15="+pastel[1]]:[]),...(drop?["--drop="+drop]:[]),...(finish?["--finish="+finish]:[])],{maxBuffer:10000000});
      writeFileSync(meta,stdout.trim().split("\n").at(-1));
    }
    const {w,h,hDev,render,gains}=JSON.parse(readFileSync(meta));
    const hash=createHash("sha1");
    let bytes=0;
    for(let i=0;i<120;i++){
      const b=readFileSync(join(dir,String(i).padStart(3,"0")+".webp"));bytes+=b.length;hash.update(b);
    }
    const hex=a=>"#"+Buffer.from(a.map(Math.round)).toString("hex");
    manifest.phones[id]={n:120,hDev,w,h,rev:hash.digest("hex").slice(0,10),gains:gains.map(g=>+g.toFixed(4)),model:file,...(finish?{finish}:{}),yaw,render:hex(render),grade:target?"#"+target:hex(render),bytes};
    save();
    console.log(new Date().toISOString(),id,hDev,hex(render),target||"native",bytes);
  }
}
await Promise.all(Array.from({length:Number(process.env.JOBS||2)},worker));
