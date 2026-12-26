#!/usr/bin/env node
/* THE POSTER AS WHAT A NEW VISITOR OPENS ON, CHECKED (motion/art-direction.js, DESIGN-LAW 203; 2026-12-23).

   Walks Easy Mode and the video maker the way people do, and fails when:
     new        a visitor with nothing saved does not open on the poster, or it says a term nobody typed;
     back       somebody with an ad saved from before does not find the classic look they left;
     lines      a line with no reviewed picture opens on the poster, or a line with one does not;
     choices    Style, Colours, Keep this product, New look, another line, a season, a library design or a reload
                does not do what it says;
     video      the maker does not open on the same poster, its New look draws the same thing again, or Classic, a colour,
                a season or another line leaves a half-changed ad;
     phone      the form or the ad runs sideways at 390 wide, or a page error anywhere.

   usage: PLAYWRIGHT_MODULE=$PWD/scripts/pw_local.cjs FABRIC_JS=... node scripts/poster_default_check.mjs     Exits 1 on a failure. */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const BASE = (process.env.GFX_BASE || "http://127.0.0.1:8931/").replace(/\/?$/, "/"), SHOTS = process.env.SHOTS || "", fails = [];
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const ok = (c, what, more = "") => { console.log((c ? "  ok   " : "  FAIL ") + what + (!c && more ? ": " + (typeof more === "string" ? more : JSON.stringify(more)) : "")); if (!c) fails.push(what); };
const browser = await chromium.launch();
const open = async ({ w = 1280, h = 900, saved = null, dsf = 1 } = {}) => {
  const cx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf }), page = await cx.newPage(), errors = [];
  page.setDefaultTimeout(60000); page.on("pageerror", e => errors.push(String(e).slice(0, 200)));
  await page.addInitScript(s => { try { if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); localStorage.setItem("pgfx_area_asked", "true"); if (s) for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); } } catch (e) { /* off */ } }, saved);
  await page.goto(BASE + "?demo=1", { waitUntil: "load" }); await easy(page);
  return { cx, page, errors };
};
const easy = async page => {
  await page.waitForFunction(() => typeof showEasy === "function" && !!window.FullAdStudio);
  await page.evaluate(() => { account = { email: "audit@local", role: "admin", plan: "pro" }; loadAccount = async () => account; showEasy(); document.querySelectorAll(".modal-overlay.show").forEach(m => m.classList.remove("show")); });
  await settle(page);
};
const settle = async page => { await page.waitForTimeout(350); await page.waitForFunction(() => { const i = document.getElementById("fa-preview"); return !!i && i.getAttribute("aria-busy") === "false" && i.complete && i.naturalWidth > 0; }); };
const now = page => page.evaluate(async () => { const { ad, st } = await FullAdStudio.build(540); const products = (await import("/motion/fullad.js")).renderedProducts(ad); return { products, art: st.art || "", product: st.art_product || "", scheme: st.art_scheme || "", subject: st.subject || "iphone", words: [st.headline, st.feed_line, st.feed_claim, st.points, st.feed_burst].filter(Boolean).join(" | "), on: FullAdStudio.isOn(), pressed: (document.querySelector('#fa-direction [aria-pressed="true"][data-art]') || { dataset: {} }).dataset.art }; });
const press = async (page, sel) => { await page.click(sel); await settle(page); };
const line = async (page, key) => { await page.evaluate(k => { const L = FullAdStudio.lines().find(s => s.key === k); if (currentCat !== L.cat) setCategory(L.cat); FullAdStudio.state.line[L.cat] = k; FullAdStudio.enter(); }, key); await settle(page); };

const newVisitor = async () => {
  const { cx, page, errors } = await open(); let a = await now(page);
  ok(a.on && a.art === "poster" && a.pressed === "poster", "a new visitor opens on the poster", a);
  ok(a.words === "We buy iPhones | Text the model and condition for a quote", "it says only what it buys and how to ask", a.words);
  const form = await page.evaluate(() => ({ head: document.getElementById("fa-headline").placeholder, tag: document.getElementById("fa-tag").placeholder, pairs: !!document.getElementById("fa-pairs"), text: document.getElementById("fa-form").textContent }));
  ok(form.head === "We buy iPhones" && /Text the model/.test(form.tag) && !form.pairs && !/gives one|: three, with commas/.test(form.text), "the form's hints are the poster's", { ...form, text: "" });
  const seen = new Set(); for (let i = 0; i < 4; i++) { const n = await now(page); seen.add(n.product + n.scheme); await press(page, "#fa-shuffle"); }
  ok(seen.size >= 3, "New look brings other products and colours", [...seen]);
  await press(page, '#fa-schemes [data-scheme="cobalt"]'); await press(page, "#fa-shuffle"); await press(page, "#fa-shuffle"); a = await now(page);
  ok(a.scheme === "cobalt", "a colour picked holds through New look", a);
  await page.check("#fa-lock-product"); const kept = (await now(page)).product; await press(page, "#fa-shuffle"); a = await now(page);
  ok(a.product === kept, "Keep this product holds", a);
  await line(page, "mac"); a = await now(page);
  ok(a.art === "poster" && a.products.length > 0 && a.products.every(id => /macbook/.test(id)), "switching from a locked phone to MacBooks shows only MacBooks", a);
  const where = async a => { await page.evaluate(a => setArea(a), a); return page.evaluate(async () => (await FullAdStudio.build(540)).st.feed_where); }, spot = { home: "Long Beach, CA", zip: "90802", cover: ["Long Beach, CA", "Los Angeles, CA", "Anaheim, CA"] };
  const guess = await where(spot), said = await where({ ...spot, areaLine: "LONG BEACH • LOS ANGELES • ANAHEIM" });
  ok(guess === "Long Beach, CA" && said === "Long Beach · Los Angeles · Anaheim", "only the towns the shop saved are printed, never ones worked out from its ZIP code", [guess, said]);
  await line(page, "speaker"); a = await now(page);
  ok(!a.art && a.pressed === "", "a line with no reviewed picture opens on the classic look", a);
  await line(page, "iphone"); await page.selectOption("#fa-season", "christmas"); await settle(page); a = await now(page);
  ok(!a.art && await page.evaluate(() => !!document.getElementById("fa-pairs")), "a season draws the seasonal ad, with its own controls", a);
  await press(page, '#fa-direction [data-art="poster"]'); a = await now(page);
  ok(a.art === "poster" && await page.evaluate(() => document.getElementById("fa-season").value === ""), "Poster takes the season off again", a);
  await page.evaluate(() => FullAdStudio.recipes()); await page.waitForSelector("#fa-recipe option:nth-child(2)", { state: "attached" });
  const id = await page.evaluate(async () => (await FullAdStudio.recipes(), [...document.querySelectorAll("#fa-recipe option")].map(o => o.value).filter(Boolean)[0]));
  await page.selectOption("#fa-recipe", id); await settle(page); a = await now(page); ok(!a.art, "a library design is drawn as the library shows it", a);
  await page.reload({ waitUntil: "load" }); await easy(page); await page.waitForTimeout(500); a = await now(page); ok(!a.art, "and a reload keeps it", a);
  await press(page, '#fa-direction [data-art="poster"]'); await page.reload({ waitUntil: "load" }); await easy(page); a = await now(page); ok(a.art === "poster", "a reload keeps the poster", a);
  await press(page, '#fa-direction [data-art=""]'); await page.reload({ waitUntil: "load" }); await easy(page); a = await now(page); ok(!a.art && a.on, "a reload keeps Classic", a);
  ok(!errors.length, "no page errors in Easy Mode", errors); await cx.close();
};
const comesBack = async () => {
  const { cx, page, errors } = await open({ saved: { pgfx_full_studio: { on: true, line: {}, set: {}, seed: 5, pair: "navy_orange", voice: "", words: { iphone: { headline: "CASH FOR iPHONES" } }, biz: "Sample Shop", recipe: {}, logo: true } } }), a = await now(page);
  ok(a.on && !a.art && /CASH FOR/i.test(a.words), "somebody with an ad saved from before finds the look and words they left", a);
  ok(await page.evaluate(() => document.querySelector('#fa-pairs [aria-pressed="true"]').dataset.pair === "navy_orange"), "and their colours"); ok(!errors.length, "no page errors for them", errors); await cx.close();
};
const lines = async () => {
  const { cx, page } = await open(); await page.fill("#ez-phone", "(562) 555-0142");
  const r = await page.evaluate(async () => { const A = await import("/motion/art-direction.js"), out = []; for (const L of FullAdStudio.lines()) { if (currentCat !== L.cat) setCategory(L.cat); FullAdStudio.state.line[L.cat] = L.key; const { st, ad } = await FullAdStudio.build(540); out.push([L.key, !!st.art, !A.artDraft(L.key, "poster"), ad.phones.length]); } return out; });
  const on = r.filter(q => q[1]); ok(r.every(q => q[1] === q[2]) && on.every(q => q[3] === 1), `${on.length} of ${r.length} lines open on the poster, each with its product; classic: ${r.filter(q => !q[1]).map(q => q[0]).join(", ")}`, r.filter(q => q[1] !== q[2] || q[1] && !q[3]));
  await cx.close();
};
const video = async () => {
  const { cx, page, errors } = await open(); await page.fill("#ez-phone", "(562) 555-0142"); await settle(page);
  const here = await now(page);
  await Promise.all([page.waitForURL(/\/motion\//), page.evaluate(() => { ezDownloadVideo(); })]);
  await page.waitForFunction(() => document.getElementById("loading") && document.getElementById("loading").hidden, null, { timeout: 120000 }); await page.waitForTimeout(1200);
  const st = () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem("pgfx_motion_v1")).style; return { art: s.art || "", product: s.art_product || "", head: s.headline, tag: s.tag, line: s.feed_line || "", subject: s.subject || "iphone", palette: s.full_palette || "", season: s.season_stage || s.season || "", box: document.getElementById("f-headline").value, style: document.querySelector('#full-style [aria-checked="true"]').dataset.art, seed: s.seed }; });
  const shot = () => page.evaluate(() => { const c = document.createElement("canvas"); c.width = c.height = 24; c.getContext("2d").drawImage(document.getElementById("preview"), 0, 0, 24, 24); return [...c.getContext("2d").getImageData(0, 0, 24, 24).data]; });
  const click = async s => { await page.evaluate(s => { window.VideoHelp && VideoHelp.close && VideoHelp.close(); document.querySelector(s).click(); }, s); await page.waitForTimeout(400); await page.waitForFunction(() => !document.getElementById("shuffle-look").disabled); await page.waitForTimeout(2200); };
  await page.evaluate(() => { document.getElementById("f-number").dispatchEvent(new Event("input", { bubbles: true })); }); await page.waitForTimeout(900);
  let a = await st(); ok(a.art === "poster" && a.product === here.product && a.head === "We buy iPhones" && a.style === "poster", "the maker opens on the same poster", a);
  const p1 = await shot(); await click("#shuffle-look"); let changed = 0; { const p2 = await shot(); changed = p1.reduce((s, v, i) => s + Math.abs(v - p2[i]), 0) / p1.length; } if (changed < 8) { await click("#shuffle-look"); const p3 = await shot(); changed = p1.reduce((s, v, i) => s + Math.abs(v - p3[i]), 0) / p1.length; }
  a = await st(); ok(a.art === "poster" && changed >= 8 && a.head === "We buy iPhones", `its New look is another poster (${changed.toFixed(0)} a channel apart)`, a);
  await click('#full-style [data-art=""]'); a = await st(); ok(!a.art && /^WE BUY IPHONES$/i.test(a.head) && !a.line && a.box === a.head, "Classic brings the classic ad's words back", a);
  await click('#full-style [data-art="poster"]'); a = await st(); ok(a.art === "poster" && a.head === "We buy iPhones", "Poster brings the poster's", a);
  const pick = async k => { await page.evaluate(k => { const s = document.getElementById("f-subject"); s.value = k; s.dispatchEvent(new Event("change", { bubbles: true })); }, k); await page.waitForTimeout(2200); };
  await pick("mac"); a = await st(); ok(a.art === "poster" && a.head === "We buy MacBooks" && !/17-pro/.test(a.product), "another line is a poster of that line", a);
  await pick("speaker"); a = await st(); ok(!a.art && /SPEAKERS/.test(a.head), "a line with no reviewed picture is classic", a);
  await pick("iphone"); await click('#full-style [data-art="poster"]'); await click('#full-colours [data-colour="navy_orange"]'); a = await st(); ok(!a.art && a.palette === "navy_orange", "a classic colour picked draws the classic ad", a);
  await click('#full-style [data-art="poster"]'); await page.evaluate(() => { const s = document.getElementById("mix-stage"); s.value = [...s.options].map(o => o.value).filter(Boolean)[0]; s.dispatchEvent(new Event("change", { bubbles: true })); }); await page.waitForTimeout(2500); a = await st(); ok(!a.art && !!a.season, "a stage picked draws the stage", a);
  ok(!errors.length, "no page errors in the maker", errors); await cx.close();
};
const phone = async () => {
  const { cx, page, errors } = await open({ w: 390, h: 844, dsf: 2 }), w = await page.evaluate(() => { const f = document.getElementById("fa-form"); return { sw: document.documentElement.scrollWidth, over: [...f.querySelectorAll("#fa-direction *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1).length }; });
  ok(w.sw <= 391 && !w.over, "nothing runs sideways at 390 wide", w); ok(!errors.length, "no page errors at 390", errors);
  const sel = await page.evaluate(() => [...document.querySelectorAll("#ez-strip .ez-tpl.sel")].map(b => b.dataset.tpl)); ok(sel.join() === "full", "one design is marked as the one on screen", sel);
  if (SHOTS) { await page.screenshot({ path: SHOTS + "/phone.png" }); await page.evaluate(() => document.getElementById("fa-direction").scrollIntoView({ block: "center" })); await page.screenshot({ path: SHOTS + "/phone-form.png" });
    await page.evaluate(() => { document.documentElement.setAttribute("data-theme", "dark"); }); await page.screenshot({ path: SHOTS + "/phone-form-dark.png" }); }
  await cx.close();
};
const part = process.argv[2], all = { newVisitor, comesBack, lines, video, phone };
await Promise.all((part ? part.split(",") : Object.keys(all)).map(async k => { try { await all[k](); } catch (e) { ok(false, k + " could not be walked", String(e).slice(0, 300)); } }));
await browser.close(); console.log(fails.length ? `\n${fails.length} failing` : "\nall clear"); process.exit(fails.length ? 1 : 0);
