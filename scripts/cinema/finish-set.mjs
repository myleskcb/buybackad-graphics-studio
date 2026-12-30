// Private review only. Publish through the existing 1080/30 shop gate.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
import { shopCopy } from "../../motion/shop-offer.js";
import { pairs } from "../../motion/everyday/pairs.js";
const [cache, output, s, ...cuts] = process.argv.slice(2);
const size = Number(s);
assert(Number.isInteger(size) && size >= 720 && size % 2 === 0 && cuts.length);
const digest = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const run = (...args) =>
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-filter_complex_threads",
    "1",
    "-filter_threads",
    "1",
    "-threads",
    "2",
    ...args,
  ]);
mkdirSync(output, { recursive: true });
const fingerprint = digest("watermark.js") + digest("assets/fonts/satoshi-700.woff2");
const mark = join(cache, "credit-" + size + "-" + fingerprint + ".png");
if (!existsSync(mark)) {
  const b = await puppeteer.launch({
    executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
  });
  try {
    const p = await b.newPage();
    await p.addScriptTag({ path: resolve("watermark.js") });
    const font = readFileSync("assets/fonts/satoshi-700.woff2").toString("base64");
    const url = await p.evaluate(
      async (n, source) => {
        const face = new FontFace("Satoshi", "url(data:font/woff2;base64," + source + ")", { weight: "700" });
        document.fonts.add(await face.load());
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = n;
        window.PgfxMark.draw(canvas.getContext("2d"), n, n);
        return canvas.toDataURL();
      },
      size,
      font,
    );
    writeFileSync(mark, Buffer.from(url.split(",")[1], "base64"));
  } finally {
    await b.close();
  }
}
for (const id of cuts) {
  const plan = JSON.parse(readFileSync(join(cache, id + ".json")));
  const { audio, source, models, texts, cues, track, credit } = plan;
  assert.equal(plan.design, id);
  assert(shopCopy(texts));
  assert.equal(digest(audio).slice(0, 12), pairs[source].split("-")[2]);
  const dir = join(cache, id + "-" + size);
  for (let i = 0; i < 192; i++)
    assert(existsSync(join(dir, String(i).padStart(4, "0") + ".jpg")), id + " frame " + i);
  const video = join(cache, id + ".mp4"),
    image = join(cache, id + ".jpg");
  run(
    "-framerate",
    "24",
    "-i",
    join(dir, "%04d.jpg"),
    "-i",
    mark,
    "-i",
    audio,
    "-filter_complex",
    "[0:v]scale=in_range=full:out_range=tv,format=yuv420p[base];[base][1:v]overlay=0:0:format=yuv420[v]",
    "-map",
    "[v]",
    "-map",
    "2:a:0",
    "-t",
    "8",
    "-c:v",
    "libx264",
    "-threads",
    "2",
    "-crf",
    "15",
    "-preset",
    "veryfast",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "copy",
    "-movflags",
    "+faststart",
    video,
  );
  const streams = JSON.parse(
    execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", video]),
  ).streams;
  const v = streams.find((s) => s.codec_type === "video");
  assert(
    v.width === size &&
      v.height === size &&
      +v.nb_frames === 192 &&
      +v.duration === 8 &&
      streams.some((s) => s.codec_type === "audio"),
  );
  const poster = Math.min(184, Math.round((cues.pulse + 0.37) * 24));
  run("-i", video, "-vf", "select=eq(n\\," + poster + ")", "-frames:v", "1", "-q:v", "1", image);
  const pair = "webuy-" + digest(image).slice(0, 12) + "-" + digest(video).slice(0, 12);
  for (const [file, ext] of [
    [video, "mp4"],
    [image, "jpg"],
  ])
    copyFileSync(file, join(output, pair + "." + ext));
  writeFileSync(
    join(output, id + ".json"),
    JSON.stringify({ id, source, models, texts, track, credit, cues, poster, pair, review: true }, null, 2),
  );
  console.log(id, pair);
}
