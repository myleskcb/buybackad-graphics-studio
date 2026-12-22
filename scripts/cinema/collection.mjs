// Assemble the movable, private review and inspect both encodes before
// installing only the clean product footage in the video maker.
import {readFileSync,writeFileSync,copyFileSync,existsSync,mkdirSync,cpSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {resolve,join} from "node:path";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {models,film,devices,modelTitle,finishTitle,tints} from "../../motion/cinema/models.js";
const root=resolve(process.argv[2] || "scratch_titanium"),dir=join(root,"out");
const ids=devices.slice(1),bodies=Object.keys(models).slice(1);
const plates=id=>join(root,"film",id),movies=id=>join(root,"videos",id);
mkdirSync(dir,{recursive:true});
const write=(file,data)=>writeFileSync(join(dir,file),data);
for(const font of ["gloock-400","satoshi-700"])copyFileSync("assets/fonts/"+font+".woff2",join(dir,font+".woff2"));
const css=`
@font-face{font-family:Display;src:url(gloock-400.woff2)}
@font-face{font-family:Label;src:url(satoshi-700.woff2)}
*{box-sizing:border-box}body{margin:0;color:#fdf6e8;background:#0b0908;font:17px Label,system-ui}
h1,h2{font:normal 64px/1 Display,serif;letter-spacing:-.036em;margin:0}header{display:flex;justify-content:space-between;align-items:center}
small{font:16px Label,sans-serif;letter-spacing:.14em;color:#dbc499;text-transform:uppercase}
span.dot{display:inline-block;vertical-align:middle;width:14px;height:14px;border-radius:50%;margin-right:9px;background:var(--tone);border:1px solid #fffa}
`;
async function proof(){
  const browser=await chromium.launch({channel:"chrome",args:["--disable-gpu"]});
  try{
    const page=await browser.newPage({viewport:{width:1920,height:1000}});
    page.setDefaultTimeout(180000);
    for(const [file,frame,caption] of [["Lineup",150,"Titanium collection"],["Lenses",26,"Three lenses"],["Buttons",62,"Action and volume"],["Controls",96,"Side button  /  Camera Control"]]) {
      const list=bodies.filter(b=>models[b].every(c=>existsSync(join(plates(b+"-"+c),String(frame).padStart(4,"0")+".jpg"))));
      if(!list.length)continue;
      const cells=list.map(body=>`<section><h2>${modelTitle(body)}</h2><main>${models[body].map((c,i)=>{
        const name=body+"-"+c;
        const img=pathToFileURL(join(plates(name),String(frame).padStart(4,"0")+".jpg"));
        return `<article><div><img src="${img}"></div><p><span class="dot" style="--tone:${tints[c]}"></span>${finishTitle(c)}</p></article>`;
      }).join("")}</main></section>`).join("");
      write("proof.html",`<!doctype html><meta charset="utf-8"><style>${css}
      body{padding:44px 52px}header{padding-bottom:36px}h1{font-size:78px}
      header small{font-size:22px}section{border-top:1px solid #765c3d;padding-top:27px;margin-bottom:12px}
      h2{font:32px Label;letter-spacing:-.01em;margin-bottom:19px}
      main{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}
      article div{position:relative;overflow:hidden;height:${frame===150?428:370}px}
      img{position:absolute;width:${frame===150?"134%":"100%"};left:50%;top:${frame===150?"54%":"50%"};transform:translate(-50%,-50%)}
      p{font-size:25px;margin:16px 0 26px;text-align:center}
      </style><header><h1>Black tie</h1><small>WeBuy.AD &nbsp; ✦ &nbsp; ${caption}</small></header>${cells}`);
      await page.goto(pathToFileURL(join(dir,"proof.html")).href);
      await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));});
      await page.screenshot({path:join(dir,file+".jpg"),type:"jpeg",quality:96,fullPage:true});
      console.log(file,list.length*4);
    }
    const {unlinkSync}=await import("node:fs");
    if(existsSync(join(dir,"proof.html")))unlinkSync(join(dir,"proof.html"));
  } finally {await browser.close();}
}
function checkFilm(path,size,sound) {
  const {streams}=JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-of","json",path]));
  const v=streams.find(t=>t.codec_type==="video"),a=streams.find(t=>t.codec_type==="audio");
  assert.deepEqual([v.width,v.height,+v.nb_frames,v.codec_name],[size,size,192,"h264"]);
  assert(Math.abs(+v.duration-8)<.05);
  assert.equal(!!a,sound);
  if(sound)assert(a.channels===2 && Math.abs(+a.duration-8)<.06);
}
function collect(id) {
  const out=join(dir,id),src=plates(id),dest=movies(id);
  assert.equal(readFileSync(join(dest,"done"),"utf8"),id);
  const profile=JSON.parse(readFileSync(join(src,"profile.json")));
  assert.equal(profile.lenses.length,3);
  assert.equal(profile.telephoto,id.startsWith("15-pro-")&&!id.includes("max")?3:5);
  assert.equal("Camera Control" in profile.buttons,id.startsWith("16"));
  checkFilm(join(dest,"clean.mp4"),2048,false);
  checkFilm(join(dest,"preview.mp4"),720,true);
  checkFilm(join(dest,id+".mp4"),2048,true);
  if(process.argv.includes("--install")){
    mkdirSync("motion/cinema/films",{recursive:true});
    for(const small of [false,true])copyFileSync(join(dest,small?"preview.mp4":"clean.mp4"),join("motion/cinema",film(id,small)));
  }
  mkdirSync(out,{recursive:true});
  for(const name of [id+".blend","profile.json","0026.jpg","0062.jpg","0096.jpg","0150.jpg"])copyFileSync(join(src,name),join(out,name));
  for(const ext of [".mp4",".jpg"])copyFileSync(join(dest,id+ext),join(out,id+ext));
  const turn=join("motion/turn3d",id);
  if(existsSync(join(turn,"119.webp")))cpSync(turn,join(out,"turn"),{recursive:true});
  else if(!process.argv.includes("--only"))throw Error("Missing turn for "+id);
  console.log(id,"2K, 192 frames, stereo");
}
if(process.argv.includes("--proof"))await proof();
if(process.argv.includes("--only")) {
  const id=process.argv[process.argv.indexOf("--only")+1];
  assert(ids.includes(id));
  collect(id);
} else if(process.argv.includes("--build")){
  for (const id of ids)collect(id);
}
if(process.argv.includes("--build") || process.argv.includes("--page")){
  const html=readFileSync(new URL("./collection.html",import.meta.url),"utf8");
  write("Review.html",html.replace("/* typography */",css).replace("/* catalogue */",JSON.stringify(bodies.map(body=>({
    id:body,title:modelTitle(body),colors:models[body].map(c=>({id:c,name:finishTitle(c),tint:tints[c]}))
  })))));
}
