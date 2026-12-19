// Run against a local studio. Inspect the contact sheet, then use --encode.
// Use --christmas to export the early OfferUp run separately from the review files.
import puppeteer from "puppeteer-core";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { NEW_YEAR } from "../motion/season.js";
const christmas=process.argv.includes("--christmas");
const year=process.argv.includes("--new-year");
if(process.argv.includes("--publish") && (christmas===year || !process.argv.includes("--encode"))) {
  throw Error("Use --encode and exactly one of --christmas or --new-year before --publish");
}
// Dated iPhones LA releases own their badge. Never install a brand in the
// library or in other customers' styles. Keep old staged files out of a rebuild.
const dated=christmas||year;
const mark=dated?"data:image/png;base64,"+fs.readFileSync(new URL("brands/iphones-la.png",import.meta.url)).toString("base64"):"";
const sets=["clock","orbit","toast","lights","orbit","deco","lights","clock","deco","orbit","toast","lights","pine","parcel","globe","frost",
  "parcel","pine","globe","mint","snow","box","pine","parcel"];
const root=christmas?".render/stage-christmas":year?".render/stage-ny":".render/season", publish="assets/offerup-ny27";
fs.mkdirSync(root,{recursive:true});
const day=[30,30,31,31,101,101,102,102,103,103,28,29,25,26,27,28];
const looks = [...NEW_YEAR, ...[
  ["Parcel red","red_yellow"],["Pine window","green_gold"],["Winter glass","midnight_cyan"],["Candlelight","black_gold"],
  ["Night shift","purple_gold"],["Local light","navy_gold"],["Spec sheet","midnight_cyan"],["Double take","teal_orange"],
  ["Blue label","navy_orange"],["After hours","black_gold"],["Clean slate","navy_gold"],["Quick quote","white_on_pink"],
  ["The lineup","green_gold"],["Streetlight","black_gold"],["Flip side","purple_gold"],["California gold","navy_gold"]
].map(([name,palette],i)=>({name,palette,id:"s"+(i+17)}))];
const concepts=[
  [3,"COUNTDOWN|TO 2027","A countdown between two phones opens into a midnight clock."],
  [2,"NEW YEAR|NEW ANGLE","A silver edge turns toward the viewer as rings cross the lens."],
  [4,"CHEERS TO|A NEW YEAR","Champagne bubbles climb past a softly lit phone."],
  [5,"OLD PHONE?|NEW YEAR.","One finish sweeps out to reveal another across a neon street."],
  [0,"FRESH START|FOR 2027","A tight lens shot pulls back into blue hour."],
  [6,"HELLO|2027","Paired phones lift through gold Art Deco frames."],
  [1,"NEW YEAR|NEW COLOR","Two finishes move together under pink ribbons."],
  [3,"READY FOR|2027?","A green clock counts down into a fan of gold."],
  [7,"RING IN|2027","A lineup advances under a curtain of cool sparks."],
  [2,"TURN THE|YEAR","The phone turns like a page on a violet street."],
  [6,"NEW YEAR|FRESH CASH","Copper light rises with the phones and breaks into a fountain."],
  [4,"WELCOME|2027","A stage light catches the hero under falling gold."],
  [1,"HOLIDAY|UPGRADE?","Warm lights and a duet of phones bridge two holidays."],
  [6,"GOT A NEW|iPHONE?","Gift bows rise from below in a red holiday reveal."],
  [0,"WINTER|UPGRADE?","A frosted camera close-up opens into a cool blue offer."],
  [3,"HOLIDAY|COUNTDOWN","Snow drifts through the last few ticks before midnight."],
  [6,"GIFTED AN|iPHONE?","A wrapped pair rises like a present."],
  [1,"HOLIDAY|CASH","A warm window display pairs contrasting models."],
  [2,"LET IT|SNOW","Glassy edges turn against a winter sky."],
  [4,"HAPPY|HOLIDAYS","A single spotlight sets off warm gold and falling snow."],
  [5,"OLD PHONE?|GET CASH.","A sideways cut trades one color for another on a night street."],
  [0,"LONG|BEACH","A lens pulls out over a city at sunset."],
  [2,"SEE YOUR|OPTIONS","A precise profile turn matches a circuit board pulse."],
  [1,"ONE OR|TWO?","Two finishes arrive from opposite sides on a syncopated beat."],
  [0,"GOT AN|iPHONE?","The camera pulls off the glass to a blue and orange offer."],
  [4,"TIME TO|SELL?","A dark room and slow spotlight give the device center stage."],
  [6,"NEW PHONE?|SELL THE OLD.","Two devices lift off to expose the offer behind them."],
  [5,"TEXT FOR|A QUOTE","A brisk color exchange cuts straight to the phone number."],
  [7,"PICK YOUR|FINISH","Two phones fan out and one finish comes forward."],
  [2,"YOUR PHONE|AFTER DARK","A slow metallic turn follows a passing car."],
  [5,"MAKE THE|SWITCH","Two phones trade places on an electronic downbeat."],
  [4,"LOCAL|BUYERS","Golden hour and a floating hero lead into a local offer."],
];
const clips=["city_aerial","phone_light","city_gold","neon_street","city_gold","phone_light","neon_street","circuit","city_aerial","neon_street","circuit","city_gold","city_gold","phone_light","circuit","city_aerial"];
const ids=["17-pro-max-silver","17-pro-max-deep-blue","17-pro-max-cosmic-orange","16-pro-max-white","16-pro-max-desert","15-pro-max-blue"];
// Reuse the reviewed cuts with OfferUp copy and the Christmas music library.
const holidayDays=[19,19,20,21,22,23,24,24];
if(year)looks.splice(16);
if(christmas) {
  looks.splice(24);
  const rest=[["City lights","green_gold","HOLIDAY|CASH"],["Frosted lens","midnight_cyan","WINTER|UPGRADE?"],["Silver bells","navy_gold","HAPPY|HOLIDAYS"],["Gift exchange","red_yellow","NEW PHONE?|SELL THE OLD."]];
  rest.forEach(([name,palette,hook],i)=>{
    Object.assign(looks[i+20],{name,palette});
    concepts[i+20][1]=hook;
  });
  holidayDays.forEach((_,j)=>{looks[j+16].id="xm0"+(j+1);});
}
const browser=await puppeteer.launch({executablePath:process.env.CHROME||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true,protocolTimeout:0,args:["--autoplay-policy=no-user-gesture-required","--disable-background-timer-throttling"]});
try {
 const page=await browser.newPage();
 page.on("console",m=>{if(!m.text().startsWith("Canvas2D") && (m.type()==="warn" || m.type()==="error")) console.error(m.text().slice(0,210));});
 page.on("pageerror",e=>console.error(e.message));
 await page.goto(new URL("tools/feed-stills/",process.env.GFX_BASE||"http://127.0.0.1:8899/").href);
 await page.evaluate(async src=>{
   if(src){const img=new Image();img.src=src;await img.decode();window.shopLogo=img;}
   const [E,F,K,A,X,S]=await Promise.all(["engine","fullad","catalog","audio","export","season"].map(m=>import("/motion/"+m+".js")));
   Object.assign(window,{E,F,K,A,X,S,...await E.loadPhones("/motion/phones/")});
 },mark);
 for(let i=christmas?16:0;i<looks.length;i++){
  if (process.env.ONLY && !process.env.ONLY.split(",").includes(String(i+1))) continue;
  const look=looks[i], [shot,copy,idea]=concepts[i], encode=process.argv.includes("--encode"), file=root+"/"+look.id;
  const date=christmas?String(20261200+holidayDays[i-16]):day[i] ? String(day[i]<100?20261200+day[i]:20270000+day[i]) : null;
  if(encode&&fs.existsSync(file+".json")&&!process.env.ONLY&&!process.argv.includes("--rebuild")) continue;
  const size=date?1080:720;
  const result=await page.evaluate(async({look,shot,copy,i,ids,clip,size,encode,christmas,stage})=>{
    const {E,F,K,A,X,S,phones,index}=window;
    const ny=i<16, winter=christmas||(i>=16&&i<20), duet=[1,3,5,6,7].includes(shot);
    const season=ny?"new_year":winter?"christmas":"off";
    const mix=christmas||i<20 ? "auto" : ["kinetic","bright","auto","rhythm","auto","editorial","kinetic","bright","auto","editorial","auto","cinema"][i-20];
    const selection=christmas ? ["halls_brass","tree_soul","king_swing","kings_horns","king_walk","tree_guitar","kings_lift","halls_answer"][i-16]
      : ny ? ["nye_finale","nye_piano","nye_flute","nye_sax","nye_piano","nye_finale","nye_flute","nye_sax","nye_piano","nye_sax","nye_finale","nye_flute","nye_sax","nye_piano","nye_flute","nye_finale"][i] : null;
    const trim=christmas ? {season_icon:["cane","tree","snowman","tree","cane","snowman","tree","cane"][i-16],
      snow:i%2?"settled":"build",sfx_volume:.34,music_volume:.78} : ny ? {sfx_volume:.43,music_volume:.78}: {};
    if(selection)trim.track=selection;
    const base={...K.DEFAULT_STYLE,...trim,mix,take:i===20?2:0,lang:"en",aspect:"1:1",duration:8,marketplace:ny||christmas?"offerup":"",number:ny||christmas?"MESSAGE US":"(562) 999-4994",headline:i%3===1?"CASH FOR iPHONES":"WE BUY iPHONES",
      area:"Long Beach, CA",biz:"iPhones LA",feed_where:"LONG BEACH",number_label:ny||christmas?"GET AN OFFER":"CALL OR TEXT",
      feed_line:ny?(look.winter?"HOLIDAY CASH • NEW YEAR":"HAPPY NEW YEAR"):winter?"HAPPY HOLIDAYS":"LOCAL BUYERS",feed_burst:christmas?"":ny?"2027":winter?"CASH!":"TODAY",
      points:["Used, Broken, Sealed","Cracked, Used, New","New, Used, Damaged","Sealed, Open Box, Used"][i%4],
      phones:[ids[i%ids.length],...(duet?[ids[(i+3+(i%2))%ids.length]]:[])],season,festive:look.id,melody:winter?["jingle_bells","we_wish","joy_to_world","carol_bells"][(i-16)%4]:"none",voice:"off",spot:true,shot,spot_copy:copy};
    if(stage)Object.assign(base,{
      season_stage:stage,feed_burst:"",number_label:"FOR AN OFFER",
      headline:i%3===1?"Cash for iPhones":"We buy iPhones"
    });
    let ad,st,check;
    const fits=()=>ad.spot && ad.phones.length===base.phones.length &&
      (stage ? ad.stage?.logo && ad.stage.s.key===stage && (!ad.stage.s.clip || ad.groundClip===ad.stage.s.clip) : ad.groundClip);
    for(let a=0;a<40;a++){
      const seed=251210+i*53+a+(winter ? (i-16+3-(251210+i*53)%3)%3 : 0);
      st=F.fullStyle({...base,seed},seed,index,{palette:look.palette,type_pair:["block","tech","grotesk","speed","house","stadium","pop","street"][i%8],...(christmas?{full_chips:i%2?"tab":"pill"}:{}),photo_treat:"grade",ground_kind:"moving",ground_clip:"clip_"+clip,feed_icon:"",outro:i%2?"settle":"end_card",end_face:"back"},["duration","lang","voice","season",...(selection?["track"]:[]),...(winter?["melody"]:[])],{moving:true});
      await F.fullGroundReady(st); await E.loadFonts(E.fontsFor(st));
      ad=new F.FullAd(stage?{...st,claim_logo:window.shopLogo}:st,{phones},size,size);
      check=F.fullPreflight(ad,F.fullStill(ad));
      if (!a && !check.ok) console.warn(look.id,JSON.stringify(check.findings));
      if(stage&&!ad.stage)throw Error(look.id+" "+ad.stageNote);
      if (check.ok && fits()) break;
    }
    if (!check.ok || !fits()) throw Error([look.id,!!ad.spot,ad.groundClip,JSON.stringify(check.findings)].join(" "));
    if(selection && (st.track!==selection || !await (await import("/motion/music.js")).sampleBuffer("tracks/"+selection))) throw Error("Recording unavailable: "+selection+" saw "+st.track);
    const fire=S.bursts(ad), t=fire.filter(e=>e.t+.39<(ad.tOutro??8)-.15&&e.t>ad.spot.end+.83).at(-1)?.t ?? 4.7;
    const frame=Math.round((t+.39)*30);
    const info={stage,logo:!!ad.stage?.logo,icon:stage||ad.burst?.ornament,snow:st.snow,seed:st.seed,products:F.renderedProducts(ad),texts:[st.headline,st.feed_line,st.points,st.number_label,st.number,st.feed_claim,st.feed_where,st.feed_burst],clip:ad.groundClip,cut:ad.spot.end,fire:fire.map(e=>e.t),frame,track:st.track,lead:st.lead,melody:st.melody,kit:st.sound_kit,outro:ad.tOutro,direction:st.direction,tempo:st.bpm};
    if (!encode) {
      const c=E.canvas(900,300),cx=c.getContext("2d"),src=E.canvas(size,size);
      for (const [j,time] of [.85,frame/30,7.86].entries()){
        ad.frame(src.getContext("2d"),time,{subsMove:1,subsFly:1});cx.drawImage(src,j*300,0,300,300);
      }
      return {...info,data:c.toDataURL("image/jpeg",.91)};
    }
    const audioBuf=await A.renderSoundtrack(ad);
    const out=await X.exportMp4(ad,()=>{},{fps:30,audioBuf});
    if(!out.audio)throw Error("Missing audio");
    return {...info,level:A.loudness(audioBuf),motion:out.motion,data:await new Promise(res=>{let r=new FileReader();r.onload=()=>res(r.result);r.readAsDataURL(out.blob)})};
  },{look,shot,copy,ids,i,clip:i<16?clips[i]:["phone_light","city_gold","city_aerial","neon_street","neon_street","city_gold","circuit","phone_light","city_aerial","phone_light","circuit","city_gold","city_aerial","neon_street","circuit","city_gold"][i-16],size,encode,christmas,stage:dated?sets[i]:null});
  const {data,...meta}=result;
  fs.writeFileSync(file+(encode?".raw.mp4":".jpg"),Buffer.from(data.split(",")[1],"base64"));
  console.log(look.id,meta.seed,meta.melody,meta.clip,meta.level||"proof");
  if(!encode)continue;
  const run=(...args)=>execFileSync("ffmpeg",["-loglevel","error","-y",...args]);
  run("-i",file+".raw.mp4","-vf","format=yuv420p","-c:v","libx264","-preset","fast","-crf",date?"19":"22","-threads","4","-movflags","+faststart","-c:a","aac","-b:a","192k",file+".mp4");
  run("-i",file+".mp4","-vf","select=eq(n\\,"+meta.frame+")","-frames:v","1","-q:v","1",file+".poster.jpg");
  const asset=f=>({digest:createHash("sha256").update(fs.readFileSync(f)).digest("hex"),bytes:fs.statSync(f).size,width:size,height:size});
  const image=asset(file+".poster.jpg"), video={...asset(file+".mp4"),seconds:8,format:"mp4"};
  const pair_id="webuy-"+(date?"ny"+date+"-":"")+image.digest.slice(0,12)+"-"+video.digest.slice(0,12);
  image.filename=pair_id+".jpg"; video.filename=pair_id+".mp4";
  fs.writeFileSync(file+".json",JSON.stringify({...look,shot,idea,date,pair_id,image,video,...meta},null,2));
 }
 if(process.argv.includes("--publish")){
  fs.mkdirSync(publish,{recursive:true});
  const manifest=(christmas?looks.slice(16):looks.slice(0,16)).map(({id})=>{
    const {image,video,pair_id,date,products,texts,name,frame}=JSON.parse(fs.readFileSync(root+"/"+id+".json"));
    if(christmas || year) {
      const m=JSON.parse(fs.readFileSync(root+"/"+id+".json"));
      if(!m.logo || !m.stage || !m.motion.ok || !m.track || m.track==="none" || Math.abs(m.level+16)>.5 || !texts.includes("MESSAGE US")) throw Error(id);
      if(christmas && (m.direction!=="Christmas" || !m.icon || date!==String(20261200+holidayDays[+id.slice(2)-1]))) throw Error(id);
    }
    fs.copyFileSync(root+"/"+id+".mp4",publish+"/"+video.filename);
    fs.copyFileSync(root+"/"+id+".poster.jpg",publish+"/"+image.filename);
    return {id,name,date,products,texts,pair_id,image,video,frame};
  });
  fs.writeFileSync(christmas?"netlify/lib/christmas26.mjs":"netlify/lib/ny27.mjs","// Generated by scripts/season_spots.mjs "+(christmas?"--christmas ":year?"--new-year ":"")+"--encode --publish\nexport default "+JSON.stringify(manifest,null,2)+";\n");
 }
} finally {await browser.close();}
