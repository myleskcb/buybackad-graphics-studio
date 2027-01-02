import {turnSize} from "../../motion/cinema/orbit.js";
// Assemble the movable, private review and inspect both encodes before
// installing only the clean product footage in the video maker.
import {readFileSync,writeFileSync,copyFileSync,existsSync,mkdirSync,cpSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {resolve,join} from "node:path";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {isTwelve,isThirteen,isFourteen,isFifteen,inventory as models,catalogId,film,devices,modelTitle,finishTitle,swatch,portable,orbit,byId,family} from "../../motion/cinema/models.js";
const root=resolve(process.argv[2] || "scratch_titanium"),dir=join(root,"out");
const seventeen=process.argv.includes("--seventeen");
const iphone11=process.argv.includes("--iphone11");
const twelve=process.argv.includes("--twelve");
const thirteen=process.argv.includes("--thirteen");
const fourteen=process.argv.includes("--fourteen");
const fifteen=process.argv.includes("--fifteen");
const sixteen=process.argv.includes("--sixteen");
const ringSwitch=iphone11||twelve||thirteen||fourteen||fifteen;
const standard=ringSwitch||sixteen||process.argv.includes("--standard");
const eleven=process.argv.includes("--eleven"),mac=process.argv.includes("--mac");
const studio=eleven||mac||process.argv.includes("--portable");
const ids=studio?Object.keys(byId).filter(id=>{
  if(mac)return family(id)==="mac";
  if(eleven)return byId[id].model.endsWith("-11");
  return family(id)!=="iphone";
}):devices.filter(id=>{
  if(id==="14-pro-max-gold")return false;
  if(byId[id].model==="11")return iphone11;
  if(isTwelve(byId[id].model))return twelve;
  if(isThirteen(byId[id].model))return thirteen;
  if(isFourteen(byId[id].model))return fourteen;
  if(isFifteen(byId[id].model))return fifteen;
  if(ringSwitch)return false;
  if(standard)return id.startsWith("iphone-")&&id.startsWith("iphone-16-")===sixteen;
  return !id.startsWith("iphone-")&&id.startsWith("17-pro-")===seventeen;
});
const bodies=[...new Set(ids.map(id=>byId[id].model))];
if(studio){
  const catalogue=JSON.parse(readFileSync(new URL("studio_devices.json",import.meta.url)));
  assert.deepEqual(Object.keys(catalogue).sort(),Object.keys(portable).sort());
  for(const [body,[name,,colors]] of Object.entries(catalogue)){
    assert.equal(modelTitle(body),name);
    assert.deepEqual(models[body],Object.keys(colors));
    for(const [id,color] of Object.entries(colors))assert.equal(swatch(body,id),"#"+color);
  }
}
const plates=id=>join(root,standard?"plates":"film",id),movies=id=>join(root,studio?"finished":"videos",id);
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
    const shots=studio?[
      ["iPads",150,"iPads  /  "+ids.filter(id=>family(id)==="ipad").length+" finishes","ipad"],["MacBooks",150,"MacBooks  /  "+ids.filter(id=>family(id)==="mac").length+" finishes","mac"],
      ["Cameras",26,"iPad  /  Camera detail","ipad"],["Keys",26,"MacBook  /  Keyboard","mac"],
      ["Connectors",96,"iPad  /  USB-C","ipad"],["Ports",62,"MacBook  /  Ports","mac"],
      ["Controls",62,"iPad  /  Edges and buttons","ipad"],["Lids",96,"MacBook  /  Lid","mac"]
    ]:[["Lineup",150,iphone11?"iPhone 11":twelve?"iPhone 12 &amp; 12 mini":thirteen?"iPhone 13 &amp; 13 mini":fourteen?"iPhone 14 &amp; 14 Plus":fifteen?"iPhone 15 &amp; 15 Plus":sixteen?"iPhone 16 &amp; 16 Plus":standard?"iPhone 17 &amp; Air":seventeen?"iPhone 17 Pro &amp; Pro Max":"Titanium collection"],["Lenses",standard&&!iphone11?47:26,standard?"Camera detail":"Three lenses"],["Buttons",62,ringSwitch?"Ring/Silent and volume":"Action and volume"],["Controls",96,ringSwitch?"Side button":standard?"Camera Control":"Side button  /  Camera Control"]];
    for(const [file,frame,caption,group] of shots) {
      const still=id=>iphone11||studio||(ringSwitch&&frame===150)?join(movies(id),frame+".jpg"):join(plates(id),String(frame).padStart(4,"0")+".jpg");
      const list=bodies.filter(b=>(!group||family(b)===group)&&models[b].every(c=>existsSync(still(b+"-"+c))));
      if(group==="mac")list.sort((a,b)=>models[b].length-models[a].length||a.localeCompare(b));
      if(!list.length)continue;
      function details(body){
        if(!body.startsWith("tab-pro-") || list.filter(b=>models[b].length===2).length%2===0)return "";
        const shots=frame===150?[[26,"Camera"],[96,"USB-C"]]:[[150,"Wide"],[frame===62?26:62,frame===62?"Camera":"Buttons"]];
        return `<section style="grid-column:span 2"><h2>${modelTitle(body)} &nbsp;·&nbsp; Details</h2><main style="grid-template-columns:1fr 1fr">${shots.map(([n,label],i)=>{
          const finish=models[body][i],img=pathToFileURL(join(movies(body+"-"+finish),n+".jpg"));
          return `<article><div><img style="width:${n===150?118:100}%;top:50%" src="${img}"></div><p>${finishTitle(finish,body)} &nbsp;·&nbsp; ${label}</p></article>`;
        }).join("")}</main></section>`;
      }
      const cells=list.map(body=>`<section style="grid-column:span ${models[body].length}"><h2>${modelTitle(body)}</h2><main style="grid-template-columns:repeat(${models[body].length},1fr)">${models[body].map((c,i)=>{
        const name=body+"-"+c;
        const img=pathToFileURL(still(name));
        return `<article><div><img src="${img}"></div><p><span class="dot" style="--tone:${swatch(body,c)}"></span>${finishTitle(c,body)}</p></article>`;
      }).join("")}</main></section>${details(body)}`).join("");
      write("proof.html",`<!doctype html><meta charset="utf-8"><style>${css}
      body{padding:44px 52px}header{padding-bottom:36px}h1{font-size:78px}
      header small{font-size:22px}section{border-top:1px solid #765c3d;padding-top:27px;margin-bottom:12px}
      h2{font:32px Label;letter-spacing:-.01em;margin-bottom:19px}
      .rows,main{display:grid;grid-template-columns:repeat(${iphone11||twelve||thirteen||fourteen?6:standard?5:seventeen?3:4},1fr);gap:9px}
      article div{position:relative;overflow:hidden;height:${frame===150?428:370}px}
      img{position:absolute;width:${frame===150?group==="mac"?"127%":"134%":"100%"};left:50%;top:${frame===150?"54%":"50%"};transform:translate(-50%,-50%)}
      p{font-size:25px;margin:16px 0 26px;text-align:center}
      </style><header><h1>Black tie</h1><small>WeBuy.AD &nbsp; ✦ &nbsp; ${caption}</small></header><div class="rows">${cells}</div>`);
      await page.goto(pathToFileURL(join(dir,"proof.html")).href);
      await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));});
      await page.screenshot({path:join(dir,file+".jpg"),type:"jpeg",quality:96,fullPage:true});
      console.log(file,list.reduce((n,b)=>n+models[b].length,0));
    }
    const {unlinkSync}=await import("node:fs");
    if(existsSync(join(dir,"proof.html")))unlinkSync(join(dir,"proof.html"));
  } finally {await browser.close();}
}
function checkFilm(path,size,sound,frames=192) {
  const {streams}=JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-of","json",path]));
  const v=streams.find(t=>t.codec_type==="video"),a=streams.find(t=>t.codec_type==="audio");
  assert.deepEqual([v.width,v.height,+v.nb_frames,v.codec_name],[size,size,frames,"h264"]);
  assert(Math.abs(+v.duration-frames/24)<.05);
  assert.equal(!!a,sound);
  if(sound)assert(a.channels===2 && Math.abs(+a.duration-8)<.06);
}
function collect(id) {
  const out=join(dir,id),src=plates(id),dest=movies(id);
  assert.equal(readFileSync(join(dest,"done"),"utf8"),id);
  if(studio){
    checkFilm(join(dest,"turn.mp4"),turnSize,false,120);
  } else {
    const profile=JSON.parse(readFileSync(join(src,"profile.json")));
    if(standard){
      const air=id.startsWith("iphone-air-");
      assert.equal(profile.lenses.length,air?1:2);
      assert.equal(profile.depth,iphone11?8.3:twelve?7.4:thirteen?7.65:ringSwitch||sixteen?7.80:air?5.64:7.95);
      assert.equal("Ring/Silent" in profile.buttons,ringSwitch);
      assert.equal(profile.telephoto,null);
    }else{
      assert.equal(profile.lenses.length,3);
      assert.equal(profile.telephoto,seventeen?4:id.startsWith("15-pro-")&&!id.includes("max")?3:5);
    }
    assert.equal("Camera Control" in profile.buttons,/^(1[67]-|iphone-)/.test(id));
  }
  checkFilm(join(dest,"clean.mp4"),2048,false);
  checkFilm(join(dest,"preview.mp4"),720,true);
  if(iphone11)checkFilm(join(dest,"small.mp4"),720,false);
  checkFilm(join(dest,id+".mp4"),2048,true);
  if(process.argv.includes("--install")){
    mkdirSync("motion/cinema/films",{recursive:true});
    if(studio)copyFileSync(join(dest,"turn.mp4"),join("motion/cinema",orbit(id)));
    for(const small of [false,true])copyFileSync(join(dest,small?(iphone11?"small.mp4":"preview.mp4"):"clean.mp4"),join("motion/cinema",film(id,small)));
  }
  mkdirSync(out,{recursive:true});
  if(studio){
    if(process.argv.includes("--build"))assert(existsSync(join(out,id+".blend")),"Run scenes.py for "+id);
    copyFileSync(join(dest,"turn.mp4"),join(out,"turn.mp4"));
    for(const n of ["26","62","96","150"])copyFileSync(join(dest,n+".jpg"),join(out,n.padStart(4,"0")+".jpg"));
  }else for(const name of [...(ringSwitch&&!iphone11?["0047.jpg"]:[]),id+".blend","profile.json","0026.jpg","0062.jpg","0096.jpg","0150.jpg"]){
    const graded=(iphone11&&name.endsWith(".jpg"))||(ringSwitch&&name==="0150.jpg");
    const input=graded?join(dest,name.replace(/^0+/,"")):join(src,name);
    copyFileSync(input,join(out,name));
  }
  for(const ext of [".mp4",".jpg"])copyFileSync(join(dest,id+ext),join(out,id+ext));
  if(!studio){
    const turn=join("motion/turn3d",catalogId(id));
    if(existsSync(join(turn,"119.webp")))cpSync(turn,join(out,"turn"),{recursive:true});
    else if(!process.argv.includes("--only"))throw Error("Missing turn for "+id);
  }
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
  const fronts=(eleven||seventeen||standard) && ids.every(id=>existsSync(join(dir,id,"Front.mp4")));
  const branded=ringSwitch&&fronts&&ids.every(id=>existsSync(join(dir,id,"Custom.mp4"))&&existsSync(join(dir,id,"Custom.jpg")));
  if(fronts)for(const id of ids)checkFilm(join(dir,id,"Front.mp4"),2048,true);
  if(mac||seventeen||standard)for(const id of ids){
    checkFilm(join(dir,id,id+".mp4"),2048,true);
    if(mac)checkFilm(join(dir,id,"turn.mp4"),turnSize,false,120);
    if(existsSync(join(dir,id,"Custom.mp4")))checkFilm(join(dir,id,"Custom.mp4"),2048,true);
  }
  const sheets=standard?["Finishes","Detail","Compare","Profile","Lineup","Lenses","Buttons","Controls"]:seventeen?["Cosmic-Orange","Finishes","Detail","Compare","Lineup","Lenses","Buttons","Controls"]:
    mac?["Finishes","Compare","Wallpapers","Detail","MacBooks","Keys","Ports","Lids"]:
    eleven?["Finishes","Detail","Compare","Wallpapers","iPads","Cameras","Controls","Connectors"]:
    studio?["iPads","MacBooks","Cameras","Keys","Connectors","Ports","Controls","Lids"]:
    ["Lineup","Lenses","Buttons","Controls"];
  const links=sheets.filter(f=>existsSync(join(dir,f+".jpg"))).map(f=>`<a href="${f}.jpg">${f}</a>`);
  if((seventeen||standard)&&existsSync(join(dir,"Collection.mp4")))links.unshift('<a href="Collection.mp4">Collection film</a>');
  if(ringSwitch&&existsSync(join(dir,"iPhones.LA.jpg")))links.unshift('<a href="iPhones.LA.jpg">All branded displays</a>');
  if(existsSync(join(dir,"Studio.html")))links.unshift('<a href="Studio.html">Interactive studio</a>');
  if(existsSync(join(dir,"Color.jpg")))links.push('<a href="Color.jpg">Finish comparison</a>');
  if(existsSync(join(dir,"Screen-logo.png")))links.push('<a href="Screen-logo.png" download>Screen logo PNG</a>');
  if(mac||seventeen||standard)for(const id of ids){
    if(branded||!existsSync(join(dir,id,"Custom.mp4")))continue;
    const {color,model}=byId[id];
    links.push(`<a href="${id}/Custom.mp4">PNG film · ${seventeen||standard?modelTitle(model):finishTitle(color,model)}</a>`);
  }
  const catalogue=bodies.map(body=>({
    id:body,title:modelTitle(body),family:family(body),fronts,branded,
    colors:models[body].map(c=>({id:c,name:finishTitle(c,body),tint:swatch(body,c)}))
  }));
  write("Review.html",html.replace("/* typography */",css)
    .replaceAll("{{title}}",iphone11?"iPhone 11":twelve?"iPhone 12 &amp; 12 mini":thirteen?"iPhone 13 &amp; 13 mini":fourteen?"iPhone 14 &amp; 14 Plus":fifteen?"iPhone 15 &amp; 15 Plus":sixteen?"iPhone 16 &amp; 16 Plus":standard?"iPhone 17 &amp; iPhone Air":seventeen?"iPhone 17 Pro &amp; Pro Max":mac?"MacBook collection":eleven?"11″ iPad Air &amp; Pro":studio?"iPad &amp; MacBook":"Titanium collection")
    .replace("{{compare}}","Compare all "+ids.length)
    .replace("{{links}}",links.join(""))
    .replace("/* catalogue */",JSON.stringify(catalogue)));
}
