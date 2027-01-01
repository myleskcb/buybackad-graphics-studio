// GFX_BASE=http://127.0.0.1:8899/ node scripts/box_check.mjs
// Check the actual decoded files, including transparent bounds at each end
// of the camera move. No account, downloads or saved designs required.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.GFX_BASE || "http://127.0.0.1:8899/";
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const route = new URL("motion/box-check.html", base).href;
  await page.route(route, r => r.fulfill({ contentType: "text/html", body: "<!doctype html><title>Box check</title>" }));
  await page.goto(route);
  const result = await page.evaluate(async () => {
    const { boxes } = await import("./box-catalog.js");
    const { sets, boxOptions, chooseBox } = await import("./box-selection.js");
    const { mixReady, mixPicture, mixIds, deviceMix, productLine } = await import("./device-mix.js");
    const { boxFrame } = await import("./box-view.js");
    const { turnCenters } = await import("./turn-centers.js");
    const { phones } = await (await fetch("./turn3d.json")).json();
    const check = (ok, reason) => { if (!ok) throw Error(reason); };
    // Finish-specific lid artwork must never recolour the retail wordmark.
    for (const [id, box] of Object.entries(boxes)) {
      if (!/^mb[ap]\d/.test(id)) continue;
      const [w,,depth] = box.size;
      const channels = box.ink.slice(1).match(/../g).map(v => parseInt(v, 16));
      check(Math.max(...channels) <= 75 && Math.max(...channels) - Math.min(...channels) <= 6,
        "MacBook carton needs dark, neutral print " + id);
      check(depth/w >= .13 && depth/w <= .16 && box.front[1] < depth/2, "MacBook carton proportions " + id);
    }
    for (const [rev, offsets] of Object.entries(turnCenters)) {
      const phone = Object.values(phones).find(p => p.rev === rev);
      check(phone && phone.n * 2 === offsets.length && offsets.every(Number.isInteger), "Outdated turn " + rev);
    }
    const style = { subject: "ipad", headline: "iPhones and iPads" };
    check(productLine(style) === "both", "Wrong options for mixed ad");
    for (let i = 0; i < 120; i++) {
      const key = deviceMix({ ...style, box_view: "boxes" }, i);
      const parts = sets[key].slice(2).map(id => boxes[id].family);
      check(parts.includes("iphone") && parts.includes("ipad"), "Missing device " + key);
      check(!chooseBox({box_view:"device"},"ipad",i) && !chooseBox({season_stage:"winter"},"mac",i), "Ignored manual choice or stage");
    }
    const pinned = {subject:"iphone", pin_phones:mixIds("box-contrast")};
    check(deviceMix(pinned, 14, true)==="box-contrast","Quick ad lost the two phones");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let frames = 0, moving = 0, max = 0;
    function bounds(img, label, border = 0) {
      const w = canvas.width = img.naturalWidth || img.width;
      const h = canvas.height = img.naturalHeight || img.height;
      ctx.drawImage(img, 0, 0);
      let x0=w, x1=0, y0=h, y1=0;
      const data=ctx.getImageData(0,0,w,h).data;
      for(let i=3; i<data.length; i+=4) if (data[i]>8) {
        const x=(i>>2)%w, y=Math.floor((i>>2)/w);
        x0=Math.min(x,x0); x1=Math.max(x+1,x1);
        y0=Math.min(y,y0); y1=Math.max(y+1,y1);
      }
      check(x1>x0 && y1>y0 && Math.min(x0,w-x1,y0,h-y1)>=border, "Empty or clipped " + label);
      const delta = Math.max(Math.abs(x0+x1-w), Math.abs(y0+y1-h))/2;
      check(delta<=1, label + " centre error " + delta);
      max=Math.max(max,delta);
      frames++;
    }
    for(const [key, [family,,...ids]] of Object.entries(sets)) {
      const subject = family === "apple" ? "macdesk" : family;
      check(boxOptions(subject).some(([id]) => id===key), "Missing selector entry " + key);
      check(chooseBox({box_view:key},subject,0,false)===key, "Unselectable " + key);
      const assets={};
      await mixReady(key,assets);
      check(Object.keys(assets).length===ids.length, "Incomplete group " + key);
      if (ids.length>1) {
        for(const t of [0,1,2,5,6]) bounds(mixPicture(key,t,null,512), key+" "+t);
        continue;
      }
      const a=Object.values(assets)[0];
      check(Math.max(a.meta.w,a.meta.h)===2048, "Expected a 2K cutout " + key);
      bounds(a.img,key,1);
      if(!boxes[ids[0]].size) continue;
      const widths=new Set();
      for(const t of [0,1,2,5,6]) {
        const f=boxFrame(a,t,420,420);
        check(f,"Missing turn " + key);
        bounds(f.image,key+" "+t,1);
        widths.add(f.width.toFixed(1));
      }
      check(widths.size>1,"No movement " + key);
      moving++;
    }
    return { assets:Object.keys(boxes).length, moving, choices:Object.keys(sets).length, frames, max };
  });
  assert.deepEqual(errors, []);
  console.log(result);
} finally {
  await browser.close();
}
