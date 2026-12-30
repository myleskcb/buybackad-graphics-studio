// Prepare the complete on-device screens and orthographic backs from the
// local single-device models. The original screen artwork stays in the scratch tree.
import {readFileSync,writeFileSync,copyFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {join,resolve} from "node:path";
import {isThirteen,isFourteen,isFifteen,allDevices,byId,modelTitle,finishTitle,catalogId,swatch} from "../../motion/cinema/models.js";
const thirteen=process.argv.includes("--thirteen");
const fourteen=process.argv.includes("--fourteen");
const fifteen=process.argv.includes("--fifteen");
const sixteen=process.argv.includes("--sixteen");
const root=resolve(process.argv[2]||(thirteen?"scratch_13pair":fourteen?"scratch_14pair":fifteen?"scratch_15pair":sixteen?"scratch_16pair":"scratch_air17"));
const w=join(root,"work"),idx="motion/phones/index.json";
const data=JSON.parse(readFileSync(idx));
const rows=[];
for(const id of allDevices.filter(id=>thirteen?isThirteen(byId[id].model):fourteen?isFourteen(byId[id].model):fifteen?isFifteen(byId[id].model):id.startsWith("iphone-")&&id.startsWith("iphone-16-")===sixteen)){
  const {model,color}=byId[id],key=catalogId(id);
  const f=join(w,id),back=f+"-back.png";
  if(!existsSync(f+".webp")||(!thirteen&&!fourteen&&!existsSync(back))){
    const a=thirteen||fourteen||fifteen?180:model==="iphone-air"?90:0;
    let src,options=[];
    if(thirteen){
      const file="iphone_"+id.replaceAll("-","_").replace("red","product_red")+"_5G_ios15.usdz";
      const paths=["2021","2022"].map(year=>join(process.env.MODELS,"iphone-13",year,file)).filter(existsSync);
      if(paths.length!==1)throw Error("Missing or ambiguous iPhone 13 source "+id);
      src=paths[0];
    }else if(fourteen){
      const shade=color==="yellow"?"starlight":color==="red"?"product_red":color;
      src=join(process.env.MODELS,"iphone-14","2022","iphone_"+model.replace("-","_")+"_"+shade+"_5G.usdz");
      if(color==="yellow")options.push("--yellow14="+join(root,"panels",id+".png"));
    }else if(fifteen){
      src=join(process.env.MODELS,"iphone-15","2023","iphone_"+id.replaceAll("-","_")+"_5G.usdz");
      if(color!=="black")options.push("--phone15="+color);
    }else if(sixteen){
      src=join(process.env.MODELS,"iphone-16","2024",id+"-no-sim.usdz");
    }else{
      src=join(process.env.MODELS,model,"2025",model+"-e-sim.usdz");
      options=["--phone25="+id,"--panel="+join(root,"panels",id+".jpg")];
    }
    execFileSync(join(w,"render"),[src,f,"2560","front:"+a+":0:0",...(thirteen||fourteen?[]:["back:"+((180+a)%360)+":0:0"]),
      "--env=1.6","--room=0.2","--ortho",...options]);
    execFileSync("cwebp",["-quiet","-q","95",f+"-front.png","-o",f+".webp"]);
  }
  copyFileSync(f+".webp","motion/cinema/faces/"+id+".webp");
  // Preserve the existing straight-on photographs at the five regular IDs.
  if(thirteen||fourteen||model==="iphone-16")continue;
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
  if(fifteen){
    // Balance the soft box against the daylight target on the lower glass.
    const patch=ff("-vf","format=rgb24,crop=160:120:1200:1690","-frames:v","1","-f","rawvideo","-");
    const daylight=Buffer.from(swatch(model,color).slice(1),"hex");
    gains[color]=Array.from(daylight,(v,c)=>{
      let sum=0;
      for(let i=c;i<patch.length;i+=3)sum+=patch[i];
      return v/(sum/(patch.length/3));
    });
  }
  const grade=fifteen||sixteen?",colorchannelmixer=rr="+gains[color][0]+":gg="+gains[color][1]+":bb="+gains[color][2]:"";
  ff("-vf","format=rgba,crop="+[r-l+1,b-t+1,l,t].join(":")+",scale="+width+":900:flags=lanczos"+grade+grain,
    "-frames:v","1",f+"-crop.png");
  execFileSync("cwebp",["-quiet","-q","96",f+"-crop.png","-o","motion/phones/"+key+".webp"]);
  rows.push({id:key,model:modelTitle(model),finish:finishTitle(color,model),
    metal:swatch(model,color),w:width,h,repaint:false,ok:true,render:true});
  console.log(key,width,h);
}
if(thirteen||fourteen||fifteen){
  const updates=new Map(rows.map(row=>[row.id,row]));
  data.phones=data.phones.map(row=>updates.get(row.id)??row);
}else{
  const anchor=sixteen?data.phones.findLastIndex(p=>p.model==="iPhone 16"):data.phones.findIndex(p=>p.model==="iPhone 17");
  if(anchor<0)throw Error("Missing reference phone");
  data.phones=data.phones.filter(p=>!rows.some(r=>r.id===p.id));
  data.phones.splice(sixteen?anchor+1:anchor,0,...rows);
}
if(!thirteen&&!fourteen)writeFileSync(idx,JSON.stringify(data,null,1)+"\n");
