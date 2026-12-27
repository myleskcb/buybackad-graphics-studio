// Run against a studio served at GFX_BASE. Read-only, no export or account needed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.GFX_BASE || "http://127.0.0.1:8931/";
const { recipes } = JSON.parse(readFileSync(new URL("../motion/recipes.json", import.meta.url)));
const mixed = recipes.filter(r => {
  const text = [r.words.headline, r.words.tag].join(" ");
  return /iphone/i.test(text) && /ipad/i.test(text);
});
assert(mixed.length >= 12);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(new URL("?demo=1", base).href);
  await page.waitForFunction(() => window.FullAdStudio);
  const rev = readFileSync(new URL("../app.js", import.meta.url), "utf8").match(/const ASSET_REV = ['"]([^'"]+)/)[1];
  const versions = await page.evaluate(async () => {
    const { mixReady } = await import("/motion/device-mix.js");
    const { CUTOUT_REV } = await import("/motion/fullad.js");
    const photos = {};
    await mixReady("mix-blue-lemon", photos);
    return [CUTOUT_REV, ...Object.values(photos).map(p => new URL(p.img.src).searchParams.get("v"))];
  });
  assert.deepEqual(versions, [rev, rev, rev], "Stale mixed-product artwork");
  const stats = await page.evaluate(async ids => {
    const M = await import("/motion/fullad.js"), E = await import("/motion/engine.js");
    const { deviceMix, mixIds } = await import("/motion/device-mix.js");
    const check = (ok, msg) => { if (!ok) throw Error(msg); };
    const number = "(562) 555-0132";
    document.getElementById("ez-phone").value = number;
    const variants = new Set(), loaded = new Set();
    let frames = 0, openings = 0;
    const verify = (ad, label) => {
      const products = M.renderedProducts(ad);
      check(products.some(p => p.includes("iphone-")) && products.some(p => p.includes("ipad-")), label + ": " + products);
      const c = M.fullStill(ad), pf = M.fullPreflight(ad, c);
      check(pf.ok, label + ": " + JSON.stringify(pf.findings.filter(f => f.level === "fix")));
      check(pf.checks.some(k => k.id === "mixed-devices" && k.ok), label + ": no device check");
      const [x,y,r,b] = ad.full.group;
      check(x >= -1 && y >= -1 && r <= ad.W + 1 && b <= ad.H + 1 && r - x > 30 && b - y > 30, label + ": " + ad.full.group);
      frames++;
      return products.sort().join();
    };
    for (const id of ids) {
      await FullAdStudio.useRecipe(id);
      const { ad } = await FullAdStudio.build(1080, FORMATS.square);
      verify(ad, id);
    }
    const copy = [
      { headline: "SELL YOUR iPHONE & iPAD", subject: "ipad" },
      { headline: "iPads + iPhones", subject: "" },
      { headline: "We buy iPhones", feed_line: "And iPads", subject: "" },
      { headline: "iPad / iPhone17", subject: "ipad" }
    ];
    const sizes = [[540,540,"1:1"], [540,675,"4:5"], [540,960,"9:16"], [960,540,"16:9"], [540,720,"4:5"]];
    for (let seed = 0; seed < 15; seed++) {
      const data = { ...copy[seed % copy.length], number, phones: ["none"], duration: 10, spot: true };
      let first;
      for (const art of ["", "poster", "portrait", "storefront"]) for (const [W,H,aspect] of sizes) {
        const st = M.fullStyle({ ...data, aspect, art }, seed);
        await Promise.all([M.fullGroundReady(st), E.loadFonts([...E.fontsFor(st), "franklin"])]);
        const ad = new M.FullAd(st, { phones: {}, index: [], accents: {} }, W, H);
        const result = verify(ad, [art || "classic", seed, W, H].join(" "));
        first ??= result;
        check(result === first, "Products changed with layout");
        variants.add(st.device_mix || st.art_product);
        if (ad.spot) {
          const ctx = document.createElement("canvas").getContext("2d");
          ctx.canvas.width = W; ctx.canvas.height = H;
          ad.frame(ctx, .65, { subsFly: 2, subsMove: 1 }, 1/30);
          check(ad.spot.group?.width > 0, "Opening lost the group");
          openings++;
        }
        if (!seed && !art && aspect === "1:1") {
          const frame = M.fullStill(ad);
          ad.phones = ad.phones.filter(p => !p.meta.id.includes("ipad-"));
          check(M.fullPreflight(ad, frame).findings.some(f => f.code === "mixed-devices" && f.level === "fix"), "Missing tablet passed");
        }
      }
    }
    for (const [subject, prefix] of [["iphone","iphone-"],["ipad","ipad-"],["mac","macbook-"]]) {
      const seen = new Set();
      for (let seed = 0; seed < 30; seed++) {
        const st = { subject, art: "poster", number };
        const key = deviceMix(st, seed);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        const style = M.fullStyle(st, seed);
        await M.fullGroundReady(style);
        const ad = new M.FullAd(style, { phones: {} }, 540, 540);
        const products = M.renderedProducts(ad);
        check(products.length === mixIds(key).length && products.every(v => v.startsWith(prefix)), "Wrong family " + key);
        check(deviceMix({ ...st, art_lock_product: true, art_product: key }, seed + 1) === key, "Lost lock " + key);
        for (const p of products) loaded.add(p);
      }
      check(seen.size >= 5, subject + ": not enough variation");
      check(!deviceMix({ subject }, 0, true), "Manual pick changed");
    }
    const pinned = deviceMix({ subject: "iphone" }, 4);
    check(deviceMix({ pin_phones: mixIds(pinned) }, 9, true) === pinned, "Quick ad lost the set");
    check(mixIds(deviceMix({ headline: "TWO iPHONES" }, 4)).length === 2, "Pair count");
    check(!deviceMix({ subject: "mac", headline: "MacBook Neo" }, 0), "Neo lost its own photo");
    check(!deviceMix({ subject: "vr", headline: "Sell your headset" }, 0), "Unrelated line changed");
    check(!deviceMix({ subject: "macdesk", headline: "iPhone and iPadOS" }, 0), "Partial word matched");
    check(variants.size === 15 && openings > 0, "Missing combinations or video openings");
    return { recipes: ids.length, frames, openings, mixedLayouts: variants.size, singleLineViews: loaded.size };
  }, mixed.map(r => r.id));
  assert.deepEqual(errors, []);
  console.log(stats);
} finally { await browser.close(); }
