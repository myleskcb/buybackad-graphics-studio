// Prepare the complete on-device screens and orthographic backs from the
// local eSIM models. The original screen artwork stays in the scratch tree.
import {readFileSync,writeFileSync,copyFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {join,resolve} from "node:path";
import {allDevices,byId,modelTitle,finishTitle,catalogId,swatch} from "../../motion/cinema/models.js";
const sixteen=process.argv.includes("--sixteen");
const root=resolve(process.argv[2]||(sixteen?"scratch_16pair":"scratch_air17"));
const w=join(root,"work"),idx="motion/phones/index.json";
const data=JSON.parse(readFileSync(idx));
const rows=[];
for(const id of allDevices.filter(id=>id.startsWith("iphone-")&&id.startsWith("iphone-16-")===sixteen)){
  const {model,color}=byId[id],key=catalogId(id);
  const f=join(w,id),back=f+"-back.png";
  if(!existsSync(f+".webp")||!existsSync(back)){
    const a=model==="iphone-air"?90:0;
    const src=sixteen?join(process.env.MODELS,"iphone-16","2024",id+"-no-sim.usdz"):join(process.env.MODELS,model,"2025",model+"-e-sim.usdz");
    execFileSync(join(w,"render"),[src,f,"2560","front:"+a+":0:0","back:"+(180+a)+":0:0",
      "--env=1.6","--room=0.2","--ortho",...(sixteen?[]:["--phone25="+id,"--panel="+join(root,"panels",id+".jpg")])]);
    execFileSync("cwebp",["-quiet","-q","95",f+"-front.png","-o",f+".webp"]);
  }
  copyFileSync(f+".webp","motion/cinema/faces/"+id+".webp");
  // Preserve the existing straight-on photographs at the five regular IDs.
  if(model==="iphone-16")continue;
  // Both Ultramarine backs come from the daylight camera in the box study.
  if(sixteen && color==="ultramarine"){
    const prior=data.phones.find(p=>p.id===key);
    if(!prior?.render || !existsSync("motion/phones/"+key+".webp"))throw Error("Missing daylight view "+key);
    rows.push(prior);
    continue;
  }
  const ff=(...args)=>execFileSync("ffmpeg",["-y","-v","error","-threads","2","-i",back,...args],{maxBuffer:1<<24});
  const raw=ff("-vf","alphaextract","-f","rawvideo","-");
  let l=2560,r=0,t=2560,b=0;
  for(let i=0;i<raw.length;i++)if(raw[i]>8){
    const x=i%2560,y=i/2560|0;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
  }
  const h=900,width=Math.round((r-l+1)*h/(b-t+1));
  if(width<410||width>452)throw Error("Inspect "+id+" crop");
  // Match the photo set's grain on the 900px cutouts. Keep alpha sharp and
  // leave dark finishes, the complete 2K screens and the turn frames alone.
  const grain=color.endsWith("black")?"":",format=gbrap,gblur=sigma="+(model==="iphone-air"?.82:.5)+":steps=3:planes=7,format=rgba";
  // Ratios between the lower glass of the 16 photographs and the same
  // finish on the Plus under the soft room lights used for the turns.
  const gains={teal:[153/111,194/184,194/184],
    pink:[232/229,156/141,204/194],white:[244/211,245/210,242/204],black:[61/62,61/62,61/62]};
  const grade=sixteen?",colorchannelmixer=rr="+gains[color][0]+":gg="+gains[color][1]+":bb="+gains[color][2]:"";
  ff("-vf","format=rgba,crop="+[r-l+1,b-t+1,l,t].join(":")+",scale="+width+":900:flags=lanczos"+grade+grain,
    "-frames:v","1",f+"-crop.png");
  execFileSync("cwebp",["-quiet","-q","96",f+"-crop.png","-o","motion/phones/"+key+".webp"]);
  rows.push({id:key,model:modelTitle(model),finish:finishTitle(color,model),
    metal:swatch(model,color),w:width,h,repaint:false,ok:true,render:true});
  console.log(key,width,h);
}
const anchor=sixteen?data.phones.findLastIndex(p=>p.model==="iPhone 16"):data.phones.findIndex(p=>p.model==="iPhone 17");
if(anchor<0)throw Error("Missing reference phone");
data.phones=data.phones.filter(p=>!rows.some(r=>r.id===p.id));
data.phones.splice(sixteen?anchor+1:anchor,0,...rows);
writeFileSync(idx,JSON.stringify(data,null,1)+"\n");
