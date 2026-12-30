// node scripts/mac_pair_check.mjs
// Set GFX_BASE=http://127.0.0.1:8899/ to also paint stills and video in Chromium.
import assert from "node:assert/strict";
import { boxOptions, isCarton, isMacPair } from "../motion/box-selection.js";
import { deviceMix, mixIds } from "../motion/device-mix.js";

const st = { subject:"mac", headline:"Sell your MacBook", tag:"MacBook Air and MacBook Pro, M1 and newer" };
const expected = {
  "box-mbp14Silver-pair": ["pro-14", "silver", 24],
  "box-mbp16-pair": ["pro-16", "space-black", 12],
  "box-mba13-pair": ["air-13", "sky-blue", 29],
  "box-mba15-pair": ["air-15", "midnight", 32],
};
const pairs = boxOptions("mac").map(([key]) => key).filter(isMacPair);
assert.equal(pairs.length, 6);
for (const key of pairs) {
  const [model, finish, angle] = expected[key.replace(/-desktop$/, "")];
  const suffix = key.endsWith("-desktop") ? "-desktop" : "";
  const prefix = "sub-macbook-" + model + "-";
  const ids = mixIds(key);
  assert.deepEqual(ids, [prefix+"box-"+finish, prefix+finish+"-screen-"+angle+suffix]);
  assert.equal(deviceMix({ ...st, box_view:key }, 77, true), key);
  for (const lock of [{art_product:key, art_lock_product:true}, {pin_phones:ids}]) {
    assert.equal(deviceMix({ ...st, ...lock }, 88, true), key);
    assert.deepEqual(mixIds(deviceMix({ ...st, ...lock, box_view:"boxes" }, 99)), [ids[0]]);
    assert.deepEqual(mixIds(deviceMix({ ...st, ...lock, box_view:"device" }, 99)), [ids[1]]);
  }
}

const counts = {}, firstSeed = {};
for (let seed = 0; seed < 1000; seed++) {
  const key = deviceMix(st, seed);
  assert.equal(key, deviceMix({ ...st, art:"poster" }, seed));
  const kind = isMacPair(key) ? key : isCarton(key) ? "boxes" : "devices";
  counts[kind] = (counts[kind] || 0) + 1;
  firstSeed[kind] ??= seed;
  const cartons = deviceMix({ ...st, box_view:"boxes" }, seed);
  assert.ok(isCarton(cartons) && !isMacPair(cartons));
  assert.ok(!isCarton(deviceMix({ ...st, box_view:"device" }, seed)));
  assert.equal(deviceMix(st, seed, true), "");
  for (const custom of [{art:"portrait"}, {season_stage:"winter"}, {phones:["upload-1"]}, {headline:"MacBook Neo"}]) {
    assert.equal(deviceMix({ ...st, ...custom }, seed), "");
  }
}
assert.equal(counts.devices, 700);
assert.equal(counts.boxes, 200);
for (const key of Object.keys(expected)) {
  const pro = key.includes("mbp");
  assert.equal(counts[key], pro ? 20 : 25);
  if (pro) assert.equal(counts[key+"-desktop"], 5);
}

for (const [headline, prefix, finish] of [
  ["MacBook Air 16 GB", "air-", ""], ["MacBook Pro", "pro-", ""], ["MacBook Air", "air-", ""],
  ["MacBook Pro 14″", "pro-14-", ""], ["16-inch MacBook Pro", "pro-16-", ""],
  ["MacBook Air 13.6″ Sky Blue", "air-13-", "sky-blue"], ["MacBook Air 15″ Midnight", "air-15-", "midnight"],
  ["MacBook Pro 14 Space Black", "pro-14-", "space-black"], ["MacBook Air 13 Midnight", "air-13-", "midnight"],
]) {
  for (let seed=0; seed<200; seed++) {
    const key = deviceMix({ ...st, headline }, seed);
    const ids = mixIds(key);
    assert.ok(ids.length && ids.every(id => id.startsWith("sub-macbook-"+prefix) && id.includes(finish)), headline+" "+key);
  }
}
console.log(counts);

if (process.env.GFX_BASE) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ args:["--enable-unsafe-swiftshader"] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const route = new URL("motion/mac-pair-check.html",process.env.GFX_BASE).href;
    await page.route(route, r => r.fulfill({contentType:"text/html", body:"<!doctype html><title>Mac pairs</title>"}));
    await page.goto(route);
    const totals = await page.evaluate(async ({st,pairs,firstSeed}) => {
      const M = await import("./fullad.js"), E = await import("./engine.js");
      const { mixIds, mixReady } = await import("./device-mix.js");
      const check = (ok,reason) => { if (!ok) throw Error(reason); };
      let stills=0, frames=0;
      for (const key of pairs) {
        const photos={};
        await mixReady(key,photos);
        const [box,open] = mixIds(key).map(id => photos[id]);
        check(box.carton && !open.carton, "Wrong moving part "+key);
        check(box.meta.model===open.meta.model && box.meta.finish===open.meta.finish, "Mismatched "+key);
        for (const art of ["","poster"]) for (const [W,H,aspect] of [[540,540,"1:1"],[540,960,"9:16"],[960,540,"16:9"]]) {
          const style = M.fullStyle({ ...st, art, aspect, number:"(562) 555-0132", phones:["none"], duration:10 }, firstSeed[key]);
          check((style.device_mix || style.art_product)===key, "Changed automatic pair "+key);
          await Promise.all([M.fullGroundReady(style), E.loadFonts([...E.fontsFor(style),"franklin"])]);
          const ad = new M.FullAd(style,{phones:{},index:[],accents:{}},W,H);
          const label = [key,art,aspect].join(" ");
          const frame = M.fullStill(ad), pf = M.fullPreflight(ad,frame);
          check(pf.ok, label+" "+JSON.stringify(pf.findings.filter(f=>f.level==="fix")));
          check(M.renderedProducts(ad).sort().join()===mixIds(key).map(id=>id.slice(4)).sort().join(), "Dropped part "+label);
          const [x,y,r,b] = ad.full.group;
          check(x>=-1 && y>=-1 && r<=W+1 && b<=H+1 && r-x>30 && b-y>30, "Bad bounds "+label);
          stills++;
          const ctx=document.createElement("canvas").getContext("2d");
          ctx.canvas.width=W; ctx.canvas.height=H;
          for (const t of [0.65,2,6]) {
            ad.frame(ctx,t,{subsFly:2,subsMove:1},1/30);
            frames++;
          }
        }
      }
      return {stills,frames};
    },{st,pairs,firstSeed});
    assert.deepEqual(errors,[]);
    console.log(totals);
  } finally { await browser.close(); }
}
