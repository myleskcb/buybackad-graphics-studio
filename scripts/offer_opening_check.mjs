// Inspect the actual type runs and image transforms the player paints.
// This catches a frame with a visible product and only a tiny one-line title.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const base = (process.env.GFX_BASE || "http://127.0.0.1:8931").replace(/\/$/, "");
assert(["localhost","127.0.0.1"].includes(new URL(base).hostname));
const out = "scratch_opening";
mkdirSync(out, {recursive:true});
const {recipes} = JSON.parse(readFileSync("motion/recipes.json"));
const pixel = recipes.filter(r=>r.subject==="pixel");
assert(pixel.length && pixel.every(r=>r.words.tag?.endsWith("PRO / PRO XL")));
const browser=await chromium.launch({channel:"chrome"});
try {
  const page=await browser.newPage();
  await page.goto(base+"/motion/", {waitUntil:"domcontentloaded"});
  await page.exposeFunction("proof",(file,data)=>writeFileSync(out+"/"+file, Buffer.from(data.split(",")[1],"base64")));
  const results=await page.evaluate(async encode=>{
    const [E,F,C,A,X] = await Promise.all(["engine","fullad","catalog","accents","export"].map(v=>import("/motion/"+v+".js")));
    const check = (ok,msg)=>{ if(!ok) throw Error(msg); };
    const {subjects} = await (await fetch("/motion/subjects.json")).json();
    const frames=[];
    for(const [subject,models,prefix] of [["pixel","PRO / PRO XL","pixel-11-pro-"],["galaxy","PLUS / ULTRA","galaxy-s26-ultra-"]]) {
    const s = subjects.find(s=>s.key===subject);
    const {ids,assets}=await F.loadSubjectSet({...s,pool:[]},0,"/assets/cutouts/");
    const a={phones:assets,index:[],accents:await A.loadAccents("/assets/cutouts/")};
    await E.turn3dReady(ids);
    const seed=125;
    for (const [aspect,W,H] of [["1:1",1080,1080],["4:5",720,900],["9:16",720,1280],["16:9",1280,720]]) {
      for(const lang of ["en","es"]) {
        const headline=(lang==="es"?s.heads_es:s.heads)[0],tag=(lang==="es"?s.models_es:s.models).toUpperCase();
        const inputs={...C.DEFAULT_STYLE,headline,subject,subject_set:1,phones:ids,tag,lang,aspect,
          number:"(562) 999-4994",duration:10,shot:2,spot:true,hook:"none",number_label:lang==="es"?"LLAMA O ESCRIBE":"CALL OR TEXT",
          points:"",feed_claim:"",feed_burst:"",feed_icon:"",feed_where:""};
        const st=F.fullStyle(inputs,seed,[],{ground_kind:"house"},new Set(["headline","tag","number","hook","phones","shot","spot","number_label"]));
        Object.assign(st,{spot:true,shot:2,hook:"none",duration:10,track:"none",no_music:true});
        st.colors={ground:"#ffef86",light:"#fff8b2",ink:"#0d1e3e",accent:"#25549f",plate:"#0d1e3e",plate_ink:"#ffef86",hot:"#25549f"};
        await F.fullGroundReady(st);
        await E.loadFonts([...E.fontsFor(st),"franklin"]);
        const ad=new F.FullAd(st,a,W,H),c=document.createElement("canvas");
        c.width=W;c.height=H;
        const ctx=c.getContext("2d"), words=[], poses=[], views=new Set();
        check(ad.spot?.offer, "Missing offer opening");
        const fill=ctx.fillText.bind(ctx), image=ctx.drawImage.bind(ctx);
        ctx.fillText=(text,x,y,...rest)=>{
          if(ctx.globalAlpha>.95){
            const m=ctx.measureText(text), v=ctx.getTransform();
            const lo=v.transformPoint({x:x-m.actualBoundingBoxLeft,y:y-m.actualBoundingBoxAscent});
            const hi=v.transformPoint({x:x+m.actualBoundingBoxRight,y:y+m.actualBoundingBoxDescent});
            words.push({text,x:lo.x,y:lo.y,r:hi.x,b:hi.y});
          }
          return fill(text,x,y,...rest);
        };
        ctx.drawImage=(img,...args)=>{
          if(img.src?.includes("/angles/"+prefix)){
            poses.push(ctx.getTransform().toString());
            views.add(img.src);
          }
          return image(img,...args);
        };
        const key=(subject==="pixel"?"":"galaxy-")+aspect.replace(":","-")+"-"+lang;
        for(const time of [0,.33,.88,1.12]){
          words.length=0;
          ad.frame(ctx,time);
          const text=words.map(o=>o.text).join(" ");
          check(text.includes(headline)&&text.includes(models)&&text.includes(ad.num.text),key+" "+text);
          const runs=words.slice(-ad.spot.type.lines.length-ad.spot.type.tag.length-2);
          for (const [i,r] of runs.entries()){
            check(r.x>=0&&r.r<=W&&r.y>0&&r.b<H,key+" clipped "+r.text);
            if(i)check(runs[i-1].b<r.y,key+" type collision "+r.text);
          }
          check(runs[ad.spot.type.lines.length-1].b-runs[0].y>.19*Math.min(W,H),key+" small title");
          if(!time)await proof(key+".jpg",c.toDataURL("image/jpeg",.97));
        }
        check(new Set(poses).size===4&&views.size>=4,key+" motion missing");
        ctx.fillText=fill;ctx.drawImage=image;
        for(const t of [ad.spot.end-.1,ad.spot.end,ad.spot.end+.1,4,8]) ad.frame(ctx,t);
        const adStill=F.fullStill(ad).toDataURL();
        ad.spot=null;
        check(F.fullStill(ad).toDataURL()===adStill,key+" changed the still");
        frames.push(key);
        if(encode&&aspect==="1:1"&&lang==="en") {
          const movie=await X.exportMp4(new F.FullAd(st,a,W,H),()=>{},{audioBuf:null});
          const data=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(movie.blob);});
          await proof(subject==="pixel"?"Pixel.mp4":"Galaxy.mp4",data);
          check(movie.motion?.ok,JSON.stringify(movie.motion?.says));
        }
      }
    }
    }
    return frames;
  }, process.argv.includes("--encode"));
  console.log(results.join(", "), "opening and still checks passed");
} finally {await browser.close();}
