// Run the actual account route with short-lived local accounts, a memory
// store and the production CSP. No requests to live accounts or storage.
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, cpSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { join, extname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), "everyday-check-"));
const moduleDir = join(tmp, "node_modules/@netlify/blobs");
mkdirSync(moduleDir, { recursive: true });
cpSync(join(root, "netlify"), join(tmp, "netlify"), { recursive: true });
cpSync(join(root, "motion/shop-offer.js"), join(tmp, "motion/shop-offer.js"));
writeFileSync(
  join(moduleDir, "package.json"),
  JSON.stringify({ name: "@netlify/blobs", type: "module", main: "index.js" }),
);
writeFileSync(
  join(moduleDir, "index.js"),
  `
const stores = new Map();
export function getStore(info){
  const name = info.name || info;
  if(!stores.has(name))stores.set(name,new Map());
  const rows=stores.get(name);
  return {
    async get(k){return rows.get(k)??null},
    async set(k,v){rows.set(k,v)},
    async delete(k){rows.delete(k)},
    async list({prefix}){return {blobs:[...rows].filter(([k])=>k.startsWith(prefix)).map(([key,etag])=>({key,etag}))}}
  };
}`,
);
for (const k of ["RESEND_API_KEY", "STRIPE_SECRET", "SITE_URL", "GOOGLE_CLIENT_ID", "APPLE_CLIENT_ID", "ADMIN_EMAILS"])
  delete process.env[k];
process.env.JWT_SECRET = crypto.randomUUID();
const { default: api } = await import(pathToFileURL(join(tmp, "netlify/functions/api.mjs")));
const endpoint = "/api/everyday-ratings";
async function call(token, body, path = endpoint, headers = {}) {
  const r = await api(
    new Request("http://localhost" + path, {
      method: body ? "POST" : "GET",
      headers: { ...headers, Authorization: "Bearer " + token },
      body: body && JSON.stringify(body),
    }),
    {},
  );
  return { code: r.status, data: await r.json(), cache: r.headers.get("Cache-Control") };
}
let browser, server;
try {
  const create = async (name) =>
    (await call("", { email: name + "@example.invalid", password: "test-password" }, "/api/auth/signup")).data.token;
  const alice = await create("alice"),
    bob = await create("bob");
  assert(alice && bob);
  assert.equal((await call("")).code, 401);
  const { data: first, cache } = await call(alice);
  assert.match(cache, /no-store/);
  const { owner } = first;
  assert(owner);
  const vote = { grade: "good", details: { music: "neutral" }, note: "Keep this." };
  const put = (id, v = vote) => ({ owner, version: 1, votes: { [id]: v } });
  assert.equal((await call(bob, put("e01a"))).code, 409);
  for (const data of [
    put("../e01a"),
    put("e99a"),
    put("e01a", { ...vote, grade: "other" }),
    put("e01a", { ...vote, note: "a".repeat(501) }),
    put("e01a", { ...vote, details: { fake: "good" } }),
  ])
    assert.equal((await call(alice, data)).code, 400);
  await Promise.all(["e01a", "e02a"].map((id) => call(alice, put(id))));
  const saved = (await call(alice)).data;
  assert.deepEqual(saved.votes, { e01a: vote, e02a: vote });
  assert.deepEqual((await call(bob)).data.votes, {});
  assert((await call(alice, undefined, endpoint, { "X-Board-Version": saved.revision })).data.unchanged);
  for (const id of ["e01a", "e02a"]) await call(alice, put(id, { grade: "", details: {}, note: "" }));
  assert.deepEqual((await call(alice)).data.votes, {});
  console.log("API passed · account scope, independent writes, clear, validation, conditional sync");
  if (!process.argv.includes("--api-only")) {
    const { default: puppeteer } = await import("puppeteer-core");
    const csp = readFileSync(join(root, "_headers"), "utf8").match(/Content-Security-Policy: (.+)/)[1];
    const types = {
      ".html": "text/html",
      ".css": "text/css",
      ".js": "text/javascript",
      ".mp4": "video/mp4",
      ".mp3": "audio/mpeg",
      ".json": "application/json",
      ".woff2": "font/woff2",
      ".jpg": "image/jpeg",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
      ".png": "image/png",
    };
    let offline = false;
    server = createServer(async (req, res) => {
      const url = new URL(req.url, "http://localhost");
      try {
        if (url.pathname.startsWith("/api/")) {
          if (offline && url.pathname === endpoint) return res.writeHead(503).end("{}");
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const r = await api(
            new Request(url, {
              method: req.method,
              headers: req.headers,
              body: chunks.length ? Buffer.concat(chunks) : undefined,
            }),
            {},
          );
          res.writeHead(r.status, Object.fromEntries(r.headers));
          res.end(Buffer.from(await r.arrayBuffer()));
          return;
        }
        const file = join(root, url.pathname) + (url.pathname.endsWith("/") ? "index.html" : "");
        const bytes = readFileSync(file);
        res.writeHead(200, {
          "Content-Type": types[extname(file)] || "application/octet-stream",
          "Content-Security-Policy": csp,
        });
        res.end(bytes);
      } catch {
        res.writeHead(404).end();
      }
    });
    await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
    const base = "http://127.0.0.1:" + server.address().port + "/motion/";
    browser = await puppeteer.launch({
      executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      headless: true,
      timeout: 90000,
      protocolTimeout: 180000,
    });
    const errors = [];
    const make = async (token, width) => {
      const context = await browser.createBrowserContext();
      const p = await context.newPage();
      p.setDefaultTimeout(100000);
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (/content security policy/i.test(m.text())) errors.push(m.text());
      });
      await p.setViewport({ width, height: 900 });
      await p.evaluateOnNewDocument((token) => {
        if (!sessionStorage.testStarted) {
          sessionStorage.testStarted = "1";
          if (token) localStorage.pgfx_token = JSON.stringify(token);
        }
      }, token);
      await p.goto(base + "ratings.html", { waitUntil: "domcontentloaded" });
      await p.waitForSelector("article [data-grade]:enabled");
      assert.equal(await p.$$eval("article", (a) => a.length), 48);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      return p;
    };
    const a = await make(alice, 1350);
    const waitSaved = (p) => p.waitForSelector("#sync[data-mode=saved]");
    const selected = (p, id, g) =>
      p.waitForSelector('[data-id="' + id + '"] [data-grade="' + g + '"][aria-pressed=true]');
    await a.click('[data-id="e01a"] [data-grade=bad]');
    await a.click('[data-id="e03a"] [data-grade=neutral]');
    await a.click('[data-id="e04a"] [data-grade=good]');
    await a.click('[data-id="e04a"] summary');
    await a.select('[data-id="e04a"] .axes label:nth-child(3) select', "good");
    await a.type('[data-id="e04a"] textarea', "Guitar");
    await waitSaved(a);
    assert.equal((await call(alice)).data.votes.e04a.note, "Guitar");
    const phone = await make(alice, 375);
    await selected(phone, "e04a", "good");
    assert.equal(await phone.$eval('[data-id="e04a"] textarea', (el) => el.value), "Guitar");
    await phone.click("[data-filter=top]");
    assert.equal(await phone.$$eval("article:not([hidden])", (els) => els.length), 3);
    assert.equal(await phone.$eval('[data-id="e04a"]', (el) => el.style.order), "0");
    assert(await phone.$eval('[data-id="e01a"]', (el) => el.hidden));
    await phone.click("[data-filter=all]");
    await phone.select("#subject", "MacBook");
    assert.equal(await phone.$$eval("article:not([hidden])", (els) => els.length), 5);
    await phone.click("#play");
    await phone.waitForFunction(() =>
      [...document.querySelectorAll("video")].some(
        (v) => !v.paused && !v.muted && v.currentTime > 0.1 && v.webkitAudioDecodedByteCount > 0,
      ),
    );
    await phone.click("#play");
    await phone.select("#subject", "");
    offline = true;
    await phone.click('[data-id="e02a"] [data-grade=good]');
    await phone.waitForSelector("#sync[data-mode=retry]");
    offline = false;
    await phone.reload({ waitUntil: "domcontentloaded" });
    await waitSaved(phone);
    await selected(phone, "e02a", "good");
    assert.equal((await call(alice)).data.votes.e02a.grade, "good");
    await phone.evaluate(() => window.pgfxAccount.signout());
    assert.equal(await phone.$eval("#tally", (el) => el.textContent), "0 of 48 rated");
    await phone.evaluate(() => window.pgfxAccount.login("bob@example.invalid", "test-password"));
    await waitSaved(phone);
    assert.equal(await phone.$eval("#tally", (el) => el.textContent), "0 of 48 rated");
    console.log("Board passed · desktop, phone, votes, notes, filters, playback, sync, retry and account switch");
    await a.bringToFront();
    await a.evaluate(
      () =>
        (localStorage.pgfx_motion_v1 = JSON.stringify({
          full: true,
          style: {
            full: true,
            phones: ["16-pro-max-desert"],
            aspect: "1:1",
            duration: 8,
            lang: "en",
            seed: 100,
            biz: "Local Mobile",
            feed_claim: "LOCAL MOBILE",
            feed_where: "LONG BEACH",
            area: "Long Beach, CA",
            number: "(562) 555-0164",
            number_label: "TEXT US",
            points: "New, Used, Sealed",
            points_drawn: false,
            headline: "WE BUY iPHONES",
            tag: "GET A QUOTE",
            feed_line: "GET A QUOTE",
            subject: "",
            feed_burst: "",
            site: "",
            feed_site: "",
          },
        })),
    );
    await a.goto(base + "?full=1&everyday=picks&edit=steps", { waitUntil: "domcontentloaded" });
    await a.waitForFunction(() => document.querySelectorAll("#scene-cards select").length === 3);
    const checks = await a.$$eval("#scene-cards select", (els) =>
      els.map((e) => [e.getAttribute("aria-label"), e.value]),
    );
    assert(!checks.some(([name]) => name.includes("Satin sweep")));
    assert(checks.some(([, v]) => v === "good"));
    console.log("Maker selected", checks);
    await a.select("#scene-cards select", "bad");
    await a.waitForFunction(
      (first) =>
        document.querySelectorAll("#scene-cards select").length === 3 &&
        ![...document.querySelectorAll("#scene-cards select")].some((e) => e.getAttribute("aria-label") === first),
      {},
      checks[0][0],
    );
    assert.deepEqual(errors, []);
    console.log("Passed · personalized maker redraw and production CSP");
  }
} finally {
  await browser?.close();
  server?.close();
  rmSync(tmp, { recursive: true, force: true });
}
