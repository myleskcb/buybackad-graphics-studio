// Prepare the complete on-device screens and orthographic backs from the
// local eSIM models. The original screen artwork stays in the scratch tree.
import {readFileSync,writeFileSync,copyFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {join,resolve} from "node:path";
import {allDevices,byId,modelTitle,finishTitle,catalogId,swatch} from "../../motion/cinema/models.js";
const root=resolve(process.argv[2]||"scratch_air17");
const w=join(root,"work"),idx="motion/phones/index.json";
const data=JSON.parse(readFileSync(idx));
const rows=[];
for(const id of allDevices.filter(id=>id.startsWith("iphone-"))){
  const {model,color}=byId[id],key=catalogId(id);
  const f=join(w,id),back=f+"-back.png";
  if(!existsSync(f+".webp")||!existsSync(back)){
    const a=model==="iphone-17"?0:90;
    const src=join(process.env.MODELS,model,"2025",model+"-e-sim.usdz");
    execFileSync(join(w,"render"),[src,f,"2560","front:"+a+":0:0","back:"+(180+a)+":0:0",
      "--env=1.6","--room=0.2","--ortho","--phone25="+id,"--panel="+join(root,"panels",id+".jpg")]);
    execFileSync("cwebp",["-quiet","-q","95",f+"-front.png","-o",f+".webp"]);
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
  ff("-vf","format=rgba,crop="+[r-l+1,b-t+1,l,t].join(":")+",scale="+width+":900:flags=lanczos"+grain,
    "-frames:v","1",f+"-crop.png");
  execFileSync("cwebp",["-quiet","-q","96",f+"-crop.png","-o","motion/phones/"+key+".webp"]);
  copyFileSync(f+".webp","motion/cinema/faces/"+id+".webp");
  rows.push({id:key,model:modelTitle(model),finish:finishTitle(color,model),
    metal:swatch(model,color),w:width,h,repaint:false,ok:true,render:true});
  console.log(key,width,h);
}
const first=data.phones.findIndex(p=>p.model==="iPhone 17");
data.phones=data.phones.filter(p=>!rows.some(r=>r.id===p.id));
data.phones.splice(first,0,...rows);
writeFileSync(idx,JSON.stringify(data,null,1)+"\n");
