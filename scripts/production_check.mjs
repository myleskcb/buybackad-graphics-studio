// Exercise the public maker locally. No paid accounts, network music or shop posts.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { FILMS } from "../motion/commercial.js";
import { everyday } from "../motion/everyday/catalog.js";
import { directors } from "../motion/year-studies.js";
import { TRACKS } from "../motion/tracks.js";

const base = (process.env.GFX_BASE || "http://127.0.0.1:8899").replace(/\/$/, "");
const out = process.env.SHEET || "scratch_production";
const encode = process.argv.includes("--encode");
const all = process.argv.includes("--all");
const models = JSON.parse(readFileSync("motion/turn3d.json")).phones;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ ...(encode || process.argv.includes("--chrome") ? {channel:"chrome"} : {}), args:["--autoplay-policy=no-user-gesture-required"] });
try {
  const page = await browser.newPage({ reducedMotion:"reduce", viewport:{width:1366,height:920} });
  page.setDefaultTimeout(120000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (/Recording skipped|This look could not be drawn|A preview frame could not be drawn/.test(m.text())) errors.push(m.text()); });
  await page.route("**/*", r => r.request().url().startsWith(base + "/") ? r.continue() : r.abort());
  await page.addInitScript(() => {
    localStorage.setItem("pgfx_local_demo","1");
    if (!localStorage.getItem("pgfx_motion_v1")) localStorage.setItem("pgfx_motion_v1",JSON.stringify({
      style:{aspect:"1:1",duration:8,number:"(562) 999-4994",number_label:"TEXT US",number_format:"parens",
        feed_where:"LONG BEACH",area:"Long Beach, CA",biz:"iPhones LA",feed_claim:"IPHONES LA",feed_line:"GET A QUOTE",
        headline:"WE BUY iPHONES",points:"Used, Broken, Sealed",feed_burst:"",phones:["15-pro-max-blue"],
        stage_layout:"medallion",stage_pinned:true,season:"off",seed:252060,voice:"off",music_volume:.81,sfx_volume:.36},full:true
    }));
  });
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("pgfx_motion_v1")).style);
  const ready = () => page.waitForFunction(() => document.querySelector("#loading").hidden);
  await page.goto(base+"/motion/?edit=steps");
  await ready();
  await page.click("#start-continue");
  await page.click("#tab-media");
  assert.equal(await page.locator("#mix-stage option[value^='film-']").count(), FILMS.length + directors.length + everyday.length);
  assert.equal(await page.locator("#recording option").count(), TRACKS.length + 2); // Automatic, the original score and licensed tracks
  await page.locator("#step-media .mo-phone-only summary").first().click();
  await page.check("#model-phones");
  const badges = await page.locator(".mo-model").evaluateAll(list => list.map(b=>b.parentElement.dataset.phone));
  assert.deepEqual(badges.sort(), Object.keys(models).sort());
  await page.locator("#step-media .mo-phone-only summary").first().click();
  await page.click("#scene-gallery summary");
  await page.waitForSelector("#scene-cards button:enabled");
  const card = page.locator("#scene-cards button").first();
  const firstFrame = await card.locator("canvas").evaluate(c=>c.toDataURL());
  await page.click("#scene-play");
  await page.waitForFunction(uri=>document.querySelector("#scene-cards canvas").toDataURL()!==uri, firstFrame);
  await card.click();
  assert.equal((await saved()).season_stage, FILMS[0].key);
  assert.equal((await saved()).number,"(562) 999-4994");
  await page.click("#scene-gallery summary");
  await page.selectOption("#scene-direction","yr-0");
  await page.locator("#scene-cards button:enabled").first().waitFor();
  assert.equal(await page.locator("#scene-cards button").first().getAttribute("aria-label"),"Use "+directors[0].name);
  await page.locator("#scene-cards button").first().click();
  await page.waitForFunction(title=>document.querySelector("#mix-info").textContent.includes(title),TRACKS.find(t=>t.id===directors[0].track).title);
  assert.equal(await page.inputValue("#mix-sfx"),"0");   // its song plays alone, though the draft had effects at 36
  assert.equal(await page.inputValue("#stage-background"),"clip_city_gold");
  await page.waitForFunction(()=>[...document.querySelectorAll("video")].some(v=>v.src.includes("clip_city_gold.mp4")&&v.readyState>=2));
  await page.selectOption("#stage-background","studio");
  await page.waitForFunction(()=>document.querySelector("#stage-set-info").textContent.includes("Choose"));
  assert.equal((await saved()).stage_background,"studio");
  if(all || process.argv.includes("--year-studies")) {
    for(const f of directors) {
      await page.selectOption("#mix-stage",f.key);
      await page.waitForFunction(title=>document.querySelector("#mix-info").textContent.includes(title),TRACKS.find(t=>t.id===f.track).title);
      assert.equal(await page.textContent("#stage-note"),"",f.key);
      assert.equal(await page.inputValue("#mix-stage-layout"),f.layout,f.key);
      const style = await saved();
      assert.equal(style.number,"(562) 999-4994");
      assert.equal(style.headline,"WE BUY iPHONES");
      assert.equal(style.phones[0],"15-pro-max-blue");
      assert.equal(style.stage_pinned,true,f.key);
      if (["yr05","yr08"].includes(f.id)) assert.equal(style.stage_light,true,f.key);
      if (["yr01","yr07","yr11","yr13"].includes(f.id)) assert.equal(style.stage_type,"house",f.key);
      console.log("Checked",f.id,f.name);
    }
  }
  const choose = async f => {
    await page.selectOption("#mix-stage",f.key);
    await page.waitForFunction(title => document.querySelector("#mix-info").textContent.includes(title),TRACKS.find(t=>t.id===f.track).title);
    assert.equal((await saved()).number,"(562) 999-4994");
    assert.equal(await page.textContent("#stage-note"),"", f.key);
  };
  for (const f of all ? [...everyday, ...FILMS] : [FILMS[0], FILMS[4]]) await choose(f);
  await choose(FILMS.find(f => f.key === "film-retail-2"));
  assert.equal((await saved()).stage_layout,"medallion");
  assert.equal((await saved()).stage_background,undefined);
  assert.equal((await saved()).stage_light,undefined);
  await page.screenshot({path:out+"/scene.png"});
  await page.getByText("Music, effects & seasonal looks").click();
  await page.selectOption("#recording", "after-hours");
  await page.waitForFunction(()=>document.querySelector("#mix-info").textContent.includes("After Hours"));
  await page.selectOption("#recording", "km_werq");
  await page.waitForFunction(()=>document.querySelector("#mix-info").textContent.includes("Werq"));
  assert.equal((await saved()).season_stage, "film-retail-2");
  await page.setInputFiles("#music-upload", "motion/sounds/tracks/km_werq.mp3");
  await page.waitForSelector("#music-cut",{state:"visible"});
  await page.locator("#music-offset").evaluate(el=>{ el.value="1.25"; el.dispatchEvent(new Event("change")); });
  assert.equal((await saved()).song_start,1.25);
  await page.waitForFunction(()=>document.querySelector("#music-time").textContent==="0:01.25");
  await page.click("#music-beat");
  const seek = (await saved()).song_start;
  assert(seek >= 0 && seek <= Number(await page.getAttribute("#music-offset","max")));
  await page.click("#mix-listen");
  await page.waitForFunction(()=>!document.querySelector("#mix-listen").disabled);
  assert.equal(await page.getAttribute("#sound","aria-pressed"),"true");
  await page.screenshot({path:out+"/music.png"});
  const test = await page.evaluate(async () => {
    const { excerpt, strongBeat, latestStart } = await import("/motion/song-cut.js");
    const s = new AudioBuffer({sampleRate:24000, length:24*24000, numberOfChannels:2});
    s.getChannelData(0)[1]=1;
    s.getChannelData(1).fill(.45,6*24000,16*24000);
    const start = strongBeat(s,8), tag={song_start:start,duration:8}, cut=excerpt(s,tag);
    return [start,cut.getChannelData(1)[2400]>.4,excerpt(s,tag)===cut,latestStart(s,8),excerpt(s,{song_start:27,duration:12}).duration];
  });
  assert.deepEqual(test,[5.98,true,true,16,12]);
  await page.selectOption("#recording","km_smooth_lovin");
  await page.waitForSelector("#music-cut",{state:"hidden"});
  await page.reload({waitUntil:"domcontentloaded"}); await ready();
  await page.click("#start-continue");
  assert.equal(await page.inputValue("#recording"),"km_smooth_lovin");
  assert.equal((await saved()).season_stage,"film-retail-2");
  // a design saved with a retired score opens on the song that took its place, alone until its effects are turned up
  await page.evaluate(()=>{
    const d=JSON.parse(localStorage.getItem("pgfx_motion_v1"));
    d.style.recording=d.style.track="day_gloss";
    localStorage.setItem("pgfx_motion_v1",JSON.stringify(d));
  });
  await page.reload({waitUntil:"domcontentloaded"}); await ready();
  await page.click("#start-continue");
  assert.equal(await page.inputValue("#recording"),"song_werq");
  assert.equal(await page.inputValue("#mix-sfx"),"0");
  assert.equal((await saved()).season_stage,"film-retail-2");
  await page.locator("#mix-sfx").evaluate(el=>{ el.value="40"; el.dispatchEvent(new Event("change",{bubbles:true})); });
  assert.equal((await saved()).song_effects,.4);
  await page.locator("#recording").evaluate(el=>{ el.value="km_smooth_lovin"; el.dispatchEvent(new Event("change",{bubbles:true})); });
  await page.waitForFunction(()=>document.querySelector("#mix-sfx").value!=="40");
  await page.setViewportSize({width:390,height:844});
  await page.click("#dl-toggle");
  await page.selectOption("#video-size","master");
  assert((await page.locator("#video-size option:checked").innerText()).includes("2048 × 2048"));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:out+"/mobile.png"});
  // A device that cannot encode the requested master must never spend a
  // download or quietly save the standard size. Restore it for the real run.
  await page.evaluate(() => { window.normalEncoder = window.VideoEncoder; window.VideoEncoder = undefined; });
  const unexpected = [];
  const onUnexpected = d => unexpected.push(d.suggestedFilename());
  page.on("download",onUnexpected);
  await page.click("#download");
  await page.waitForFunction(()=>document.querySelector("#export-note").textContent.includes("2K isn’t available"));
  assert.deepEqual(unexpected,[]);
  page.off("download", onUnexpected);
  await page.evaluate(() => { window.VideoEncoder = window.normalEncoder; window.VideoHelp.close(); });
  if (encode) {
    if (!await page.isVisible("#download")) await page.click("#dl-toggle");
    assert.equal(await page.inputValue("#video-size"),"master");
    const files=[];
    page.on("download",d=>files.push({path:out+"/"+d.suggestedFilename(),wait:d.saveAs(out+"/"+d.suggestedFilename())}));
    await page.click("#download");
    await page.waitForFunction(()=>!document.querySelector("#download").disabled,null,{timeout:600000});
    await page.waitForFunction(()=>document.querySelector("#export-note").textContent.includes("Saved webuy-"),null,{timeout:10000});
    await page.waitForTimeout(1500);
    await Promise.all(files.map(f=>f.wait));
    const [jpg,mp4]=files.map(f=>f.path).sort();
    assert.equal(files.length,2);
    const [pack] = await Promise.all([page.waitForEvent("download"),page.getByText("Campaign ZIP",{exact:true}).click()]);
    const archive = out+"/"+pack.suggestedFilename();
    await pack.saveAs(archive);
    assert(archive.endsWith(".zip"));
    const inside = name => execFileSync("unzip",["-p",archive,name],{maxBuffer:100*1024*1024});
    assert(inside("Caption.txt").toString().includes("Kevin MacLeod"));
    for (const file of [jpg,mp4]) assert(inside(file.split("/").at(-1)).equals(readFileSync(file)));
    assert.equal(jpg.replace(/\.jpg$/,".mp4"),mp4);
    const streams = p => JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-of","json",p])).streams;
    const v = streams(mp4), pic=streams(jpg)[0], track=v.find(t=>t.codec_type==="video");
    assert(v.some(t=>t.codec_type==="audio"));
    assert.deepEqual([track.codec_name,track.width,track.height,Number(track.nb_frames),pic.width,pic.height],["h264",2048,2048,240,1440,1440]);
    console.log(mp4, jpg);
  }
  assert.deepEqual(errors,[]);
  console.log(badges.length,"3D options,",all?FILMS.length+directors.length+everyday.length:process.argv.includes("--year-studies")?directors.length+3:4,"scenes tried,",TRACKS.length,"recordings, local beat selection, saved choice, mobile size menu passed");
} finally { await browser.close(); }
