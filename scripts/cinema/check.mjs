// Local-only browser integration check. No account, purchase or posting.
import assert from "node:assert/strict";
import {androidIds} from "../../motion/cinema/android.js";
import {elevation} from "../../motion/cinema/orbit.js";
import {mkdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {chromium} from "playwright";
const base = (process.env.GFX_BASE || "http://127.0.0.1:8943").replace(/\/$/,"");
assert(["localhost","127.0.0.1"].includes(new URL(base).hostname));
const iphone11=process.argv.includes("--iphone11");
const twelve=process.argv.includes("--twelve");
const thirteen=process.argv.includes("--thirteen");
const fourteen=process.argv.includes("--fourteen");
const fifteen=process.argv.includes("--fifteen");
const sixteen=process.argv.includes("--sixteen");
const ringSwitch=iphone11||twelve||thirteen||fourteen||fifteen;
const standard=ringSwitch||sixteen||process.argv.includes("--standard");
const seventeen=standard||process.argv.includes("--seventeen");
const display=seventeen||process.argv.includes("--display");
const mac=process.argv.includes("--mac");
const subject=seventeen?"iphone":mac?"mac":display||process.argv.includes("--ipad")?"ipad":"iphone";
const [model,finish,product,name]={
  iphone:iphone11?["11","Purple","iPhones","iPhone 11"]:twelve?["12","Blue","iPhones","iPhone 12"]:thirteen?["13","Blue","iPhones","iPhone 13"]:fourteen?["14","Blue","iPhones","iPhone 14"]:fifteen?["15","Blue","iPhones","iPhone 15"]:sixteen?["iphone-16","Ultramarine","iPhones","iPhone 16"]:standard?["iphone-17","Lavender","iPhones","iPhone 17"]:seventeen?["17-pro","Cosmic Orange","iPhones","iPhone 17 Pro"]:["15-pro-max","Blue Titanium","iPhones","iPhone 15 Pro Max"],
  ipad:["tab-pro-13","Space Black","iPads","iPad Pro 13″"],
  mac:["book-pro-16","Space Black","MacBooks","MacBook Pro 16″"]
}[subject];
const dir = "scratch_cinema_check/"+(display?subject+"-display":subject);
mkdirSync(dir,{recursive:true});
const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage({viewport:{width:1280,height:900}});
  page.setDefaultTimeout(120000);
  page.on("pageerror",e=>console.error(e));
  page.on("console",m=>{if(m.type()==="warning" && !m.text().startsWith("Canvas2D"))console.log(m.text().slice(0,180));});
  await page.route("**/*",r=>r.request().url().startsWith(base+"/")? r.continue():r.abort());
  await page.addInitScript(()=>{
    const create=document.createElement.bind(document);
    document.createElement=(tag,...args)=>{
      const el=create(tag,...args);
      if(tag==="video")el.addEventListener("seeked",()=>{
        if(new URL(el.src,location.href).pathname.endsWith("-preview.mp4"))window.paintedTime=el.currentTime;
      });
      return el;
    };
    localStorage.setItem("pgfx_local_demo","1");
    localStorage.setItem("pgfx_motion_v1",JSON.stringify({full:true,style:{
      aspect:"1:1",duration:8,headline:"WE BUY iPHONES",feed_claim:"NORTH MOBILE",feed_where:"SEATTLE",
      number:"(206) 555-0178",number_label:"TEXT US",biz:"North Mobile",area:"Seattle, WA",
      seed:252060,phones:["15-pro-max-blue"],season:"off"
    }}));
  });
  await page.goto(base+"/motion/?edit=steps");
  await page.waitForSelector("#loading",{state:"hidden"});
  await page.click("#start-continue");
  await page.click("#tab-media");
  if(subject!=="iphone")await page.selectOption("#f-subject",subject);
  await page.click("#bt-launch");
  await page.waitForSelector("#bt-play:enabled");
  assert.equal(await page.inputValue("#bt-shop"),"North Mobile");
  const input = s=>page.inputValue("#bt-"+s);
  assert.equal(await input("number"),"(206) 555-0178");
  if(seventeen){
    await page.selectOption("#bt-model",model);
    await page.waitForSelector("#bt-make:enabled");
    assert.equal(await page.textContent("#bt-side"),ringSwitch?"Side button":"Camera Control");
  }
  assert.equal(await input("model"),model);
  assert.equal(await page.textContent("#bt-finish"),finish);
  if(display){
    assert(!await page.isChecked("#bt-hide-logo") && !await page.isChecked("#bt-show-logo"));
    assert(await page.isHidden("#bt-png"));
    assert.equal(await input("wall"),"native");
    assert.equal(await input("face"),"back");
    assert.equal(await page.locator("#bt-wall optgroup").nth(1).getAttribute("label"),
      mac?"macOS":seventeen?"iOS":"iPadOS");
    if(seventeen)assert.equal(await page.locator('#bt-wall optgroup[label="iOS"] option').count(),49);
    if(mac){
      assert(await page.isHidden("#bt-face"));
      assert.equal(await page.textContent("#bt-hide-text"),"Hide lid logo");
      assert.equal(await page.locator('#bt-wall optgroup[label="macOS"] option').count(),14);
    }else if(!seventeen)await page.selectOption("#bt-model","tab-air-11");
    await page.waitForSelector("#bt-make:enabled");
    // The slider moves before the video decodes. Wait for a painted frame
    // before sampling the inlay, including on a slow first seek.
    const ready=()=>page.waitForSelector("#bt-make:enabled",{timeout:30000});
    const shot=async time=>{
      await page.locator("#bt-time").evaluate((el,time)=>{
        el.value=time;
        el.dispatchEvent(new Event("input"));
      },time);
      await page.waitForFunction(time=>window.paintedTime===time,time);
    };
    const pixel=()=>page.locator("#bt-canvas").evaluate((c,[mac,seventeen,standard])=>{
      const back=document.querySelector("#bt-face").value==="back";
      return Array.from(c.getContext("2d").getImageData(mac?325:360,mac?308:seventeen?(back&&!standard?366:317):331,1,1).data);
    },[mac,seventeen,standard]);
    await shot(mac?4:6.25);
    const rear=await pixel();
    if(subject==="iphone"){
      assert(await page.isHidden("#bt-hide-logo") && await page.isDisabled("#bt-hide-logo"));
      assert.equal(await page.evaluate(async id=>{
        const {prepareLook}=await import("./cinema/displays.js");
        return (await prepareLook(id,{hide:true})).hide;
      },model+"-"+finish.toLowerCase().replaceAll(" ","-")),false);
    }else{
      await page.check("#bt-hide-logo");
      await ready();
      assert((await pixel()).some((v,i)=>Math.abs(v-rear[i])>12));
      await page.uncheck("#bt-hide-logo");
      await ready();
    }
    assert((await pixel()).every((v,i)=>Math.abs(v-rear[i])<=2));
    if(mac)await shot(6.25);
    else await page.selectOption("#bt-face","front");
    await ready();
    const front=await pixel();
    assert.notDeepEqual(front,rear);
    const wallpapers=await page.locator("#bt-wall option").evaluateAll(list=>list.map(item=>item.value));
    const studio = await page.locator('#bt-wall optgroup[label="Studio screens"] option')
      .evaluateAll(list=>list.map(option=>option.value));
    assert.deepEqual(studio, androidIds);
    assert.equal(wallpapers.length - studio.length, 77);
    for (const option of wallpapers){
      await page.selectOption("#bt-wall",option);
      await ready();
    }
    await page.selectOption("#bt-wall",mac?"mac-tahoe":seventeen?"17-pro-deep-blue":"16-pro-desert");
    await ready();
    if(seventeen){
      for(const key of iphone11?["11"]:twelve?["12-mini","12"]:thirteen?["13-mini","13"]:fourteen?["14-plus","14"]:fifteen?["15-plus","15"]:sixteen?["iphone-16-plus","iphone-16"]:standard?["iphone-air","iphone-17"]:["17-pro-max","17-pro"]){
        await page.selectOption("#bt-model",key);
        await ready();
        assert.equal(await input("wall"),"17-pro-deep-blue");
        assert.equal(await page.textContent("#bt-finish"),iphone11?"Purple":ringSwitch?"Blue":sixteen?"Ultramarine":standard?(key==="iphone-air"?"Sky Blue":"Lavender"):"Cosmic Orange");
      }
    }
    const swapped=await pixel();
    assert.notDeepEqual(front,swapped);
    await page.selectOption("#bt-set","ice");
    await ready();
    assert.deepEqual(await pixel(),swapped);
    await page.check("#bt-show-logo");
    await page.waitForSelector("#bt-png:visible");
    await page.setInputFiles("#bt-png",{name:"invalid.png",mimeType:"image/png",buffer:Buffer.from("Bad image")});
    await page.waitForFunction(()=>document.querySelector("#bt-status").textContent.includes("4096"));
    assert(await page.isDisabled("#bt-make"));
    // An unmistakable opaque centre with clear edges, created in the browser.
    const png=await page.evaluate(()=>{
      const c=document.createElement("canvas"),x=c.getContext("2d");
      c.width=c.height=100;
      x.fillStyle="#00ff00";x.fillRect(20,20,60,60);
      return c.toDataURL().split(",")[1];
    });
    await page.setInputFiles("#bt-png",{name:"test.png",mimeType:"image/png",buffer:Buffer.from(png,"base64")});
    await ready();
    assert((await pixel())[1]>240);
    await page.uncheck("#bt-show-logo");
    await ready();
    assert.deepEqual(await pixel(),swapped);
    await page.check("#bt-show-logo");
    await ready();
    if(subject!=="iphone")await page.check("#bt-hide-logo");
    await ready();
    if(mac)await page.click('#bt-studio [data-time="6.25"]');
    else assert.equal(await input("face"),"front");
    await page.screenshot({path:dir+"/front.png"});
  }
  await page.click("#bt-inspect");
  await page.waitForFunction(subject=>subject==="iphone"?document.querySelector("#bt-phone").naturalWidth>0:document.querySelector("#bt-orbit").readyState>=2,subject);
  if(display) {
    await page.locator("#bt-angle").evaluate((el,front)=>{el.value=front?0:180; el.dispatchEvent(new Event("input"));},mac||seventeen);
    // Project the 16-inch screen centre using the same elevation as the
    // turn. Pixel 288 used to assume a fixed 720px orbit and lower camera.
    const e=elevation(true);
    const center=mac?.5-1.33*((128.12-237.87/2)*Math.cos(e)+144.69*Math.sin(e))/(2*356.07):.5;
    await page.waitForFunction(center=>{
      const view=document.querySelector("#bt-view");
      return !view.hidden && view.width>400 && view.getContext("2d").getImageData(view.width/2,center*view.height,1,1).data[1]>240;
    },center);
  }
  const angle=await input("angle");
  const rect=await page.locator("#bt-turn").boundingBox();
  await page.mouse.move(rect.x+rect.width*.2,rect.y+rect.height*.55);
  await page.mouse.down();
  await page.mouse.move(rect.x+rect.width*.4,rect.y+rect.height*.55);
  await page.mouse.up();
  assert.notEqual(await input("angle"),angle);
  await page.screenshot({path:dir+"/turn.png"});
  await page.click("#bt-inspect");
  await page.click("#bt-play");
  await page.waitForTimeout(650);
  await page.click("#bt-play");
  await page.screenshot({path:dir+"/maker.png"});
  await page.fill("#bt-number","123");
  await page.click("#bt-make");
  assert.match(await page.textContent("#bt-status"),/complete phone/);
  await page.fill("#bt-number","(206) 555-0181");
  await page.setViewportSize({width:390,height:844});
  await page.selectOption("#bt-aspect","story");
  await page.waitForFunction(()=>document.querySelector("#bt-canvas").width===405);
  await page.check("#bt-guides");
  await page.click("#bt-studio [data-time='6.25']");
  await page.waitForFunction(()=>Number(document.querySelector("#bt-time").value)>6);
  await page.screenshot({path:dir+"/mobile.png"});
  assert(await page.evaluate(()=>{const d=document.querySelector("#bt-studio");return d.scrollWidth<=d.clientWidth;}));
  await page.evaluate(()=>{
    window.charges=0;
    window.pgfxAccount={signedIn:()=>true,api:async url=>{
      if(url==="/export")window.charges++;
      return {maxPx:1080};
    }};
  });
  await page.click("#bt-make");
  await page.waitForFunction(()=>document.querySelector("#bt-make").matches(":enabled"));
  assert.match(await page.textContent("#bt-status"),/available/);
  assert.equal(await page.evaluate(()=>window.charges),0);
  await page.evaluate(()=>{
    window.pgfxAccount={signedIn:()=>true,api:async url=>{
      if(url==="/export")window.charges++;
      return {maxPx:2048};
    }};
  });
  const square = process.argv.includes("--square");
  if(square) {
    await page.selectOption("#bt-aspect","square");
    await page.uncheck("#bt-sound");
  }
  if(process.argv.includes("--encode")) {
    const download = page.waitForEvent("download",{timeout:360000}).catch(()=>null);
    await page.click("#bt-make");
    await page.waitForFunction(()=>document.querySelector("#bt-make").matches(":enabled"),null,{timeout:360000});
    const message = await page.textContent("#bt-status");
    console.log(message);
    assert.match(message,/Campaign ready/);
    const zip = dir+"/campaign.zip";
    await (await download).saveAs(zip);
    const list = execFileSync("unzip",["-Z1",zip],{encoding:"utf8"}).trim().split("\n");
    assert.equal(list.length,4);
    const film = list.find(s=>s.endsWith(".mp4"));
    assert(list.includes(film.replace(".mp4",".jpg")));
    const caption=execFileSync("unzip",["-p",zip,"Caption.txt"],{encoding:"utf8"});
    assert(caption.includes("(206) 555-0181") && caption.includes("We buy "+product));
    assert(execFileSync("unzip",["-p",zip,"Posting notes.txt"],{encoding:"utf8"}).includes(display&&subject==="ipad"?"iPad Air 11″ · Blue":name+" · "+finish));
    execFileSync("unzip",["-o",zip,"-d",dir]);
    const streams = JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-of","json",dir+"/"+film])).streams;
    const video=streams.find(t=>t.codec_type==="video");
    assert.deepEqual([video.width,video.height,+video.nb_frames],[square?2048:1152,2048,192]);
    assert.equal(streams.some(t=>t.codec_type==="audio"),!square);
    if(display) {
      for (const path of [film,film.replace(".mp4",".jpg")]) {
        const rgb=execFileSync("ffmpeg",["-v","error",...(path.endsWith(".mp4")?["-ss","6.25"]:[]),
          "-i",dir+"/"+path,"-frames:v","1","-vf",mac?"crop=16:16:iw*"+(square?".455":".425")+"-8:ih*.43-8":"crop=16:16:iw*"+(square?".5":".48")+"-8:ih*.46-8",
          "-pix_fmt","rgb24","-f","rawvideo","-"]);
        assert(rgb[1]>200 && rgb[0]<80 && rgb[2]<80,path+" should contain the green PNG");
      }
    }
    assert.equal(await page.evaluate(()=>window.charges),1);
  }
  await page.click("#bt-close");
  if(display){
    await page.click("#bt-launch");
    await page.waitForSelector("#bt-make:enabled");
    assert(!await page.isChecked("#bt-hide-logo") && !await page.isChecked("#bt-show-logo"));
    assert.equal(await input("png"),"");
    assert.equal(await input("wall"),"native");
    await page.click("#bt-close");
  }
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("pgfx_motion_v1")).style.number),"(206) 555-0178");
  console.log("Cinema controls, validation, responsive layout, plan limit and isolation passed.");
} finally { await browser.close(); }
