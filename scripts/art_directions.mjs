#!/usr/bin/env node
/* THE COMPOSED DIRECTIONS, MADE AND MEASURED (motion/art-direction.js; private review, ?directions=1).

   One file, three jobs:

     board   the owner's comparison, from the real pages. For each direction the shop's brief is typed into Easy
             Mode on a phone-sized page, its Download pressed and the file set beside the preview; then "Make the
             video" carries the ad to the video maker, which saves the MP4 and its photo in 1:1, 4:5 and 9:16.
     review  the pictures of the design review (scripts/design_review.mjs): the approved lines in every direction and
             size, beside the ad the site makes today from the same words. --only iphone-poster:4x5:3 draws one again.
     audit   every line the full ad sells for, in every direction, size and seed, drawn by the shared engine and
             read by its own pre-flight. The totals say what was drawn, what failed and what was not tried, and the
             pictures are kept to be looked at: a pass here is not a judgement of the design.
     break   the checks shown failing. An ad is spoiled on purpose (two lines overlapped, another product's picture,
             a digit dropped from the number, a file that is not its preview) and each must be caught.

   usage:  PLAYWRIGHT_MODULE=$PWD/scripts/pw_local.cjs FABRIC_JS=/path/fabric.min.js node scripts/art_directions.mjs board [--art portrait] [--sizes 1:1,4:5]
                (a video takes about a minute here, so run the directions and sizes side by side;
                --art house makes the same brief's ad as the site makes it today)
           ... audit [--seeds 2] [--lines iphone,gold] [--part 1/4]        (parts can run side by side;
                --art house makes the same brief's ad as the site makes it today)
           ... break
   Writes to .render/art/ (never to the site). Exits 1 on a failure. */
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";

const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const BASE = (process.env.GFX_BASE || "http://127.0.0.1:8931/").replace(/\/?$/, "/"), JOB = process.argv[2] || "audit";
const arg = (k, d = "") => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = new URL("../.render/art/", import.meta.url).pathname; mkdirSync(OUT + JOB, { recursive: true });
const ARTS = arg("--art", "portrait,poster,storefront").split(","), fails = [], fail = s => { fails.push(s); console.log("  FAIL " + s); };
// the sample shop of the private review: a 555-01xx number belongs to nobody. It is typed here and nowhere in the site.
const BRIEF = { headline: "We buy iPhones", tag: "Text the model and condition for a quote", label: "Text", number: "(562) 555-0136", zip: "90802" };
const browser = await chromium.launch();

if (JOB === "board") await Promise.all(ARTS.map(async art => {
  const cx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true }), page = await cx.newPage(), dir = OUT + "board/", say = [];
  page.on("pageerror", e => fail(`${art}: page error ${e.message}`));
  await page.addInitScript(() => { try { localStorage.setItem("pgfx_local_demo", "1"); } catch (e) { /* storage off */ } });
  await page.goto(BASE + "?demo=1&directions=1", { waitUntil: "load" });
  await page.waitForFunction(() => typeof renderEzCanvas === "function" && window.FullAdStudio, null, { timeout: 60000 });
  await page.evaluate(async ({ art, B }) => {
    account = { email: "sample@local", role: "admin", plan: "pro" }; loadAccount = async () => account; recordExport = async () => true;
    const ask = api; api = async (p, b) => p === "/export/check" ? { ok: true, px: 1440, admin: true, watermark: false, video: true } : ask(p, b);
    jset("pgfx_area_asked", true); const a = await resolveArea(B.zip); if (a) setArea(a);
    if (currentCat !== "phones") setCategory("phones"); showEasy();
    const s = FullAdStudio.state; s.art = art === "house" ? "" : art; s.words.iphone = { headline: B.headline, tag: B.tag, label: B.label }; $("ez-phone").value = B.number; FullAdStudio.enter();
  }, { art, B: BRIEF });
  const settled = () => page.waitForFunction(() => document.getElementById("fa-preview")?.getAttribute("aria-busy") === "false", null, { timeout: 60000 });
  for (const f of ["square", "three4", "story"]) {
    await settled(); await page.evaluate(f => document.querySelector(`#ez-sizes [data-fmt="${f}"]`).click(), f); await page.waitForTimeout(500); await settled();
    const saved = page.waitForEvent("download", { timeout: 60000 }), pre = await page.evaluate(() => document.getElementById("fa-preview").src);
    page.evaluate(() => { ezDownload(); }); const file = `${dir}${art}-${f}.jpg`; await (await saved).saveAs(file);
    const d = await page.evaluate(apart, [pre, "data:image/jpeg;base64," + readFileSync(file).toString("base64")]);
    say.push(`${f} ${d.size.join("x")} ${d.mean.toFixed(1)}`); if (d.mean > 4) fail(`${art} ${f}: the download is not its preview (${d.mean.toFixed(1)} a channel)`);
  }
  await page.evaluate(() => document.querySelector('#ez-sizes [data-fmt="square"]').click()); await page.waitForTimeout(400); await settled();
  await Promise.all([page.waitForURL(/motion/), page.evaluate(() => { ezDownloadVideo(); })]);
  await page.waitForFunction(() => document.getElementById("loading").hidden, null, { timeout: 120000 });
  for (const a of arg("--sizes", "1:1,4:5,9:16").split(",")) {
    await page.evaluate(a => { window.VideoHelp && VideoHelp.close(); document.querySelector(`#aspects [data-aspect="${a}"]`).click(); }, a); await page.waitForTimeout(1500);
    const got = [], on = d => got.push(d); page.on("download", on);
    await page.evaluate(() => { document.getElementById("export-note").textContent = ""; document.getElementById("download").click(); });
    await page.waitForFunction(() => /Saved|could not|cannot/.test(document.getElementById("export-note").textContent), null, { timeout: 240000 }).catch(() => fail(`${art} ${a}: no video came`));
    for (let i = 0; got.length < 2 && i < 40; i++) await page.waitForTimeout(500);
    page.off("download", on);
    for (const d of got) await d.saveAs(`${dir}${art}-${a.replace(":", "x")}-video.${d.suggestedFilename().split(".").pop()}`);
    const files = got.map(d => d.suggestedFilename().split(".").pop()).sort().join("+"); say.push(`${a} ${files}`); if (!/mp4/.test(files) || !/jpg/.test(files)) fail(`${art} ${a}: the maker saved ${files || "nothing"}: ${await page.evaluate(() => document.getElementById("export-note").textContent)}`);
  }
  console.log(art + ": " + say.join(" | ")); await cx.close();
}));

/** Two pictures brought to 48px by the same halvings, and how far apart they are a channel. */
async function apart([a, b]) {
  let size; const small = async u => { const m = await createImageBitmap(await (await fetch(u)).blob()); size = [m.width, m.height]; let c = document.createElement("canvas"); c.width = c.height = 768; c.getContext("2d").drawImage(m, 0, 0, 768, 768);
    for (let k = 0; k < 4; k++) { const n = document.createElement("canvas"); n.width = n.height = c.width / 2; n.getContext("2d").drawImage(c, 0, 0, n.width, n.height); c = n; } return c.getContext("2d").getImageData(0, 0, 48, 48).data; };
  const A = await small(a), B = await small(b); let d = 0; for (let i = 0; i < A.length; i += 4) d += Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]); return { mean: d / (A.length / 4 * 3), size };
}

if (JOB === "review") {
  const cx = await browser.newContext({ viewport: { width: 1280, height: 900 } }), page = await cx.newPage(), dir = arg("--out", OUT + "review").replace(/\/$/, "") + "/", only = arg("--only"); mkdirSync(dir, { recursive: true });
  page.on("pageerror", e => fail("page error " + e.message));
  await page.goto(BASE + "?demo=1&directions=1", { waitUntil: "load" });
  await page.waitForFunction(() => typeof renderEzCanvas === "function" && window.FullAdStudio, null, { timeout: 60000 });
  await page.evaluate(async B => { account = { email: "sample@local", role: "admin", plan: "pro" }; loadAccount = async () => account; jset("pgfx_area_asked", true); const a = await resolveArea(B.zip); if (a) setArea(a); $("ez-phone").value = B.number; $("ez-website").value = ""; }, BRIEF);
  const [oid, oasp, oseed] = only.split(":"), lines = only ? [oid.split("-")[0]] : arg("--lines", "iphone,gold,coins,car").split(","), arts = only ? [oid.split("-")[1]] : ["house", ...ARTS];
  for (const line of lines) for (const art of arts) for (const [asp, h] of [["1x1", 1080], ["4x5", 1350], ["9x16", 1920]]) {
    if (only && asp !== oasp) continue;
    const r = await page.evaluate(async ({ line, art, h, seed, B }) => {
      const M = await import("/motion/fullad.js"), A = await import("/motion/art-direction.js"), FS = window.FullAdStudio, FA = FS.state, L = FS.lines().find(s => s.key === line); if (!L) return { err: "no line " + line };
      if (currentCat !== L.cat) setCategory(L.cat); FA.line[L.cat] = line; FA.recipe[L.cat] = ""; FA.seed = seed; FA.pair = ""; FA.voice = ""; FA.set = {}; FA.biz = ""; FA.art_lock = {}; FA.art = "";
      const w = A.artWords(line); FA.words = { [line]: { headline: w.headline, tag: w.detail, label: B.label } }; if (art !== "house") FA.art = art;
      const { ad, st } = await FS.build(1080, { w: 1080, h }), c = M.fullStill(ad), pf = M.fullPreflight(ad, c);
      return { url: c.toDataURL("image/jpeg", .9), why: st.art_why || "", product: st.art_product || "", scheme: st.art_scheme || "", bad: pf.findings.filter(f => f.level === "fix").map(f => f.say), size: [c.width, c.height] };
    }, { line, art, h, seed: +(oseed || 1), B: BRIEF });
    if (r.err) { fail(r.err); continue; }
    const file = `${line}-${art}-${asp}-${oseed || 1}.jpg`; writeFileSync(dir + file, Buffer.from(r.url.split(",")[1], "base64")); delete r.url;
    if (art !== "house" && r.bad.length) fail(`${file}: ${r.bad.join(" / ")}`);
    console.log(JSON.stringify({ line, art, asp, seed: +(oseed || 1), file, ...r }));
  }
}

if (JOB === "audit") {
  const page = await browser.newPage(); page.on("pageerror", e => fail("page error " + e.message)); await page.goto(BASE + "motion/palette-audit.json");
  const lines = arg("--lines") ? arg("--lines").split(",") : ["iphone", ...await page.evaluate(async () => (await import("/motion/art-direction.js")).ART_LINES.filter(k => k !== "iphone"))];
  const seeds = +arg("--seeds", 2), [part, of] = arg("--part", "1/1").split("/").map(Number), jobs = [];
  for (const line of lines) for (const art of ARTS) for (const aspect of ["1:1", "4:5", "9:16"]) for (const lang of ["en", "es"]) for (let seed = 0; seed < (lang === "en" ? seeds : 1); seed++) jobs.push({ line, art, aspect, lang, seed });
  const mine = jobs.filter((_, i) => i % of === part - 1), rows = [];
  for (const j of mine) rows.push(await page.evaluate(async j => {
    const M = await import("/motion/fullad.js"), E = await import("/motion/engine.js"), A = await import("/motion/art-direction.js"), [W, H] = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920] }[j.aspect];
    try {
      const st = M.fullStyle({ art: j.art, headline: "", number: "5625550136", subject: j.line === "iphone" ? "" : j.line, lang: j.lang, area: "Long Beach, CA", feed_where: "Long Beach, CA", aspect: j.aspect, duration: 6 }, j.seed);
      await Promise.all([E.loadFonts(E.fontsFor(st)), M.fullGroundReady(st)]);
      const t0 = performance.now(), ad = new M.FullAd(st, { phones: {}, index: [], accents: {} }, W, H), c = M.fullStill(ad), ms = performance.now() - t0, pf = M.fullPreflight(ad, c), s = document.createElement("canvas"); s.width = 360; s.height = Math.round(360 * H / W); const x = s.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, 360, s.height);
      return { ...j, product: st.art_product || "", draft: !!A.artDraft(j.line), scheme: st.art_scheme, words: [st.headline, st.feed_line], bad: pf.findings.filter(f => f.level === "fix").map(f => f.say), notes: pf.findings.filter(f => f.level === "note").map(f => f.code), left: ad.full.left, ms: Math.round(ms), jpg: s.toDataURL("image/jpeg", .86).split(",")[1] };
    } catch (e) { return { ...j, bad: ["threw: " + e.message], notes: [], left: [], ms: 0 }; }
  }, j));
  for (const r of rows) { if (r.jpg) { r.file = [r.line, r.art, r.aspect.replace(":", "x"), r.lang, r.seed].join("-") + ".jpg"; writeFileSync(`${OUT}audit/${r.file}`, Buffer.from(r.jpg, "base64")); delete r.jpg; } if (r.bad.length) fail(`${r.line} ${r.art} ${r.aspect} ${r.lang} ${r.seed}: ${r.bad.join(" / ")}`); }
  writeFileSync(`${OUT}audit/part-${part}-of-${of}.json`, JSON.stringify(rows, null, 1));
  const ms = rows.map(r => r.ms).sort((a, b) => a - b);
  console.log(`part ${part}/${of}: ${rows.length} of ${jobs.length} drawn, ${rows.filter(r => r.bad.length).length} failed, ${rows.filter(r => !r.product).length} with no product picture; ${ms[ms.length >> 1]} ms a picture in the middle, ${ms[ms.length - 1]} at most`);
}

if (JOB === "break") {
  const page = await browser.newPage(); await page.goto(BASE + "motion/palette-audit.json");
  const got = await page.evaluate(async src => {
    const apart = (0, eval)("(" + src + ")"), M = await import("/motion/fullad.js"), E = await import("/motion/engine.js"), out = {};
    const make = async (seed = 0) => { const st = M.fullStyle({ art: "poster", headline: "", number: "5625550136", area: "Long Beach, CA", feed_where: "Long Beach, CA", aspect: "1:1", duration: 6 }, seed); await Promise.all([E.loadFonts(E.fontsFor(st)), M.fullGroundReady(st)]); return new M.FullAd(st, { phones: {}, index: [], accents: {} }, 1080, 1080); };
    const bad = ad => M.fullPreflight(ad, M.fullStill(ad)).findings.filter(f => f.level === "fix").map(f => f.say);
    let ad = await make(); out.sound = bad(ad);
    ad = await make(); { const R = ad.full.rects, h = R.line[3] - R.line[1]; R.line[1] = R.headline[3] - 40; R.line[3] = R.line[1] + h; } out.overlap = bad(ad);
    ad = await make(); ad.st.art_product = "coin-morgan"; ad.full.product = "coin-morgan"; out.product = bad(ad);
    ad = await make(); ad.num.text = ad.num.text.slice(0, -1); { const b = ad.art.S.blocks.find(q => q.key === "number"); b.b = { ...b.b, text: b.b.text.slice(0, -1) }; } out.digit = bad(ad);
    const a = M.fullStill(await make(0)).toDataURL("image/jpeg", .9), b = M.fullStill(await make(1)).toDataURL("image/jpeg", .9); out.same = (await apart([a, a])).mean; out.preview = (await apart([a, b])).mean;
    return out;
  }, apart.toString());
  if (got.sound.length) fail("the unspoiled ad fails: " + got.sound); else console.log("unspoiled: passes");
  for (const [k, what] of [["overlap", "two lines overlapped"], ["product", "another product's picture"], ["digit", "a digit missing from the number"]]) got[k].length ? console.log(`caught, ${what}: ${got[k][0]}`) : fail(`${what}: not caught`);
  got.preview > 4 && got.same < 1 ? console.log(`caught, a file that is not its preview: ${got.preview.toFixed(1)} a channel (its own: ${got.same.toFixed(1)}; the limit is 4)`) : fail("a file that is not its preview: not caught");
}

await browser.close(); console.log(fails.length ? `${fails.length} failed` : "ok"); process.exit(fails.length ? 1 : 0);
