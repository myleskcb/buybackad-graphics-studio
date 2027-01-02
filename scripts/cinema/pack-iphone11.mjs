// Pack only on-device renders. Originals and separate iOS artwork stay local.
// node scripts/cinema/pack-iphone11.mjs scratch_iphone11 [purple green ...]
import {readFileSync,writeFileSync,mkdirSync,statSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {join} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {models,swatch,finishTitle} from "../../motion/cinema/models.js";
const [root,...requested]=process.argv.slice(2);
const colors=requested.length?requested:models["11"];
const catalog="motion/phones/index.json", index="motion/turn3d.json";
const photos=JSON.parse(readFileSync(catalog)),turns=JSON.parse(readFileSync(index));
const ff=(...args)=>execFileSync("ffmpeg",["-v","error","-threads","2","-filter_threads","1","-y",...args],{maxBuffer:4e6});
const name=i=>String(i).padStart(3,"0");
for(const color of colors){
  assert(models["11"].includes(color));
  const id="11-"+color,src=join(root,"turns",id),dst=join("motion/turn3d",id);
  const webp=(input,filter,output,quality)=>{
    const tmp=join(root,"turns",id+"-graded.png");
    ff("-i",input,"-vf",filter,"-frames:v","1",tmp);
    execFileSync("cwebp",["-quiet","-q",String(quality),tmp,"-o",output]);
  };
  const image=i=>join(src,name(i)+".png");
  for(let i=0;i<120;++i)assert(statSync(image(i)).size>1000);
  const w=540,h=1080,frame=ff("-i",image(60),"-f","rawvideo","-pix_fmt","rgba","-");
  assert.equal(frame.length,w*h*4);
  let l=w,r=0,t=h,b=0;
  for(let i=0;i<w*h;i++)if(frame[4*i+3]>64){
    const x=i%w,y=Math.floor(i/w);
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  }
  const hDev=b-t+1,swing=(l+r+1-w)/2;
  assert(Math.abs(hDev-864)<=2 && Math.abs(swing)<=1,id);
  const metal=swatch("11",color),day=Buffer.from(metal.slice(1),"hex");
  const sample=[0,1,2].map(c=>[.32,.38,.46,.62,.68].map(x=>
    frame[(Math.round(.68*h)*w+Math.round(w*x))*4+c]).sort((a,b)=>a-b)[2]);
  // Fade color compensation toward the edge. Never grade the LCD.
  const gains=sample.map((n,c)=>+Math.max(.7,Math.min(1.32,day[c]/n)).toFixed(4));
  mkdirSync(dst,{recursive:true});
  const hash=createHash("sha1");
  let bytes=0;
  for(let i=0;i<120;i++){
    const file=join(dst,name(i)+".webp");
    const weight=Math.max(0,-Math.cos(i*Math.PI/60));
    const [rr,gg,bb]=gains.map(g=>1+(g-1)*weight);
    const vf=i===0?"scale=540:1080:flags=lanczos":"colorchannelmixer=rr="+rr+":gg="+gg+":bb="+bb;
    webp(image(i),vf,file,92);
    const data=readFileSync(file);
    bytes+=data.length;hash.update(data);
  }
  const still="motion/phones/"+id+".webp";
  webp(join(dst,"060.webp"),"format=rgba,crop="+[r-l+1,hDev,l,t].join(":"),still,97);
  execFileSync("cwebp",["-quiet","-q","97",image(0),"-o","motion/cinema/faces/"+id+".webp"]);
  const entry={id,model:"iPhone 11",finish:finishTitle(color,"11"),ok:true,w:r-l+1,h:hDev,metal,repaint:false,rendered:true};
  const row=photos.phones.find(p=>p.id===id);
  if(row)Object.assign(row,entry);else photos.phones.push(entry);
  turns.phones[id]={n:120,hDev,w,h,rev:hash.digest("hex").slice(0,10),gains,model:"iphone-11.usdz",
    render:"#"+Buffer.from(sample).toString("hex"),grade:metal,bytes,swing};
  console.log(id,hDev,bytes,gains);
}
writeFileSync(catalog,JSON.stringify(photos,null,1)+"\n");
writeFileSync(index,JSON.stringify(turns,null,1)+"\n");
