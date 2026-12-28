// Run from the studio root. The source directory is private, only the
// WebPs, masters, previews and public measurements cross this boundary.
import fs from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const [raw,final,cuts]=process.argv.slice(2);
const json=file=>JSON.parse(fs.readFileSync(file));
const put=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,1)+"\n");
const input=json(raw).phones;
const manifest=json("motion/turn3d.json"),index=json("motion/phones/index.json");
const updated=[];
const title=key=>key.split("-").map(w=>w==="mini"?w:w[0].toUpperCase()+w.slice(1)).join(" ");
const copy=(src,dst)=>fs.copyFileSync(src,dst,fs.constants.COPYFILE_FICLONE);
const entries=fs.readdirSync(final).filter(id=>fs.existsSync(join(final,id,"measured.json")));
for(const id of entries){
  // The 16 and 16 Plus now use the dedicated matched Cycles build.
  if(/^16-(plus-)?(ultramarine|teal|pink|white|black)$/.test(id))continue;
  if(!input[id] || !/^[a-z0-9-]+$/.test(id))continue;
  const dir=join(final,id),out=join("motion/turn3d",id);
  const diagonal=/^1[45]-(plus-)?(yellow|black|pink|blue|green|starlight|purple|red|midnight)$/.test(id);
  const isNewCut=!diagonal && !/^(14-pro-max-gold|16-pro(-max)?-desert)$/.test(id);
  if(isNewCut&&!fs.existsSync(join(cuts,id,"done")))continue;
  const {w,h,rgb,swing}=json(join(dir,"measured.json"));
  const grade="#"+Buffer.from(rgb).toString("hex");
  const meta={...input[id],swing,grade};
  // Legacy exports counted alpha above 4. The grade pass uses 8,
  // leaving up to four antialiasing rows outside its measured body.
  assert(swing<=1.5&&Math.abs(meta.hDev-h)<=meta.hDev*.007,id);
  if(process.env.ONLY_MISSING && manifest.phones[id]?.grade===grade &&
     fs.existsSync(out) && (!isNewCut || fs.existsSync("motion/cinema/films/"+id+".mp4")))continue;
  const hash=createHash("sha1");let bytes=0;
  for(let i=0;i<120;i++){
    const buf=fs.readFileSync(join(dir,String(i).padStart(3,"0")+".webp"));
    hash.update(buf);bytes+=buf.length;
  }
  meta.bytes=bytes;
  meta.rev=hash.digest("hex").slice(0,10);
  if(manifest.phones[id]?.rev!==meta.rev || !fs.existsSync(out)){
    fs.mkdirSync(out,{recursive:true});
    for(let i=0;i<120;i++){
      const file=String(i).padStart(3,"0")+".webp";
      copy(join(dir,file),join(out,file));
    }
  }
  manifest.phones[id]=meta;
  let item=index.phones.find(p=>p.id===id);
  if(!item){
    const m=id.match(/^(12(?:-mini|-pro-max|-pro)?)-(.+)$/);
    assert(m,id);
    item={id,model:"iPhone "+title(m[1]),finish:m[2]==="red"?"(PRODUCT)RED":title(m[2]),ok:true};
    index.phones.push(item);
  }
  if(id.startsWith("12-")||/^(1[34]-pro(-max)?-gold|16-pro(-max)?-desert)$/.test(id)){
    copy(join(dir,"back.webp"),"motion/phones/"+id+".webp");
    Object.assign(item,{w,h,metal:grade,repaint:false,rendered:true});
  }
  if(isNewCut)for(const [src,suffix] of [["clean",""],["small","-preview"]]){
    copy(join(cuts,id,src+".mp4"),"motion/cinema/films/"+id+suffix+".mp4");
  }
  updated.push(id);
}
put("motion/phones/index.json",index);
put("motion/turn3d.json",manifest);
console.log("Installed",updated.length,"turns");
