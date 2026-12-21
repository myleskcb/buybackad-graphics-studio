// Start the studio locally on port 8899 (or set GFX_BASE).
// Default generates three moments for inspection. --encode exports exact pairs.
// For a new design review run --variety on the whole collection first, then
// --variety --encode. Keep the scheduled --queue recipes and files separate.
import { collection } from "./commercial_set.mjs";
import { queue as scheduled } from "./season_queue.mjs";
const variety = process.argv.includes("--variety");
const films = process.argv.includes("--commercials");
const queue = films ? collection : scheduled;
const campaign = films || variety || process.argv.includes("--queue");
const history = [];
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const base = process.env.GFX_BASE || "http://127.0.0.1:8899",
  root = films ? ".render/commercials" : variety ? ".render/variety" : campaign ? ".render/queue" : ".render/stages";
fs.mkdirSync(root, { recursive: true });
const shots = [
  [
    "parcel",
    "Holiday cash",
    "WE BUY iPHONES",
    "41",
    "kings_horns",
    "Two finishes turn into the light, with a satin ribbon on the front phone.",
  ],
  [
    "globe",
    "New iPhone?",
    "SELL YOUR OLD ONE",
    "3",
    "tree_guitar",
    "A silver phone turns inside a snow globe over an alpine village.",
  ],
  [
    "pine",
    "Christmas cash",
    "WE BUY iPHONES",
    "4",
    "tree_soul",
    "Warm lights swing over a gold phone, framed by pine and ornaments.",
  ],
  ["mint", "Sweet deal", "CASH FOR YOUR iPHONE", "13", "king_swing", "Two finishes fan apart over a rotating peppermint spiral."],
  ["box", "Unwrap cash", "WE BUY iPHONES", "40", "king_swing", "A pair of phones lifts out of a ribboned gift box."],
  [
    "snow",
    "Snow day",
    "CASH FOR iPHONES",
    "5",
    "king_walk",
    "A phone turns between a tree and a snowman as snow settles on the button.",
  ],
  ["deco", "Hello, 2027", "WE BUY iPHONES", "4", "nye_finale", "Gold arches frame a phone as stars drift past and sparks rise."],
  ["orbit", "New year", "CASH FOR iPHONES", "3", "nye_piano", "A silver phone pivots through two luminous rings."],
  ["clock", "Midnight in LA", "WE BUY iPHONES", "23", "nye_sax", "The phones part on a countdown to midnight."],
  ["lights", "Hello 2027", "CASH FOR iPHONES", "31", "nye_flute", "A duet of phones and sweeping violet searchlights."],
  ["toast", "Cheers to 2027", "WE BUY iPHONES", "5", "nye_piano", "A gold bow catches the light in a shower of rising bubbles."],
  ["frost", "Holiday cash", "WE BUY iPHONES", "25", "nye_finale", "Sparks over a frozen stage with a ribbon and evergreen."],
];
const ids = [
  "17-pro-max-silver",
  "17-pro-max-deep-blue",
  "17-pro-max-cosmic-orange",
  "16-pro-max-white",
  "16-pro-max-desert",
  "16-pro-max-black",
  "15-pro-max-natural",
  "14-pro-max-silver",
  "13-pro-max-gold",
  "18-pro-max-glacier",
  "18-pro-glacier",
  "17-pro-silver",
];
const chrome = await puppeteer.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  protocolTimeout: 0,
  args: [
    "--autoplay-policy=no-user-gesture-required",
    "--disable-background-timer-throttling",
    ...(process.platform === "linux" ? ["--font-render-hinting=none"] : []),
    ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []),
  ],
});
const encode = process.argv.includes("--encode");
try {
  const page = await chrome.newPage();
  page.on("pageerror", (e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
  if (films)
    page.on("console", (msg) => {
      if (/Recording skipped|Music skipped|Sound cue|^recording /i.test(msg.text())) {
        console.error(msg.text());
        process.exitCode = 1;
      }
    });
  await page.goto(base + "/tools/feed-stills/");
  await page.evaluate(
    async (logo) => {
      const [E, F, K, A, X, S, D] = await Promise.all(
        ["engine", "fullad", "catalog", "audio", "export", "season", "season-stage"].map((n) => import("/motion/" + n + ".js")),
      );
      const mark = new Image();
      mark.src = logo;
      await mark.decode();
      Object.assign(window, { E, F, K, A, X, S, D, mark, ...(await E.loadPhones("/motion/phones/")) });
    },
    "data:image/png;base64," + fs.readFileSync("scripts/brands/iphones-la.png").toString("base64"),
  );
  for (let i = 0; i < (campaign ? queue : shots).length; i++) {
    const n = i + 1;
    if (process.env.ONLY && !process.env.ONLY.split(",").includes(String(n))) continue;
    const [key, headline, line, hand, track, idea] = shots[i] || [];
    const id = campaign ? queue[i].id : "h" + String(n).padStart(2, "0"),
      file = root + "/" + id;
    const d = campaign ? { n, ...queue[i] } : { n, key, idea, headline, line, track, id };
    if (films) d.recent = [];
    if (variety) {
      d.recent = history;
      if (encode) d.layout = JSON.parse(fs.readFileSync(file + ".plan.json")).entry.id;
    }
    if (encode && process.argv.includes("--resume") && fs.existsSync(file + ".json")) {
      const saved = JSON.parse(fs.readFileSync(file + ".json"));
      if ((!variety && !films) || (saved.layout === d.layout && Object.entries(queue[i]).every(([k, v]) => saved[k] === v)))
        continue;
    }
    const result = await page.evaluate(
      async ({ d, hand, ids, encode }) => {
        const { E, F, K, A, X, S, D, phones, index, mark } = window,
          size = 1080;
        const { n, key, headline, line, track } = d,
          seed = 252060 + (n - 1) * 131;
        const products = d.file
          ? await F.loadSubjectSet(
              { key: d.subject, sets: [[{ file: d.file }, ...(d.file2 ? [{ file: d.file2 }] : [])]] },
              0,
              "/assets/cutouts/",
            )
          : null;
        const base = {
          ...K.DEFAULT_STYLE,
          ...(d.season ? { season: d.season, festive: d.festive, stage_type: d.house ? "house" : "" } : {}),
          ...(products ? { subject: d.subject, subject_set: 1, subject_cat: "phones" } : {}),
          mix: "auto",
          lang: "en",
          aspect: "1:1",
          duration: 8,
          marketplace: "offerup",
          ...(d.layout ? { stage_layout: d.layout, number_format: "parens" } : {}),
          number: "(562) 999-4994",
          // "CALL OR TEXT" leaves the number too small inside OfferUp's gallery crop; the shop's line takes texts
          number_label: "TEXT US",
          area: "Long Beach, CA",
          biz: "iPhones LA",
          feed_where: "LONG BEACH",
          voice: "off",
          season_stage: key,
          feed_burst: "",
          feed_line: line,
          headline,
          points:
            d.points || ["Used, Broken, Sealed", "Cracked, Used, New", "New, Used, Damaged", "Sealed, Open Box, Used"][(n - 1) % 4],
          phones: products?.ids || [...hand].map((j) => (d.layout && j === "a" ? "18-pro-max-silver" : ids[parseInt(j, 16)])),
          snow: n % 2 ? "build" : "settled",
          music_volume: 0.81,
          sfx_volume: d.effectsLevel ?? 0.37,
          track,
          seed,
        };
        const st = F.fullStyle(base, seed, index, {}, ["duration", "lang", "voice", "season", "track"], { moving: true });
        await F.fullGroundReady(st);
        await E.loadFonts(E.fontsFor(st));
        const make = (style) => new F.FullAd({ ...style, claim_logo: mark }, { phones: products?.assets || phones }, size, size);
        const film = key.startsWith("film-");
        const selection =
          d.recent &&
          (await import("/motion/stage-check.js")).selectLayout(st, make, d.recent, {
            only: d.layout,
            samples: encode ? 239 : 30,
            fresh: true,
          });
        if (selection && !selection.ad) {
          if (film && !encode) {
            const alt = make(st);
            if (alt.stage) return { failed: selection.rejected, sample: F.fullStill(alt).toDataURL("image/jpeg", 0.94) };
          }
          return { failed: selection.rejected };
        }
        const ad = selection?.ad || make(st);
        if (!ad.stage?.logo || ad.phones.length !== base.phones.length || st.track !== track)
          throw Error(
            JSON.stringify([
              key,
              st.track,
              st.season_stage,
              st.aspect,
              ad.phones.length,
              !!ad.stage,
              !!ad.stage?.logo,
              ad.stageNote,
            ]),
          );
        if (film && (K.SOUND_ALIASES.track[track] || ad.num.text !== "(562) 999-4994" || st.number_label !== "TEXT US"))
          throw Error("Retired track or wrong contact for " + key);
        if (ad.stage.s.clip && ad.groundClip !== ad.stage.s.clip) throw Error("Missing clip " + key);
        if (!encode && !d.season) {
          const alt = {
            ...st,
            biz: "My Shop",
            feed_claim: "MY SHOP",
            feed_where: "RIVERSIDE",
            number: "(555) 234-5678",
            marketplace: "",
            number_label: "CALL OR TEXT",
            site: "shop.example",
            feed_site: "Visit our website at shop.example",
          };
          const off = new F.FullAd({ ...alt, claim_logo: mark, no_logo: true }, { phones }, size, size);
          const none = new F.FullAd(alt, { phones }, size, size);
          for (const test of [off, none]) {
            if (
              !test.stage ||
              test.claim.logo ||
              test.claim.text !== "MY SHOP" ||
              test.num.text === "MESSAGE US" ||
              !test.full.rects.footer
            )
              throw Error("Customer data missing " + [key, test.stageNote]);
            const report = F.fullPreflight(test, F.fullStill(test));
            if (!report.ok) throw Error(JSON.stringify([key, report.findings]));
          }
          if (off.stage.plate.toDataURL() !== none.stage.plate.toDataURL()) throw Error("Logo toggle " + key);
          const long = new F.FullAd({ ...alt, feed_where: "LONG BEACH • LAKEWOOD • HUNTINGTON BEACH" }, { phones }, size, size);
          if (long.stage || !long.stageNote || !long.full.rects.footer) throw Error("Long copy " + key);
          if (F.fullWords({ ...st, site: "example.com" }).every((f) => f.level !== "fix")) throw Error("OfferUp site");
        }
        const check = F.fullPreflight(ad, F.fullStill(ad));
        const fire = S.bursts(ad),
          frame = fire.length ? Math.min(216, Math.round((fire.at(-1).t + 0.37) * 30)) : 166;
        const info = {
          name:
            ad.stage.s.name +
            (d.season
              ? " · " +
                (products
                  ? d.file.includes("macbook")
                    ? "MacBook"
                    : d.subject === "ipad"
                      ? "iPad"
                      : d.file.includes("imac")
                        ? "iMac"
                        : "Mac Studio"
                  : "iPhone")
              : ""),
          ...(selection ? { entry: selection.entry, headlineRows: ad.stage.headlineRows, foil: !!ad.stage.layout.foil } : {}),
          ...(film
            ? {
                cues: ad.cues,
                number: ad.num.text,
                credit: E.musicCredit(st),
                colours: [ad.stage.dark, ad.stage.hot, ad.stage.ink],
              }
            : {}),
          logo: ad.stage.logo,
          seed: st.seed,
          products: F.renderedProducts(ad),
          texts: [st.headline, st.feed_line, st.points, st.number_label, st.number, st.feed_claim, st.feed_where, st.feed_burst],
          clip: ad.groundClip,
          fire: fire.map((e) => e.t),
          frame,
          tempo: st.bpm,
          check,
          rects: ad.full.rects,
        };
        if (!encode) {
          const issues = new Set(),
            ctx = E.canvas(size, size).getContext("2d");
          for (let j = 0; j < 240; j += d.season ? 8 : 1) {
            ad.frame(ctx, j / 30, { subsMove: 1, subsFly: 1 });
            F.fullBlockers(ad).forEach((msg) => issues.add(msg));
          }
          info.issues = [...issues];
          const c = E.canvas(1200, 400),
            cx = c.getContext("2d"),
            src = E.canvas(size, size);
          for (const [j, t] of [0, 2.35, 7.96].entries()) {
            ad.frame(src.getContext("2d"), t, { subsMove: 1, subsFly: 1 });
            cx.drawImage(src, j * 400, 0, 400, 400);
          }
          return { ...info, data: c.toDataURL("image/jpeg", 0.95) };
        }
        if (!check.ok || !(await (await import("/motion/music.js")).sampleBuffer("tracks/" + track)))
          throw Error(JSON.stringify([key, check]));
        const audioBuf = await A.renderSoundtrack(ad);
        if (film) {
          // Compare to the same score with the effects bus closed. Remove the
          // level difference between the two renders for each transient.
          const music = await A.renderSoundtrack({ ...ad, st: { ...ad.st, sfx_volume: 0 } });
          info.effects = [...ad.cues.times, ...info.fire].map((t) => {
            let xx = 0,
              xy = 0,
              yy = 0,
              n = 0;
            const start = Math.max(0, Math.floor((t - 0.1) * audioBuf.sampleRate)),
              end = Math.ceil((t + 0.19) * audioBuf.sampleRate);
            for (let ch = 0; ch < 2; ch++) {
              const x = music.getChannelData(ch),
                y = audioBuf.getChannelData(ch);
              for (let j = start; j < end; j++) {
                xx += x[j] * x[j];
                xy += x[j] * y[j];
                yy += y[j] * y[j];
                n++;
              }
            }
            const db = 10 * Math.log10((yy - (xy * xy) / xx) / n);
            if (!Number.isFinite(db)) throw Error("Missing effect " + key + " at " + t);
            return +db.toFixed(2);
          });
        }
        const out = await X.exportMp4(ad, () => {}, { fps: 30, audioBuf });
        if (!out.audio) throw Error("Missing audio");
        return {
          ...info,
          level: A.loudness(audioBuf),
          motion: out.motion,
          data: await new Promise((res) => {
            let r = new FileReader();
            r.onload = () => res(r.result);
            r.readAsDataURL(out.blob);
          }),
        };
      },
      { d, hand: d.hand || hand, ids, encode },
    );
    delete d.recent;
    if (result.failed) {
      if (result.sample) fs.writeFileSync(file + ".failed.jpg", Buffer.from(result.sample.split(",")[1], "base64"));
      console.error("FAILED", id, result.failed);
      process.exitCode = 1;
      continue;
    }
    const { data, ...meta } = result;
    fs.writeFileSync(file + (encode ? ".raw.mp4" : ".jpg"), Buffer.from(data.split(",")[1], "base64"));
    console.log(
      id,
      meta.entry?.id || meta.clip || "stage",
      meta.check.checks.filter((a) => !a.ok).map((a) => a.value),
      meta.level || "proof",
    );
    assert(meta.check.clean, JSON.stringify(meta.check.findings));
    assert(!meta.issues?.length, JSON.stringify(meta.issues));
    if ((films || variety) && !encode) {
      history.push(meta.entry);
      fs.writeFileSync(file + ".plan.json", JSON.stringify(meta, null, 2));
    }
    if (!encode) continue;
    if (films && (!meta.motion.ok || meta.motion.frames !== 240)) {
      console.error("FAILED", id, meta.motion);
      process.exitCode = 1;
      continue;
    }
    assert(meta.motion.ok && meta.motion.frames === 240);
    assert(Math.abs(meta.level + 16) < 0.25);
    const run = (...args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);
    run(
      "-i",
      file + ".raw.mp4",
      "-t",
      "8",
      "-vf",
      "format=yuv420p",
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "18",
      "-threads",
      "3",
      "-movflags",
      "+faststart",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      file + ".mp4",
    );
    run("-i", file + ".mp4", "-vf", "select=eq(n\\," + meta.frame + ")", "-frames:v", "1", "-q:v", "1", file + ".poster.jpg");
    const asset = (f) => ({
      digest: createHash("sha256").update(fs.readFileSync(f)).digest("hex"),
      bytes: fs.statSync(f).size,
      width: 1080,
      height: 1080,
    });
    const image = asset(file + ".poster.jpg"),
      video = asset(file + ".mp4");
    const pair_id = "webuy-" + (d.date ? "ny" + d.date + "-" : "") + image.digest.slice(0, 12) + "-" + video.digest.slice(0, 12);
    image.filename = pair_id + ".jpg";
    video.filename = pair_id + ".mp4";
    fs.writeFileSync(file + ".json", JSON.stringify({ ...d, pair_id, image, video, ...meta }, null, 2));
  }
} finally {
  await chrome.close();
}
