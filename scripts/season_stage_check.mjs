import { checkPictures, checkProducts, checkRecipe, phoneIds, renderRevision } from "./shop_recipe.mjs";
import { SHOP_OFFER, shopCopy } from "../motion/shop-offer.js";
// Start the studio locally on port 8899 (or set GFX_BASE).
// Default generates three moments for inspection. --encode exports exact pairs.
// For a new design review run --variety on the whole collection first, then
// --variety --encode. Keep the scheduled --queue recipes and files separate.
// When only the music of a released ad changes: --queue --encode --sound-only, before season_publish.mjs (the 16 New
// Year originals: --year-studies --encode --sound-only, then the audit, then season_board.mjs --build). The released
// picture stays, frame by frame (another computer draws the same type a pixel or two apart). Only the area of the
// music credit comes from the new export, for the last three seconds (with a photo's credit, the whole foot throughout).
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { collection } from "./commercial_set.mjs";
import { queue as scheduled, originals } from "./season_queue.mjs";
import { TRACKS } from "../motion/tracks.js";
import { yearTrack } from "../motion/year-studies.js";
const variety = process.argv.includes("--variety");
const everyday = process.argv.includes("--everyday");
const dayJob = (await import("./everyday_campaign.mjs")).everydayJob(process.argv);
const houseAudio = !!dayJob?.queue[0]?.houseSet;
const studies = process.argv.includes("--year-studies");
const hailuo = process.argv.includes("--hailuo");
const matrix = process.argv.includes("--matrix");
if (matrix && (!hailuo || process.argv.includes("--encode"))) throw Error("Use --matrix on Hailuo proofs only");
if (hailuo && !studies) throw Error("Use --hailuo with --year-studies only");
const films = everyday || studies || process.argv.includes("--commercials");
const queue = everyday ? dayJob.queue : studies ? (await import("./year_campaign.mjs")).yearCampaign(hailuo,matrix) : films ? collection : variety ? originals : scheduled;
const campaign = films || variety || process.argv.includes("--queue");
const fixed = films || process.argv.includes("--queue");
if ([everyday, variety, studies, process.argv.includes("--commercials"), process.argv.includes("--queue")].filter(Boolean).length > 1) throw Error("Choose a single campaign");
const verify = process.argv.includes("--verify");
if (verify && (!fixed || process.argv.includes("--encode"))) throw Error("Verify against existing shop proofs without encoding");
if (fixed) queue.forEach(checkPictures);
const soundOnly = process.argv.includes("--sound-only");
if (soundOnly && (hailuo || !(process.argv.includes("--encode") && (studies || process.argv.includes("--queue")))))
  throw Error("Use --sound-only with --queue --encode or --year-studies --encode");
const released = !soundOnly ? [] : studies ? (await import("../netlify/lib/review-assets.mjs")).originals
  : [...(await import("../netlify/lib/seasonal-feed.mjs")).releases, ...(await import("../netlify/lib/shop-rotation.mjs")).default];
const history = [];
const base = process.env.GFX_BASE || "http://127.0.0.1:8899",
  root = everyday ? dayJob.root : matrix ? ".render/year-matrix" : hailuo ? ".render/year-hailuo" : studies ? ".render/year-studies" : films ? ".render/house-commercials" : variety ? ".render/variety" : campaign ? ".render/queue" : ".render/stages";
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
// The board's records of the originals hold no report. Their photo is one frame of their own video, so the new
// export has to choose that same frame (a few levels apart when another FFmpeg wrote the JPEG).
function samePhoto({ id, pair_id }, frame) {
  const file = "assets/offerup-ny27/" + pair_id;
  const gray = (src, ...filter) => execFileSync("ffmpeg", ["-v", "error", "-i", src, ...filter, "-frames:v", "1", "-pix_fmt", "gray", "-f", "rawvideo", "-"],
    { maxBuffer: 2e6 });
  const photo = gray(file + ".jpg");
  const apart = (n) => gray(file + ".mp4", "-vf", "select=eq(n\\," + n + ")").reduce((most, v, i) => Math.max(most, Math.abs(v - photo[i])), 0);
  const off = apart(frame), beside = [frame - 1, frame + 1].map(apart);
  assert(off <= 24 && beside.every((n) => n > 2 * off), id + " chose another photo " + [off, beside]);
}
try {
  const page = await chrome.newPage();
  page.on("pageerror", (e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
  if (fixed) {
    const studio = new URL(base).origin;
    const clips = new Set(queue.flatMap(({ stage_background: id }) =>
      id ? [".webp", "-sheet.webp", ".mp4"].map(ext => "/motion/clips/" + id + ext) : [],
    ));
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      const { origin, pathname } = new URL(request.url());
      if ((houseAudio && (pathname.startsWith("/motion/sounds/") || /\.(mp3|wav|ogg|aac|m4a)$/i.test(pathname))) ||
          (origin !== "null" && origin !== studio) || /^\/(api|motion\/stage-art)\//.test(pathname) || (pathname.startsWith("/motion/clips/") && !clips.has(pathname))) {
        console.error("Unexpected remote asset, API call or background", pathname);
        process.exitCode = 1;
        return request.abort();
      }
      return request.continue();
    });
    page.on("console", (msg) => {
      if (/Recording skipped|Music skipped|Sound cue|^recording /i.test(msg.text())) {
        console.error(msg.text());
        process.exitCode = 1;
      }
    });
  }
  // Start each queued film with fresh image and video decoders. Reusing
  // the same clip in the dated and schedule batches must match a single
  // render with ONLY, including Chrome's downsampling of cached sources.
  async function openStudio() {
    await page.goto(base + "/tools/feed-stills/", { timeout: 120000 });
    // The stage compiler runs locally. The production site blocks scripts/.
    await page.addScriptTag({ url: new URL("/watermark.js", base).href });
    await page.evaluate(
      async (logo, fixed) => {
        const [E, F, K, A, X, S, D] = await Promise.all(
          ["engine", "fullad", "catalog", "audio", "export", "season", "season-stage"].map((n) => import("/motion/" + n + ".js")),
        );
        const { dressShopAd } = await import("/scripts/house_stage.mjs");
        window.dressShopAd = dressShopAd;
        const source = new Image();
        source.src = logo;
        await source.decode();
        // Decode the large master once. Chrome may change its subsampling
        // after the first few uses of a downsized HTMLImageElement.
        const mark = fixed ? await createImageBitmap(source, { resizeWidth: 464, resizeQuality: "high" }) : source;
        Object.assign(window, { E, F, K, A, X, S, D, mark, ...(await E.loadPhones("/motion/phones/")) });
      },
      "data:image/png;base64," + fs.readFileSync("scripts/brands/iphones-la.png").toString("base64"),
      fixed,
    );
  }
  let loaded = false;
  for (let i = 0; i < (campaign ? queue : shots).length; i++) {
    const n = i + 1;
    if (process.env.ONLY && !process.env.ONLY.split(",").includes(String(n))) continue;
    const [key, headline, line, hand, track, idea] = shots[i] || [];
    const id = campaign ? queue[i].id : "h" + String(n).padStart(2, "0"),
      file = root + "/" + id + (matrix ? "-"+queue[i].stage_background : "");
    const d = campaign ? { n, ...queue[i] } : { n, key, idea, headline, line, track, id };
    if (fixed) d.layout ??= "classic";
    if (films || (fixed && d.key.startsWith("film-"))) d.recent = [];
    const keep = soundOnly && released.find((r) => r.id === id);
    if (soundOnly) {
      const song = TRACKS.find((t) => t.id === d.track);
      assert(song?.alone, id + " still plays the sound it was released with");
      assert(keep && keep.track !== d.track, id + " already plays " + d.track + ". Export it in full, or restore the release it replaces");
      d.replaces = (yearTrack(keep.track) || TRACKS.find((t) => t.id === keep.track))?.credit || "";
      d.unmarked = !keep.makerCredit; // the released picture stays as it is, without the maker's credit too
    }
    if (variety) {
      d.recent = history;
      if (encode) d.layout = JSON.parse(fs.readFileSync(file + ".plan.json")).entry.id;
    }
    if (everyday && encode) {
      const plan = JSON.parse(fs.readFileSync(file + ".plan.json"));
      assert.equal(plan.renderRevision, renderRevision, "Run fresh proofs before encoding " + id);
    }
    if (encode && process.argv.includes("--resume") && fs.existsSync(file + ".json")) {
      const saved = JSON.parse(fs.readFileSync(file + ".json"));
      let current = true;
      if (fixed) {
        try {
          checkRecipe(saved, queue[i]);
        } catch {
          current = false;
        }
      }
      if (everyday && !fs.existsSync(file + ".plan.json")) throw Error("Run the proof pass before resuming "+id);
      if (everyday && current) {
        const plan = JSON.parse(fs.readFileSync(file + ".plan.json"));
        current = ["entry","cues","products","texts","plateDigest","makerCredit"].every(k => JSON.stringify(plan[k]) === JSON.stringify(saved[k]));
      }
      if (
        current &&
        campaign &&
        saved.layout === d.layout &&
        Object.entries(queue[i]).every(([k, v]) => saved[k] === v) &&
        [".mp4", ".poster.jpg"].every(
          (ext, i) =>
            fs.existsSync(file + ext) &&
            createHash("sha256")
              .update(fs.readFileSync(file + ext))
              .digest("hex") === (i ? saved.image : saved.video)?.digest,
        )
      )
        continue;
    }
    if (!loaded || (process.argv.includes("--queue") && d.key.startsWith("film-"))) {
      await openStudio();
      loaded = true;
    }
    const result = await page.evaluate(
      async ({ d, models, encode, shop, fixed }) => {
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
          ...shop,
          offer_profile: fixed ? shop.offer_profile : undefined,
          offer_id: d.id,
          stage_layout: d.layout,
          stage_background: d.stage_background || "",
          voice: "off",
          season_stage: key,
          feed_burst: "",
          feed_line: line,
          headline,
          points:
            d.points || ["Used, Broken, Sealed", "Cracked, Used, New", "New, Used, Damaged", "Sealed, Open Box, Used"][(n - 1) % 4],
          phones: products?.ids || models,
          snow: (fixed ? parseInt(d.id, 36) : n) % 2 ? "build" : "settled",
          music_volume: 0.81,
          sfx_volume: d.effectsLevel ?? 0.37,
          track,
          ...(d.cue_track ? { cue_track: d.cue_track } : {}),
          seed,
        };
        const sound = d.houseSet ? await import("/scripts/house_sound.mjs") : null;
        const design = sound?.soundPlan(d.id);
        // The fixed style validator expects the template's original catalog
        // entry. Validate its layout, then bind our own cues before any load.
        if (design) {
          if (track !== design.track) throw Error("Wrong private soundtrack " + d.id);
          base.track = D.stageFor(base).track;
        }
        const st = F.fullStyle(base, seed, index, {}, ["duration", "lang", "voice", "season", "track"], { moving: true });
        if (fixed && JSON.stringify(st) !== JSON.stringify(F.fullStyle({ ...base, seed: 1 }, 1, index)))
          throw Error("Seed changed recipe " + d.id);
        if (design) Object.assign(st, { track, cue_track: track, bpm: design.bpm });
        await F.fullGroundReady(st);
        await E.loadFonts(E.fontsFor(st));
        if ((key.startsWith("film-yr") || (/^film-e\d/.test(key) && !products)) && st.phones.some((id) => !E.TURN3D[id]?.frames.length))
          throw Error("3D frames unavailable for " + d.id);
        let returnLight = 0;
        const make = (style) => {
          const ad = window.dressShopAd(
            new F.FullAd({ ...style, claim_logo: mark }, { phones: products?.assets || phones }, size, size),
            d, d.unmarked ? { draw() {} } : window.PgfxMark,
          );
          if (d.houseSet && ad.stage) ad.stage.s.houseSet.returnLight = returnLight;
          if (design && ad.stage) {
            ad.cues = design.cues;
            ad.stage.wordTimes = ad.cues.times;
            ad.spot.end = ad.cues.times[1];
            Object.assign(ad.stage.s, { track, musicStart: 0, sounds: ad.cues.marks.map((m) => m.sound) });
          }
          return ad;
        };
        const film = key.startsWith("film-");
        const select = d.recent && (await import("/motion/stage-check.js")).selectLayout;
        const measure = () => select && select(st, make, d.recent, {
          only: d.layout,
          samples: encode ? 239 : 30,
          fresh: true,
        });
        let selection = measure();
        // Preserve the selected device. Only the lighting can change, and
        // every retry still has to pass the complete shop preflight.
        while (d.houseSet && !selection?.ad && returnLight < 3 &&
               selection?.rejected[d.layout]?.some?.(msg => msg.endsWith("against the ground"))) {
          returnLight++;
          selection = measure();
        }
        if (selection && !selection.ad) {
          if (film && !encode) {
            const alt = make(st);
            if (alt.stage) return { failed: selection.rejected, sample: F.fullStill(alt).toDataURL("image/jpeg", 0.94) };
          }
          return { failed: selection.rejected };
        }
        const ad = selection?.ad || make(st);
        if (/^film-e\d/.test(key) && products && ad.stage?.turn?.length !== 120) throw Error("No matching Cinema turn for "+d.id);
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
        if (fixed && (!ad.stage.s.native || (d.stage_background ? ad.groundClip !== d.stage_background || !ad.groundImg : ad.groundClip || ad.groundImg) || ad.stage.layoutId !== d.layout))
          throw Error("Unexpected stage for " + d.id);
        if (
          !ad.full.rects["call to action"] ||
          !ad.full.rects.number ||
          K.SOUND_ALIASES.track[track] ||
          ad.num.text !== shop.number ||
          st.number_label !== shop.number_label
        )
          throw Error("Retired track or wrong contact for " + d.id + " " + key);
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
          posterDelay = key.startsWith("film-yr") ? 0.32 : 0.37,
          frame = fire.length ? Math.min(216, Math.round((fire.at(-1).t + posterDelay) * 30)) : 166;
        // Hash actual scenery pixels before the product, lettering and credit.
        // A new name for an old backdrop is still a repeat.
        let plateDigest;
        if (d.houseSet) {
          const sample = E.canvas(96, 96).getContext("2d");
          sample.drawImage(ad.stage.bg, 0, 0, 96, 96);
          const pixels = sample.getImageData(0, 0, 96, 96).data;
          const hash = await crypto.subtle.digest("SHA-256", pixels);
          plateDigest = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
        }
        const info = {
          makerCredit: !d.unmarked,
          ...(d.houseSet ? { plateDigest, returnLight } : {}),
          profile: st.offer_profile,
          face: ad.stage.s.face,
          palette: ad.stage.s.palette,
          number: ad.num.text,
          colours: [ad.stage.dark, ad.stage.hot, ad.stage.ink],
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
                credit: E.musicCredit(st),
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
        if (d.stage_background) {
          await ad.prepareExport();
          if (!ad.clipSrc?.ready || !ad.cues.scene) throw Error("Missing video or cue " + d.stage_background);
          // Hold every other animation at the same clock time. Compare the
          // actual composite against one using the film's static cover.
          const player=ad.clipSrc, target=E.canvas(size,size), ctx=target.getContext("2d");
          const sample=E.canvas(128,128).getContext("2d",{willReadFrequently:true});
          const snapshot=t=>{
            ad.frame(ctx,t,{subsMove:1,subsFly:1});
            sample.drawImage(target,0,0,128,128);
            return sample.getImageData(0,0,128,128).data;
          };
          const moving=[], contrast=[];
          for (const t of [...Array.from({length:16},(_,i)=>i/2),ad.cues.scene.t,239/30]) {
            ad.clipSrc=null;
            const still=snapshot(t);
            ad.clipSrc=player;
            await ad.prepareFrame(t);
            const live=snapshot(t);
            let sum=0;
            for(let i=0;i<live.length;i++) sum+=(live[i]-still[i])**2;
            moving.push(+Math.sqrt(sum/(128*128*3)).toFixed(3));
            const reads=F.fullPreflight(ad,target).checks.find(x=>x.id==="reads");
            if (!reads.ok || F.fullBlockers(ad).length) throw Error(d.id+" at "+t+" "+reads.value+" "+F.fullBlockers(ad));
            contrast.push(parseFloat(reads.value)||99);
          }
          info.live={moving,minimumContrast:Math.min(...contrast)};
          if (moving.filter(n=>n>.1).length<12) throw Error(d.id+" hidden background "+moving);
        }
        if (!encode) {
          const issues = new Set(),
            ctx = E.canvas(size, size).getContext("2d");
          for (let j = 0; j < 240; j += d.season ? 8 : 1) {
            if (d.stage_background) await ad.prepareFrame(j / 30);
            ad.frame(ctx, j / 30, { subsMove: 1, subsFly: 1 });
            F.fullBlockers(ad).forEach((msg) => issues.add(msg));
          }
          info.issues = [...issues];
          const c = E.canvas(1200, 400),
            cx = c.getContext("2d"),
            src = E.canvas(size, size);
          for (const [j, t] of [0, 2.35, 7.96].entries()) {
            if (d.stage_background) await ad.prepareFrame(t);
            ad.frame(src.getContext("2d"), t, { subsMove: 1, subsFly: 1 });
            cx.drawImage(src, j * 400, 0, 400, 400);
          }
          if (d.stage_background) ad.endExport();
          return { ...info, data: c.toDataURL("image/jpeg", 0.95) };
        }
        if (!check.ok || (!design && !(await (await import("/motion/music.js")).sampleBuffer("tracks/" + track))))
          throw Error(JSON.stringify([key, check]));
        const audioBuf = design ? sound.houseMix(d.id) : await A.renderSoundtrack(ad);
        // A song that plays alone (tracks.js) is the recording and nothing else, from its first beat to the ad's end.
        const alone = !design && !!K.recordingOf(track)?.alone;
        if (alone) {
          const song = await (await import("/motion/music.js")).sampleBuffer("tracks/" + track);
          let xx = 0, xy = 0, yy = 0;
          for (let ch = 0; ch < 2; ch++) {
            const x = song.getChannelData(ch), y = audioBuf.getChannelData(ch);
            for (let j = 0; j < audioBuf.length - 1600; j++) {
              xx += x[j] * x[j];
              xy += x[j] * y[j];
              yy += y[j] * y[j];
            }
          }
          info.alone = +(xy / Math.sqrt(xx * yy)).toFixed(5);
          if (!(info.alone > 0.999)) throw Error("Something plays over the song in " + d.id + ": " + info.alone);
          info.effects = [];
        } else if (film) {
          // Compare to the same score with the effects bus closed. Remove the
          // level difference between the two renders for each transient.
          const music = design ? sound.houseMix(d.id, false) : await A.renderSoundtrack({ ...ad, st: { ...ad.st, sfx_volume: 0 } });
          info.effects = [...ad.cues.times, ...info.fire, ...(d.stage_background ? [ad.cues.scene.t] : [])].map((t) => {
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
        // Preserve the mix before browser AAC introduces its encoder
        // delay. The Everyday renderer and a song that plays alone pass PCM to ffmpeg.
        let pcm;
        if (ad.stage.s.everyday || alone) {
          const l = audioBuf.getChannelData(0), r = audioBuf.getChannelData(1);
          const samples = new Float32Array(2 * audioBuf.length);
          if (audioBuf.sampleRate !== 44100) throw Error("Unexpected master rate");
          for (let i = 0; i < l.length; i++) {
            samples[2*i] = l[i];
            samples[2*i + 1] = r[i];
          }
          pcm = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1]);
            reader.onerror = reject;
            reader.readAsDataURL(new Blob([samples]));
          });
        }
        const out = await X.exportMp4(ad, () => {}, { fps: 30, audioBuf });
        if (!out.audio) throw Error("Missing audio");
        if (alone) {
          // The credit's corner, with room for a longer credit it replaces (drawn in another computer's type).
          // A picture's own credit makes way for it, on every frame.
          const pen = E.canvas(1, 1).getContext("2d"), plate = ad.creditPlate(pen);
          pen.font = plate.font;
          const old = d.replaces ? pen.measureText(d.replaces).width * 1.06 + 40 : 0;
          const { creditLine } = await import("/motion/credit-line.js");
          const photo = creditLine(ad.groundCredit, info.products);
          const [x, y] = [photo ? 4 : Math.min(plate.x, size - old), plate.y].map((v) => 2 * Math.floor(v / 2 - 2));
          info.corner = { x, y, w: size - x, h: size - y, from: photo ? 0 : 150 };
        }
        return {
          ...info,
          pcm,
          level: A.loudness(audioBuf),
          motion: out.motion,
          data: await new Promise((res) => {
            let r = new FileReader();
            r.onload = () => res(r.result);
            r.readAsDataURL(out.blob);
          }),
        };
      },
      { d, models: d.file ? [] : phoneIds(d.hand || hand, d.key), encode, shop: SHOP_OFFER, fixed },
    );
    delete d.recent;
    delete d.replaces;
    delete d.unmarked;
    if (result.failed) {
      if (result.sample) fs.writeFileSync(file + ".failed.jpg", Buffer.from(result.sample.split(",")[1], "base64"));
      console.error("FAILED", id, result.failed);
      process.exitCode = 1;
      continue;
    }
    const { data, pcm, ...meta } = result;
    meta.renderRevision = renderRevision;
    if (keep) meta.keeps = keep.pair_id;
    if (d.houseSet) checkProducts(meta, d);
    assert(shopCopy(meta.texts), id + " missing offer copy");
    const output = Buffer.from(data.split(",")[1], "base64");
    if (verify) assert(fs.readFileSync(file + ".jpg").equals(output), id + " changed at the opening, middle or closing frame");
    else fs.writeFileSync(file + (encode ? ".raw.mp4" : ".jpg"), output);
    console.log(
      id,
      meta.entry?.id || meta.clip || "stage",
      meta.check.checks.filter((a) => !a.ok).map((a) => a.value),
      meta.level || (verify ? "identical proof" : "proof"),
    );
    assert(meta.check.clean, JSON.stringify(meta.check.findings));
    assert(!meta.issues?.length, JSON.stringify(meta.issues));
    if (verify) continue;
    if ((d.key.startsWith("film-") || variety) && !encode) {
      history.push(meta.entry);
      fs.writeFileSync(file + ".plan.json", JSON.stringify(meta, null, 2));
    }
    if (!encode) continue;
    if (d.houseSet) {
      const plan = JSON.parse(fs.readFileSync(file + ".plan.json"));
      assert.equal(plan.plateDigest, meta.plateDigest, id + " changed set after proof");
      assert.deepEqual(plan.products, meta.products, id + " changed product after proof");
    }
    if (films && (!meta.motion.ok || meta.motion.frames !== 240)) {
      console.error("FAILED", id, meta.motion);
      process.exitCode = 1;
      continue;
    }
    assert(meta.motion.ok && meta.motion.frames === 240);
    assert(Math.abs(meta.level + 16) < 0.25);
    if (fixed) checkRecipe({ ...d, ...meta }, queue[i]);
    const run = (...args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args], {
      input: pcm && args.includes("pipe:0") ? Buffer.from(pcm, "base64") : undefined,
    });
    if (pcm) assert.equal(Buffer.byteLength(pcm, "base64"), 8 * 44100 * 2 * 4);
    const master = pcm ? ["-f", "f32le", "-ar", "44100", "-ac", "2", "-i", "pipe:0"] : [];
    let picture = ["-i", file + ".raw.mp4", ...master, ...(pcm ? ["-map", "0:v:0", "-map", "1:a:0"] : [])];
    if (keep) {
      // The same ad, moment for moment: only its song and the credit's corner are new.
      if (studies) samePhoto(keep, meta.frame);
      else {
        assert.equal(meta.frame, keep.frame, id + " chose another photo");
        assert.deepEqual([meta.products, meta.texts], [keep.products, keep.texts], id + " is another ad");
      }
      assert.deepEqual([d.key, d.layout, d.stage_background || ""], [keep.stage, keep.layout || "classic", keep.stage_background || ""]);
      const { x, y, w, h, from } = meta.corner;
      picture = ["-i", "assets/offerup-ny27/" + keep.video.filename, "-i", file + ".raw.mp4", ...master, "-filter_complex",
        `[1:v]crop=${w}:${h}:${x}:${y}[corner];[0:v][corner]overlay=${x}:${y}:enable='gte(n,${from})',format=yuv420p[v]`,
        "-map", "[v]", "-map", "2:a:0"];
    }
    run(
      ...picture,
      "-t",
      "8",
      // The Everyday export already contains the studio's 30 fps AVC.
      // Keep that stream and encode the aligned audio only once.
      ...(everyday ? ["-c:v", "copy"] : keep ? [
        "-c:v", "libx264", "-preset", "slow", "-crf", "13", "-threads", "3", // a second generation, so finer
      ] : [
        "-vf", "format=yuv420p", "-c:v", "libx264", "-preset", "fast",
        "-crf", "18", "-threads", "3",
      ]),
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
    fs.unlinkSync(file + ".raw.mp4");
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
