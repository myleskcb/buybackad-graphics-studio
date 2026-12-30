// Install only the finished media. The mesh, score and photos stay private.
import fs from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {android,androidIds,androidPhotos,legacyPhotos} from '../../../motion/cinema/android.js';
import {byId,finishTitle} from '../../../motion/cinema/models.js';
const [review,turns]=process.argv.slice(2);
const read=path=>JSON.parse(fs.readFileSync(path));
const write=(path,value)=>{
  const end=fs.readFileSync(path,'utf8').endsWith('\n')?'\n':'';
  fs.writeFileSync(path,JSON.stringify(value,null,1)+end);
};
const library=read("assets/library.json"),grid=read("assets/approved-assets.json"),names=read("assets/asset-names.json");
const approved=grid['asset-grid-v1'];
for(const id of androidIds){
  const dir=join("motion/cinema/angles",id);
  fs.mkdirSync(dir,{recursive:true});
  for(let i=0;i<120;i++){
    const frame=String(i).padStart(3,"0")+".webp";
    fs.copyFileSync(join(turns,"angles",id,frame),join(dir,frame),fs.constants.COPYFILE_FICLONE);
  }
  for(const [src,suffix] of [["clean",""],["small","-preview"]])
    fs.copyFileSync(join(review,"videos",id,src+".mp4"),"motion/cinema/films/"+id+suffix+".mp4",fs.constants.COPYFILE_FICLONE);
}
for(const slug of [...Object.keys(androidPhotos),...Object.keys(legacyPhotos)]){
  const id=androidPhotos[legacyPhotos[slug]||slug],{model,color}=byId[id],m=android[model];
  const front=slug.endsWith("-front"),file=slug+".webp",url="assets/cutouts/"+file;
  fs.copyFileSync(join(turns,"angles",id,front?"front.webp":"back.webp"),url,fs.constants.COPYFILE_FICLONE);
  const info=execFileSync("webpinfo",[url],{encoding:"utf8"});
  const w=+info.match(/Width: *(\d+)/)[1],h=+info.match(/Height: *(\d+)/)[1];
  if(!(h>=2000 && w>=850 && /Alpha: *1/.test(info)))throw Error(slug+" incorrect cutout");
  const b=fs.readFileSync(url),sha1=createHash("sha1").update(b).digest("hex").slice(0,12);
  const label=m.name+", "+finishTitle(color,model)+(front?", front":"");
  const row={slug,file,kind:"cutout",category:m.family==="pixel"?"pixel":"samsung",source:"render",
    prompt:"Studio 3D render of "+label,w,h,bytes:b.length,sha1,url};
  const old=library.assets.find(a=>a.slug===slug);
  if(old)Object.assign(old,row);else library.assets.push(row);
  names[slug]=label;
  if(!approved.approved.includes(slug))approved.approved.push(slug);
  approved.placeholders=approved.placeholders.filter(s=>s!==slug);
}
library.count=library.assets.length;
write("assets/library.json",library);write("assets/asset-names.json",names);write("assets/approved-assets.json",grid);
