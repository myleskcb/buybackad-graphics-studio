// Local-only browser integration check. No account, purchase or posting.
import assert from "node:assert/strict";
import {mkdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {chromium} from "playwright";
const base = (process.env.GFX_BASE || "http://127.0.0.1:8943").replace(/\/$/,"");
assert(["localhost","127.0.0.1"].includes(new URL(base).hostname));
const subject=process.argv.includes("--ipad")?"ipad":process.argv.includes("--mac")?"mac":"iphone";
const [model,finish,product,name]={
  iphone:["15-pro-max","Blue Titanium","iPhones","iPhone 15 Pro Max"],
  ipad:["tab-pro-13","Space Black","iPads","iPad Pro 13″"],
  mac:["book-pro-16","Space Black","MacBooks","MacBook Pro 16″"]
}[subject];
const dir = "scratch_cinema_check/"+subject;
mkdirSync(dir,{recursive:true});
const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage({viewport:{width:1280,height:900}});
  page.setDefaultTimeout(120000);
  page.on("pageerror",e=>console.error(e));
  page.on("console",m=>{if(m.type()==="warning" && !m.text().startsWith("Canvas2D"))console.log(m.text().slice(0,180));});
  await page.route("**/*",r=>r.request().url().startsWith(base+"/")? r.continue():r.abort());
  await page.addInitScript(()=>{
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
  assert.equal(await input("model"),model);
  assert.equal(await page.textContent("#bt-finish"),finish);
  await page.click("#bt-inspect");
  await page.waitForFunction(subject=>subject==="iphone"?document.querySelector("#bt-phone").naturalWidth>0:document.querySelector("#bt-orbit").readyState>=2,subject);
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
    assert(execFileSync("unzip",["-p",zip,"Posting notes.txt"],{encoding:"utf8"}).includes(name+" · "+finish));
    execFileSync("unzip",["-o",zip,"-d",dir]);
    const streams = JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-of","json",dir+"/"+film])).streams;
    const video=streams.find(t=>t.codec_type==="video");
    assert.deepEqual([video.width,video.height,+video.nb_frames],[square?2048:1152,2048,192]);
    assert.equal(streams.some(t=>t.codec_type==="audio"),!square);
    assert.equal(await page.evaluate(()=>window.charges),1);
  }
  await page.click("#bt-close");
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("pgfx_motion_v1")).style.number),"(206) 555-0178");
  console.log("Cinema controls, validation, responsive layout, plan limit and isolation passed.");
} finally { await browser.close(); }
