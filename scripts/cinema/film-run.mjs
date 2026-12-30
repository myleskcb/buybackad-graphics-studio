// Local Cinema build. Only the 48 finished pairs and their index leave here.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { once } from "node:events";
import * as fs from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { filmScores } from "./film-scores.mjs";
import { pairs } from "../../motion/everyday/pairs.js";
import { everydayFilm } from "../../motion/everyday/catalog.js";
import { shopCopy } from "../../motion/shop-offer.js";
import { TRACKS } from "../../motion/tracks.js";
const dir = process.env.CINEMA_CACHE || "scratch_48",
  root = dir + "/shoot",
  write = process.argv.includes("--encode");
const lib = dir + "/node_modules/three/",
  read = (f) => JSON.parse(fs.readFileSync(f));
const digest = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const ids = process.argv.slice(2).filter((s) => /^c\d\d$/.test(s));
fs.mkdirSync(root, { recursive: true });
const files = {
  "/mux.js": "motion/vendor/mp4-muxer.min.js",
  "/three.js": lib + "build/three.module.js",
  "/three.core.js": lib + "build/three.core.js",
  "/rounded.js": lib + "examples/jsm/geometries/RoundedBoxGeometry.js",
  "/film-stage.js": "scripts/cinema/film-stage.js",
  "/mac-wallpapers.js": "mac-wallpapers.js",
  "/watermark.js": "watermark.js",
  "/motion/box-catalog.js": "motion/box-catalog.js",
  "/scripts/brands/iphones-la.png": "scripts/brands/iphones-la.png",
};
for (const icon of Array.from({ length: 13 }, (_, i) => i))
  files["/desktop/" + icon + ".png"] = dir + "/desktop/" + icon + ".png";
const server = createServer((req, res) => {
  const url = req.url;
  if (url === "/")
    return res.end(
      '<!doctype html><script type="importmap">{"imports":{"three":"/three.js"}}</script><script>window.GROUNDS={register(){}}</script><script src="/mac-wallpapers.js"></script><script src="/watermark.js"></script><script src="/mux.js"></script>',
    );
  if (req.method === "POST" && /^\/save\/c\d\d(-\d+.jpg|\.mp4)$/.test(url)) {
    const out = fs.createWriteStream(root + "/" + url.slice(6));
    req.pipe(out);
    out.on("finish", () => res.end("ok"));
    return;
  }
  if (url === "/favicon.ico") return res.writeHead(204).end();
  const line = /^\/mesh\/[a-z0-9-]+\.(bin|json)$/.test(url);
  let path = line
    ? dir + url
    : /^\/(motion\/boxes|assets\/fonts\/(lab)?)\/?[a-z0-9-]+\.(woff2|webp)$/i.test(url)
      ? url.slice(1)
      : files[url];
  if (line && url.endsWith(".bin") && fs.existsSync(path + ".gz")) {
    path += ".gz";
    res.setHeader("Content-Encoding", "gzip");
  }
  if (!path || !fs.existsSync(path)) {
    console.warn("Missing", url);
    return res.writeHead(404).end();
  }
  if (url.endsWith(".js")) res.setHeader("Content-Type", "text/javascript");
  fs.createReadStream(path).pipe(res);
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--use-angle=metal"] });
const ff = (args) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", "-threads", "2", "-filter_threads", "1", ...args]);
try {
  for (const j of filmScores) {
    if (ids.length && !ids.includes(j.id)) continue;
    const source = Object.keys(pairs).find((id) => id.slice(1, 3) === j.id.slice(1));
    const ad = read(".render/everyday/" + source + ".json"),
      film = everydayFilm("film-" + source.slice(0, 3)),
      song = TRACKS.find((x) => x.id === ad.track);
    const music = "assets/everyday/" + pairs[source] + ".mp4";
    assert.equal(ad.pair_id, pairs[source]);
    assert.equal(digest(music), ad.video.digest);
    assert.equal(ad.track, film.track);
    assert.equal(song.credit || "", ad.credit || "");
    assert.equal(ad.products.length, j.models.length);
    assert(shopCopy(ad.texts) && ad.logo && ad.check.clean);
    assert.deepEqual(
      ad.cues.marks.map((m) => m.sound),
      film.sounds,
    );
    assert(ad.cues.marks.length === 4 && ad.cues.points.length === 3);
    const { texts, colours, cues, credit, track } = ad;
    const job = {
      ...j,
      texts,
      colours,
      cues,
      credit,
      track,
      source,
      title: song.title,
      direction: film.direction,
      subject: ad.subject || "iphone",
    };
    assert.equal(job.subject, j.wall ? "mac" : j.models[0].startsWith("tab") ? "ipad" : "iphone");
    const page = await browser.newPage(),
      start = Date.now();
    page.on("pageerror", (e) => console.error(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") console.error(msg.text());
    });
    await page.goto("http://127.0.0.1:" + server.address().port);
    const info = await page.evaluate(
      async ([job, write]) => (await import("/film-stage.js")).shoot(job, write),
      [job, write],
    );
    await page.close();
    const base = root + "/" + j.id;
    if (write) {
      ff([
        "-i",
        base + ".mp4",
        "-i",
        music,
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        base + "-mix.mp4",
      ]);
      fs.renameSync(base + "-mix.mp4", base + ".mp4");
      ff([
        "-i",
        base + ".mp4",
        "-vf",
        "select=eq(n\\," + info.poster + ")",
        "-frames:v",
        "1",
        "-q:v",
        "1",
        base + ".jpg",
      ]);
      info.pair = "webuy-" + digest(base + ".jpg").slice(0, 12) + "-" + digest(base + ".mp4").slice(0, 12);
    }
    fs.writeFileSync(base + (write ? ".json" : ".proof.json"), JSON.stringify({ ...job, ...info }, null, 2));
    console.log(j.id, info.poster, info.pair || "proof", ((Date.now() - start) / 1000).toFixed(2), info.gpu);
  }
} finally {
  await browser.close();
  server.close();
}
