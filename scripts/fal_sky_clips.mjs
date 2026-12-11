#!/usr/bin/env node
/* MOVING SKIES: TIMES OF DAY, SUNSETS, PICTURESQUE CLOUDS (2026-12-11; the owner: "can we make more variations
   with FAL like times of day .. cool sky? or sunsets?", "or picture-esque clouds?").

   The moving grounds (motion/clips.js, DESIGN-LAW 175) are drawn first as a still and animated with MiniMax
   Hailuo 02, given the same picture as its first and last frame. Hailuo mangles a photograph's small things
   (traffic, towers, people) and is clean on soft, slow motion: a sky is the best case it has. Each sky here is
   drawn by Seedream v4 (3 cents), animated by Hailuo 02 Standard (about 27 cents for 6 s at 768p), and its last
   0.75 s faded into its opening so it loops without a jump (as the November clips were). Square, and tall (9:16)
   for stories, so a story no longer crops the middle of a square clip.

   No city, no grid of roofs, no people, no text: a sky, a horizon, at most palm silhouettes or a sea.

   usage:  node scripts/fal_sky_clips.mjs --list                    the plan, no key needed
           FAL_KEY=... node scripts/fal_sky_clips.mjs <out dir> [id ...] [--square-only | --tall-only]
           (tall only: one clip a sky, 9:16, which a square ad crops to the sky's middle: half the cost)
           FAL_KEY=... node scripts/fal_sky_clips.mjs <out dir> --stills-only [id ...]
           (the skies as pictures only, no video: 3 cents each, for photographs whose sky is replaced:
           scripts/sky_swap.py. The owner, 2026-12-11: "don't need to use video model for these are photos")
           then  scripts/build_clip_grounds.sh <out dir>  (with these ids added to its list) and the contact
           sheets read by eye before any goes into motion/clips.js
   needs:  node 18+, ffmpeg (the loop), a fal key with credit (about $0.30 a clip; $5 to $8 for the set)
   The model ids and Hailuo's fields are those the November clips used; if fal has renamed a field, its own
   error is printed with the request, so a wrong name shows at the first call. */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const IMAGE_MODEL = process.env.FAL_IMAGE_MODEL || 'fal-ai/bytedance/seedream/v4/text-to-image';
const VIDEO_MODEL = process.env.FAL_VIDEO_MODEL || 'fal-ai/minimax/hailuo-02/standard/image-to-video';
const QUEUE = 'https://queue.fal.run/';
const STYLE = 'photograph, natural light, wide open sky filling most of the frame, calm, high detail, photorealistic, no text, no logo, no watermark, no people, no buildings, no city, no aircraft';
const MOTION = 'the clouds drift slowly and the light shifts gently; the camera stays still; smooth, calm, continuous motion';

/* id, the still's words, the motion's words (the sky's own), its time of day (clips.js tags it) */
export const PLAN = [
  ['sky_dawn', 'a pale dawn sky, soft pink and baby blue, thin wisps of cloud, a faint glow at a low horizon', 'the wisps drift slowly, the glow brightens a little', 'sunrise'],
  ['sky_golden', 'golden hour sky over the Pacific, warm amber light, a few soft clouds, the low sun off to the left side of the frame, two palm tree silhouettes at the edges', 'the clouds drift, the palm fronds sway slightly', 'sunset'],
  ['sky_sunset_sea', 'a vivid sunset over a calm ocean horizon, orange, coral and magenta clouds, the sun touching the sea off to the right side of the frame', 'the sun sinks slowly, the clouds glow and drift, gentle waves', 'sunset'],
  ['sky_blue_hour', 'blue hour sky, deep blue fading to a thin orange line at the horizon, the first stars appearing', 'the stars twinkle faintly, the horizon glow fades slowly', 'night'],
  ['sky_night_stars', 'a clear night sky full of stars over a dark low horizon, a few thin clouds lit by moonlight', 'the thin clouds drift across the stars', 'night'],
  ['sky_clear_day', 'a bright clear blue sky with soft white fair-weather clouds, crisp daylight', 'the white clouds drift slowly across the blue', 'day'],
  ['sky_marine_layer', 'a soft grey-blue coastal morning sky, low marine layer haze over a calm sea, diffuse light', 'the haze rolls slowly, light breaks through a little', 'day'],
  ['clouds_towering', 'towering cumulus clouds lit gold and white by a low sun off to one side, against a deep blue sky', 'the cloud towers billow and grow slowly', 'sunset'],
  ['clouds_cotton_candy', 'cotton-candy clouds at dusk, puffy pink, peach and lavender clouds in a pastel sky', 'the puffy clouds drift and glow softly', 'sunset'],
  ['clouds_racing', 'dramatic white clouds racing across a deep blue sky, strong daylight', 'time-lapse: the clouds race across the sky', 'day'],
  ['clouds_sea_above', 'a sea of clouds seen from above at sunrise, a soft golden sun on the horizon, pastel sky', 'the sea of clouds flows slowly, the sun rises a little', 'sunrise'],
];
const SIZES = { square: { width: 2048, height: 2048 }, tall: { width: 1152, height: 2048 }, wide: { width: 2560, height: 1440 } };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
if (args.includes('--list')) {
  for (const [id, still, move, time] of PLAN) console.log(`${id.padEnd(20)} ${time.padEnd(8)} ${still}\n${' '.repeat(29)}moves: ${move}`);
  process.exit(0);
}
const OUT = args.find((a) => !a.startsWith('--')); if (!OUT) { console.error('usage: FAL_KEY=... node scripts/fal_sky_clips.mjs <out dir> [id ...] [--square-only | --tall-only]'); process.exit(2); }
const KEY = process.env.FAL_KEY; if (!KEY) { console.error('FAL_KEY is not set'); process.exit(2); }
const only = args.filter((a) => !a.startsWith('--') && a !== OUT);
const stillsOnly = args.includes('--stills-only');
const shapes = stillsOnly ? ['wide'] : args.includes('--square-only') ? ['square'] : args.includes('--tall-only') ? ['tall'] : ['square', 'tall'];
mkdirSync(OUT, { recursive: true });

/* fal's queue: submit, ask after it until it is done, then read the answer */
async function run(model, input) {
  const auth = { Authorization: 'Key ' + KEY };
  const sub = await fetch(QUEUE + model, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  const s = await sub.json().catch(() => ({}));
  if (!sub.ok || !s.status_url) throw new Error(`${model} would not take it (${sub.status}): ${JSON.stringify(s).slice(0, 400)}\nsent: ${JSON.stringify({ ...input, image_url: input.image_url && '…', end_image_url: input.end_image_url && '…' })}`);
  for (let i = 0; i < 180; i++) {
    await sleep(i < 5 ? 2000 : 5000);
    const st = await (await fetch(s.status_url, { headers: auth })).json().catch(() => ({}));
    if (st.status === 'COMPLETED') break;
    if (st.status === 'FAILED' || st.error) throw new Error(`${model} failed: ${JSON.stringify(st).slice(0, 400)}`);
  }
  const res = await fetch(s.response_url, { headers: auth });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${model} answered ${res.status}: ${JSON.stringify(j).slice(0, 400)}`);
  return j;
}
async function save(url, to) {
  const r = await fetch(url); if (!r.ok) throw new Error('download failed ' + r.status);
  writeFileSync(to, Buffer.from(await r.arrayBuffer()));
}
/* the loop: the clip's last 0.75 s faded into its first 0.75 s, so its end runs into its start */
function loop(src, to) {
  const d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', src]).toString().trim();
  const f = 0.75, off = (d - f - f).toFixed(3);
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', src, '-filter_complex',
    `[0:v]split[a][b];[a]trim=start=${f},setpts=PTS-STARTPTS[body];[b]trim=end=${f},setpts=PTS-STARTPTS[head];[body][head]xfade=transition=fade:duration=${f}:offset=${off},format=yuv420p[v]`,
    '-map', '[v]', '-an', '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', to]);
}

let spent = 0;
for (const [id, still, move, time] of PLAN) {
  if (only.length && !only.includes(id)) continue;
  for (const shape of shapes) {
    const name = shape === 'square' ? id : shape === 'wide' ? id + '_still' : id + '_tall';
    if (existsSync(`${OUT}/${name}.mp4`) || (stillsOnly && existsSync(`${OUT}/${name}.jpg`))) { console.log(`${name}: already made`); continue; }
    try {
      // a sky to set behind a photograph's landmark is sky alone: the landmark brings the ground and the horizon
      const words = stillsOnly ? `${still.replace(/,? ?(over (a|the) [^,]*|two palm tree silhouettes at the edges|the sun touching the sea[^,]*|over a dark low horizon)/g, '')}, the whole frame is sky, the warmest glow along the bottom edge, no ground, no sea, no horizon line` : still;
      const img = await run(IMAGE_MODEL, { prompt: `${words}. ${STYLE}`, image_size: SIZES[shape], num_images: 1, enable_safety_checker: true });
      const url = img.images && img.images[0] && img.images[0].url; if (!url) throw new Error('no picture came back');
      await save(url, `${OUT}/${name}.jpg`); spent += 0.03;
      if (stillsOnly) { writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ id: name, time, shape, still, image_model: IMAGE_MODEL }, null, 1)); console.log(`${name}: drawn (${time})  ~$${spent.toFixed(2)} so far`); continue; }
      const vid = await run(VIDEO_MODEL, { prompt: `${move}. ${MOTION}`, image_url: url, end_image_url: url, duration: '6', resolution: '768P', prompt_optimizer: false });
      const vurl = (vid.video && vid.video.url) || (vid.videos && vid.videos[0] && vid.videos[0].url); if (!vurl) throw new Error('no video came back: ' + JSON.stringify(vid).slice(0, 300));
      await save(vurl, `${OUT}/${name}.raw.mp4`); spent += 0.27;
      loop(`${OUT}/${name}.raw.mp4`, `${OUT}/${name}.mp4`);
      writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ id: name, time, shape, still, move, image_model: IMAGE_MODEL, video_model: VIDEO_MODEL }, null, 1));
      console.log(`${name}: made (${time}, ${shape})  ~$${spent.toFixed(2)} so far`);
    } catch (e) { console.warn(`${name}: ${e.message}`); }
  }
}
console.log(`done in ${OUT}: about $${spent.toFixed(2)} spent. Read each clip by eye; then build_clip_grounds.sh and motion/clips.js.`);
