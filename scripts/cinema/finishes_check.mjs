// Exercise the actual film selector, master seeks and text preflight without
// contacting an account or counting an export. Use check.mjs for full encodes.
import {chromium} from "playwright";
import assert from "node:assert/strict";
import {captured, inventory as models,film,allDevices as devices,finishTitle,byId,family,catalogId} from "../../motion/cinema/models.js";
const base=(process.env.GFX_BASE || "http://127.0.0.1:8943").replace(/\/$/,"");
assert(["127.0.0.1","localhost"].includes(new URL(base).hostname));
const ids=process.argv.includes("--portable")?devices.filter(id=>["mac","ipad"].includes(family(id))):process.argv.length>2?process.argv.slice(2):devices;
assert.equal(new Set(devices).size,devices.length);
const browser=await chromium.launch({channel:"chrome"});
try {
  const page=await browser.newPage({viewport:{width:390,height:850}});
  page.setDefaultTimeout(120000);
  await page.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
  page.on("pageerror",e=>console.error(e.message));
  await page.goto(base+"/motion/",{waitUntil:"domcontentloaded"});
  await page.evaluate(async device=>{
    const {openCinema}=await import("./cinema/studio.js");
    await openCinema({
      words:{shop:"North Mobile",city:"Seattle",number:"(206) 555-0123"},
      device,marks:()=>false,gate:async()=>({maxPx:2048}),
      preflightGate:async(st,dims,inspect)=>{
        window.findings=(await inspect()).findings;
        return false;
      }
    });
  },ids[0]);
  const ready=()=>page.waitForSelector("#bt-play:enabled",{timeout:48000});
  await ready();
  assert.equal(await page.inputValue("#bt-model"),byId[ids[0]].model);
  await page.click("#bt-studio [data-time='6.25']");
  await page.waitForFunction(()=>+document.querySelector("#bt-time").value>6);
  let failures=0;
  for(const id of ids) {
    assert(devices.includes(id));
    const {model:key,color}=byId[id];
    await page.selectOption("#bt-model",key);
    await page.getByRole("button",{name:finishTitle(color,key),exact:true}).click();
    await ready();
    assert.equal(await page.locator("#bt-swatches button").count(),models[key].length);
    assert.equal(await page.textContent("#bt-finish"),finishTitle(color,key));
    assert(+await page.inputValue("#bt-time")>6);
    assert.equal(await page.textContent("#bt-side"),["pixel","galaxy"].includes(family(id))?"Power":family(id)==="mac"?"Lid":family(id)==="ipad"?"USB-C":captured(id)?"Turn":/^(1[67]-|iphone-)/.test(key)?"Camera Control":color==="gold"?"Turn":"Side button");
    assert(await page.evaluate(()=>{const d=document.querySelector("#bt-studio");return d.scrollWidth<=d.clientWidth;}));
    await page.click("#bt-inspect");
    await page.locator("#bt-angle").press("ArrowRight");
    await page.waitForFunction(id=>{
      const img=document.querySelector("#bt-phone"),i=+document.querySelector("#bt-angle").value/3;
      if(/^(tab|book)-/.test(id)){
        const reel=document.querySelector("#bt-orbit");
        return img.hidden && !reel.hidden && reel.readyState>=2 && reel.src.endsWith(id+"-turn.mp4") &&
          !reel.seeking && Math.abs(reel.currentTime-(i+.25)/24)<.02;
      }
      return img.naturalWidth>0 && img.src.includes("/"+id+"/"+String(i).padStart(3,"0")+".webp");
    },catalogId(id));
    await page.click("#bt-inspect");
    for(const aspect of ["square","story"]){
      await page.selectOption("#bt-aspect",aspect);
      await page.evaluate(()=>window.findings=null);
      const requested=page.waitForRequest(r=>new URL(r.url()).pathname === new URL("motion/cinema/"+film(id),base+"/").pathname);
      await page.click("#bt-make");
      await requested;
      await page.waitForFunction(()=>!document.querySelector("#bt-options").disabled,null,{timeout:65000});
      const findings=await page.evaluate(()=>window.findings);
      if(!findings || findings.length) {
        failures++;
        console.error(id,aspect,findings || await page.textContent("#bt-status"));
      }
    }
    console.log(id,"checked");
  }
  assert.equal(failures,0);
}finally{await browser.close();}
