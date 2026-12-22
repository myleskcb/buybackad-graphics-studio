#!/usr/bin/env node
/* THE DESIGN REVIEW: each composed direction beside today's ad, in every size, with Keep, Revise or Reject and a note.

   Private: it answers on this computer only, and its folder (pictures, videos, decisions) stays outside the repo.

     node scripts/design_review.mjs build --dir "<private folder>/design-review"     the pictures, from the real engine
     node scripts/design_review.mjs serve --dir "<private folder>/design-review"     http://127.0.0.1:18798/
     node scripts/design_review.mjs check                                            the store proved in a throwaway folder

   A decision belongs to one design at one revision (the pictures' own hash). A new picture is a new revision and is
   undecided; the old decision is kept and shown. Two open tabs cannot overwrite each other: a save says which save it
   was made on, and an older one is refused with the newer shown. Keeping a design here approves its look only. It does
   not publish it, schedule it, pin it, or touch photo choices or holds. */
import http from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, createReadStream, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url)), REPO = join(HERE, ".."), arg = (k, d = "") => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const NAMES = { portrait: "Product portrait", poster: "Typographic poster", storefront: "Local storefront" }, LINES = { iphone: "iPhones", gold: "Gold", coins: "Coins", car: "Cars and trucks" }, ASPECTS = ["1x1", "4x5", "9x16"];
const save = (file, data) => { const t = file + "." + randomBytes(4).toString("hex"); writeFileSync(t, JSON.stringify(data, null, 1)); renameSync(t, file); };   // whole or not at all
const load = (file, d) => existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : d;
const hash = files => { const h = createHash("sha256"); files.forEach(f => h.update(readFileSync(f))); return h.digest("hex").slice(0, 10); };
const revOf = (dir, d) => hash(ASPECTS.map(a => join(dir, "img", d.aspects[a].file)));
const draw = args => new Promise((ok, no) => { const p = spawn(process.execPath, [join(HERE, "art_directions.mjs"), "review", ...args], { cwd: REPO, env: { ...process.env, PLAYWRIGHT_MODULE: process.env.PLAYWRIGHT_MODULE || join(HERE, "pw_local.cjs") } }); let out = "", err = "";
  p.stdout.on("data", d => out += d); p.stderr.on("data", d => err += d); p.on("close", c => { const rows = out.split("\n").filter(l => l.startsWith("{")).map(l => JSON.parse(l)); c || !rows.length ? no(Error((out.match(/FAIL .*/) || [err || "nothing was drawn"])[0].slice(0, 300))) : ok(rows); }); });

async function build(dir) {
  mkdirSync(join(dir, "img"), { recursive: true });
  const rows = (await Promise.all(Object.keys(LINES).map(l => draw(["--lines", l, "--out", join(dir, "img")])))).flat(), designs = [], movies = join(REPO, ".render/art/board");
  for (const line of Object.keys(LINES)) for (const art of Object.keys(NAMES)) {
    const mine = rows.filter(r => r.line === line && r.art === art), d = { id: `${line}-${art}`, line, art, name: NAMES[art], trade: LINES[line], why: mine[0].why, aspects: {}, house: {} };
    for (const r of mine) d.aspects[r.asp] = { file: r.file, seed: r.seed }; for (const r of rows.filter(r => r.line === line && r.art === "house")) d.house[r.asp] = r.file;
    if (line === "iphone") for (const a of ASPECTS) { const f = `${art}-${a}-video`; if (existsSync(join(movies, f + ".mp4"))) { for (const e of [".mp4", ".jpg"]) copyFileSync(join(movies, f + e), join(dir, "img", f + e)); (d.video ||= {})[a] = { file: f + ".mp4", still: f + ".jpg" }; } }
    d.rev = revOf(dir, d); designs.push(d);
  }
  save(join(dir, "items.json"), { made: new Date().toISOString(), designs }); copyFileSync(join(HERE, "design-review.html"), join(dir, "index.html")); console.log(`${designs.length} designs in ${dir}`);
}

function serve(dir, port, redraw = draw) {
  const items = join(dir, "items.json"), store = join(dir, "decisions.json"); let queue = Promise.resolve();
  const body = q => new Promise((ok, no) => { let s = ""; q.on("data", d => { s += d; if (s.length > 2e4) { no(Error("too long")); q.destroy(); } }); q.on("end", () => { try { ok(JSON.parse(s)); } catch (e) { no(e); } }); });
  const srv = http.createServer(async (q, r) => {
    const url = new URL(q.url, "http://x"), say = (c, o) => { r.writeHead(c, { "content-type": "application/json", "cache-control": "no-store" }); r.end(JSON.stringify(o)); };
    try {
      if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(q.headers.host || "")) return say(403, { error: "This page answers on this computer only." });
      if (q.method !== "GET" && q.headers["x-design-review"] !== "1") return say(403, { error: "Open the review page to save." });   // no other site can post here
      if (url.pathname === "/api/decisions" && q.method === "GET") return say(200, load(store, {}));
      if (url.pathname === "/api/decisions" && q.method === "PUT") {
        const b = await body(q), all = load(store, {}), d = load(items, { designs: [] }).designs.find(x => x.id === b.id), now = all[b.id] || { n: 0 };
        if (!d) return say(404, { error: "There is no such design." });
        if (!["keep", "revise", "reject", ""].includes(b.vote)) return say(400, { error: "Choose Keep, Revise or Reject." });
        if ((b.n | 0) !== now.n || b.rev !== d.rev) return say(409, { error: "A newer decision or picture is saved.", now, rev: d.rev });
        all[b.id] = { vote: b.vote, note: String(b.note || "").slice(0, 2000), rev: b.rev, at: new Date().toISOString(), n: now.n + 1, past: [...(now.past || []), ...(now.n ? [{ vote: now.vote, note: now.note, rev: now.rev, at: now.at }] : [])].slice(-20) };
        save(store, all); return say(200, all[b.id]);
      }
      if (url.pathname === "/api/regenerate" && q.method === "POST") {
        const b = await body(q), run = queue.then(async () => {
          const all = load(items), d = all.designs.find(x => x.id === b.id); if (!d || !ASPECTS.includes(b.asp)) throw Error("There is no such picture.");
          const seed = (d.aspects[b.asp].seed | 0) + 1, [row] = await redraw(["--only", `${d.id}:${b.asp}:${seed}`, "--out", join(dir, "img")]);
          d.aspects[b.asp] = { file: row.file, seed }; if (d.video) delete d.video[b.asp]; if (row.why) d.why = row.why;   // the video was of the last picture
          d.rev = revOf(dir, d); save(items, all); return d;
        }); queue = run.catch(() => {}); return say(200, await run);
      }
      const name = url.pathname === "/" ? "index.html" : /^\/(items\.json|img\/[\w.-]+)$/.test(url.pathname) ? url.pathname.slice(1) : "", f = join(dir, name);
      if (!name || !existsSync(f)) return say(404, { error: "Not found." });
      const size = statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ""), from = m ? +m[1] : 0, to = m && m[2] ? Math.min(+m[2], size - 1) : size - 1;
      r.writeHead(m ? 206 : 200, { "content-type": { html: "text/html; charset=utf-8", json: "application/json", jpg: "image/jpeg", mp4: "video/mp4" }[name.split(".").pop()], "content-length": to - from + 1, "accept-ranges": "bytes", "cache-control": "no-store", ...(m ? { "content-range": `bytes ${from}-${to}/${size}` } : {}) });
      createReadStream(f, { start: from, end: to }).pipe(r);
    } catch (e) { say(500, { error: String(e.message || e).slice(0, 300) }); }
  });
  return new Promise(ok => srv.listen(port, "127.0.0.1", () => ok(srv)));
}

async function check() {
  const dir = mkdtempSync(join(tmpdir(), "design-review-")), bad = [], ok = (t, w) => { console.log((t ? "ok    " : "FAIL  ") + w); if (!t) bad.push(w); };
  mkdirSync(join(dir, "img")); const mk = (f, s) => writeFileSync(join(dir, "img", f), s);
  const d = { id: "iphone-poster", line: "iphone", art: "poster", aspects: {}, house: {} }; for (const a of ASPECTS) { mk(`iphone-poster-${a}-1.jpg`, a); d.aspects[a] = { file: `iphone-poster-${a}-1.jpg`, seed: 1 }; } d.rev = revOf(dir, d); save(join(dir, "items.json"), { designs: [d] });
  const redraw = async ([, only]) => { const [id, asp, seed] = only.split(":"), file = `${id}-${asp}-${seed}.jpg`; mk(file, "new " + asp + seed); return [{ file }]; };
  let s = await serve(dir, 0, redraw), base = `http://127.0.0.1:${s.address().port}`;
  const send = (path, method, o, h = { "x-design-review": "1" }) => fetch(base + path, { method, headers: h, body: JSON.stringify(o) }), get = p => fetch(base + p).then(r => r.json());
  ok((await send("/api/decisions", "PUT", { id: d.id, rev: d.rev, vote: "keep", note: "the strong one", n: 0 })).status === 200, "a decision saves");
  await new Promise(r => { s.closeAllConnections(); s.close(r); }); s = await serve(dir, 0, redraw); base = `http://127.0.0.1:${s.address().port}`;
  ok((await get("/api/decisions"))[d.id].note === "the strong one", "it is there after a restart");
  ok((await send("/api/decisions", "PUT", { id: d.id, rev: d.rev, vote: "revise", note: "", n: 1 })).status === 200, "a second save, made on the first, saves");
  const late = await send("/api/decisions", "PUT", { id: d.id, rev: d.rev, vote: "reject", note: "stale", n: 1 });
  ok(late.status === 409 && (await get("/api/decisions"))[d.id].vote === "revise", "a stale save is refused and the newer one stands");
  ok((await send("/api/decisions", "PUT", { id: d.id, rev: d.rev, vote: "keep", n: 2 }, {})).status === 403, "another site cannot save");
  const nd = await (await send("/api/regenerate", "POST", { id: d.id, asp: "4x5" })).json();
  ok(nd.aspects["4x5"].seed === 2 && nd.aspects["1x1"].file === d.aspects["1x1"].file && nd.aspects["9x16"].file === d.aspects["9x16"].file && nd.rev !== d.rev, "one size is made again and the others are untouched");
  ok((await send("/api/decisions", "PUT", { id: d.id, rev: d.rev, vote: "keep", n: 2 })).status === 409, "a decision on the last picture is not taken for the new one");
  ok((await fetch(base + "/img/..%2f..%2fetc%2fpasswd")).status === 404, "nothing outside the folder is served");
  s.closeAllConnections(); s.close(); rmSync(dir, { recursive: true, force: true }); console.log(bad.length ? `${bad.length} failed` : "all passed"); process.exit(bad.length ? 1 : 0);
}

const job = process.argv[2], dir = arg("--dir", join(REPO, ".render/design-review"));
if (job === "build") await build(dir); else if (job === "serve") { await serve(dir, +arg("--port", 18798)); console.log(`Design review: http://127.0.0.1:${arg("--port", 18798)}/`); } else if (job === "check") await check(); else { console.log("build, serve or check: see the top of this file"); process.exit(2); }
