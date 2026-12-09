#!/usr/bin/env node
/* THE VIDEO OUTPUT AUDIT (2026-12-09; the owner: "audit and make sure video output is always good and clean").

   Every other video check holds one piece (one card's export, the sound's levels, the clips' readability). This one
   reads the finished files: a matrix of full video ads, each made through the maker's own export path (fullStyle with
   the video maker's opts.moving, the soundtrack mixed by renderSoundtrack, the MP4 written by exportMp4), across the
   four sizes, three lengths, product lines, areas, every moving scene and the painted and photograph grounds. Each
   file is then measured with ffmpeg:

     file      H.264, 4:2:0, the size asked, 30 fps constant, exactly duration x 30 frames, a stereo sound track whose
               length is the video's (within 50 ms), the moov atom first (a feed plays it at once); AAC wherever the
               browser can write it (one that cannot, as this Chromium, writes Opus: noted, and the maker says so)
     sound     -16 LUFS integrated (within 1.5 LU), true peak at or under -1 dBTP, no silence of a second or more
     picture   no black frame, the first frame not blank, no single-frame jump far bigger than its neighbours that does
               not come back (a flash, the headline's hit, brightens and returns within a few frames and is the ad's
               own; a jump that stays is a ground swapped or a frame lost)
     still     rule 179: nothing stands still longer than 1.5 s (2 s in an ad of 8 s or more) between the number and the
               end card, measured as the clip check measures it (audit.js auditLook, 160 px, a frame changing under 1.5);
               a scene ad on its own file, where the clip is seen to move
     drawing   no frame that failed to draw (exportMp4's frameGuard keeps the one before, quietly), no clip seek
               that timed out (ClipPlayer.seek keeps the frame before after 3 s), no page error
     the ad    the maker's own pre-flight (fullPreflight on fullStill) finds nothing to fix

   It writes, under the output folder: every MP4, a sheet of five moments of each, report.json and a summary.

   usage:  a server that answers byte ranges on the repo (a video's seek needs it), then
           [GFX_BASE=http://127.0.0.1:8971/] node scripts/video_output_audit.mjs [outDir] [--quick]
   Needs ffmpeg and ffprobe on PATH. Exits non-zero on any failure. */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, statSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8971/').replace(/\/?$/, '/');
const OUT = (process.argv.slice(2).find(a => !a.startsWith('--')) || new URL('../.render/video-audit/', import.meta.url).pathname).replace(/\/?$/, '/');
const QUICK = process.argv.includes('--quick');
mkdirSync(OUT, { recursive: true });

/* ---------- the matrix ---------- */
const AREAS = ['Long Beach, CA', '90813', 'Pasadena, CA', 'Brooklyn, NY', 'Dallas, TX', ''];
const LINES = ['iphone', 'iphone', 'iphone', 'android', 'ipad', 'mac', 'console', 'watch', 'gold', 'coins', 'car', 'pokemon', 'camera'];
const ASPECTS = ['1:1', '9:16', '4:5', '16:9'];
const LENGTHS = [6, 8, 10];
const CLIPS = ['clip_lb_harbor', 'clip_lb_port', 'clip_lb_bluff', 'clip_lb_marina', 'clip_neon_street', 'clip_circuit', 'clip_city_gold', 'clip_city_aerial', 'clip_gold_bars', 'clip_phone_light'];
const jobs = [];
// every moving scene, picked by hand as the maker's Background panel does, on its own ground's line and place
CLIPS.forEach((clip, i) => jobs.push({ clip, subject: clip === 'clip_gold_bars' ? 'gold' : 'iphone', area: /lb_/.test(clip) ? 'Long Beach, CA' : /city/.test(clip) ? 'Los Angeles, CA' : AREAS[i % AREAS.length],
  aspect: ASPECTS[i % 4], duration: LENGTHS[i % 3], seed: 101 + i * 37 }));
// and the seeds' own draws (New look): whatever ground and scene each seed draws
const N = QUICK ? 10 : 40;
for (let i = 0; i < N; i++) jobs.push({ clip: '', subject: LINES[i % LINES.length], area: AREAS[(i * 5) % AREAS.length], aspect: ASPECTS[(i * 3) % 4], duration: LENGTHS[(i * 7) % 3], seed: 7919 * (i + 1) + 13 });
jobs.forEach((j, i) => { j.id = String(i + 1).padStart(2, '0') + '-' + (j.clip ? j.clip.replace('clip_', '') : j.subject) + '-' + j.aspect.replace(':', 'x') + '-' + j.duration + 's'; });

/* ---------- make them ---------- */
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const pageErrors = []; page.on('pageerror', e => pageErrors.push(String(e).slice(0, 300)));
await page.goto(BASE + 'motion/?full=1', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });
await page.evaluate(async () => {
  // count what the export forgives quietly: a frame that failed to draw (frameGuard), a clip seek that timed out
  window.__audit = { frameFails: 0, seekSlow: 0 };
  const warn = console.warn; console.warn = (...a) => { if (/could not be drawn/.test(String(a[0]))) window.__audit.frameFails++; warn.apply(console, a); };
  const C = await import('/motion/clips.js'), seek = C.ClipPlayer.prototype.seek;
  C.ClipPlayer.prototype.seek = function (t) { const t0 = performance.now(); return seek.call(this, t).then(r => { if (performance.now() - t0 > 2900) window.__audit.seekSlow++; return r; }); };
});

const made = [];
for (const j of jobs) {
  const errsBefore = pageErrors.length;
  const r = await page.evaluate(async j => {
    const E = await import('/motion/engine.js'), F = await import('/motion/fullad.js'), X = await import('/motion/export.js'), K = await import('/motion/catalog.js'), A = await import('/motion/audio.js');
    window.__audit.frameFails = 0; window.__audit.seekSlow = 0;
    const { phones, index } = await E.loadPhones('/motion/phones/');
    const pick = j.clip ? { ground_kind: 'moving', ground_clip: j.clip } : {};
    // the line's words as the maker's line switch sets them (app.js useTemplate): its first headline and its models, kept
    const subs = window.__subs || (window.__subs = (await (await fetch('/motion/subjects.json')).json()).subjects), S = subs.find(x => x.key === j.subject);
    const words = !S || j.subject === 'iphone' ? { headline: 'WE BUY IPHONES', tag: '' } : { subject: S.key, subject_set: 0, headline: S.heads[0].toUpperCase(), tag: S.models.toUpperCase() };
    const st = F.fullStyle({ ...K.DEFAULT_STYLE, ...words, points: null, number: '(562) 555-0142', area: j.area, aspect: j.aspect, duration: j.duration }, j.seed, index, pick, ['headline', 'tag'], { moving: true });
    await F.fullGroundReady(st); await E.loadFonts(E.fontsFor(st));
    const [W0, H0] = E.ASPECTS[st.aspect] || E.ASPECTS['1:1'], k = 1080 / Math.min(W0, H0), W = Math.round(W0 * k / 2) * 2, H = Math.round(H0 * k / 2) * 2;
    const pre = F.fullPreflight(new F.FullAd(st, { phones }, W, H), F.fullStill(new F.FullAd(st, { phones }, W, H)));
    const ad = new F.FullAd(st, { phones }, W, H);
    // rule 179's stillness, measured as clip_grounds_check measures it
    const AU = await import('/motion/audit.js'), rep = await AU.auditLook(st, { phones }, { size: 160, secs: st.duration, sound: false, AdClass: F.FullAd }), fps = rep.fps;
    let run = 0, still = 0; for (let i = Math.round((ad.tl.number + .5) * fps); i < Math.min(rep.motion.length, Math.round((ad.tOutro ?? st.duration) * fps)); i++) { run = rep.motion[i] < 1.5 ? run + 1 : 0; still = Math.max(still, run); }
    const aac = !!(window.AudioEncoder && (await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: 44100, numberOfChannels: 2, bitrate: 160000 }).catch(() => ({}))).supported);
    const buf = await A.renderSoundtrack(ad);
    const t0 = performance.now(), out = await X.exportMp4(ad, () => {}, { audioBuf: buf });
    const bytes = new Uint8Array(await out.blob.arrayBuffer()); let s = '';
    for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
    const gp = st.ground_photo || null;
    return { b64: btoa(s), secs: (performance.now() - t0) / 1000, audio: out.audio, audioCodec: out.audioCodec, aac, still: still / fps, num: ad.tl.number, out: ad.tOutro ?? st.duration, W, H, st: { subject: st.subject, aspect: st.aspect, duration: st.duration, background: st.background, clip: gp && gp.clip || '', photo: gp && !gp.clip ? gp.src : '', colour: st.full_colour, headline: st.headline },
      pre: { ok: pre.ok, fix: pre.findings.filter(f => f.level === 'fix').map(f => f.code + ': ' + f.say), notes: pre.findings.filter(f => f.level !== 'fix').map(f => f.code) }, frameFails: window.__audit.frameFails, seekSlow: window.__audit.seekSlow };
  }, j);
  const file = OUT + j.id + '.mp4';
  writeFileSync(file, Buffer.from(r.b64, 'base64')); delete r.b64;
  made.push({ ...j, file, ...r, pageErrors: pageErrors.slice(errsBefore) });
  console.log(`made ${j.id} (${r.secs.toFixed(1)} s, ${(statSync(file).size / 1e6).toFixed(1)} MB) on ${r.st.clip || r.st.photo || r.st.background}`);
}
await browser.close();

/* ---------- measure them ---------- */
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 }); } catch (e) { return String(e.stdout || '') + String(e.stderr || ''); } };
const ff = args => { try { execFileSync('ffmpeg', ['-nostdin', '-hide_banner', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 }); return ''; } catch (e) { return String(e.stderr || ''); } };
const ffErr = args => { const r = require('node:child_process').spawnSync('ffmpeg', ['-nostdin', '-hide_banner', ...args], { encoding: 'utf8', maxBuffer: 64 << 20 }); return r.stderr || ''; };

const failures = [], notes = new Set();
for (const m of made) {
  const bad = [], f = m.file;
  // the file
  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-count_frames', '-of', 'json', f]) || '{}');
  const v = (probe.streams || []).find(s => s.codec_type === 'video') || {}, a = (probe.streams || []).find(s => s.codec_type === 'audio');
  const frames = +v.nb_read_frames, want = Math.round(m.duration * 30), vdur = frames / 30;
  if (v.codec_name !== 'h264' || !/High|Main|Baseline/.test(v.profile || '')) bad.push(`video codec ${v.codec_name} ${v.profile}`);
  if (!/^yuvj?420p$/.test(v.pix_fmt || '')) bad.push(`pixel format ${v.pix_fmt}`);
  if (+v.width !== m.W || +v.height !== m.H) bad.push(`size ${v.width}x${v.height}, asked ${m.W}x${m.H}`);
  if (v.r_frame_rate !== '30/1' || v.avg_frame_rate !== '30/1') bad.push(`frame rate ${v.r_frame_rate} avg ${v.avg_frame_rate}`);
  if (frames !== want) bad.push(`${frames} frames, ${want} wanted`);
  if (!a) bad.push('no sound track');
  else {
    if (+a.channels !== 2 || (m.aac ? a.codec_name !== 'aac' : !['aac', 'opus'].includes(a.codec_name))) bad.push(`sound ${a.codec_name} ${a.channels}ch ${a.sample_rate} Hz${m.aac ? ' (this browser writes AAC)' : ''}`);
    if (!m.aac) notes.add(`this browser has no AAC encoder, so its files carry ${a.codec_name} sound (the maker tells the customer)`);
    if (Math.abs(+a.duration - vdur) > .05) bad.push(`sound ${(+a.duration).toFixed(3)} s against picture ${vdur.toFixed(3)} s`);
  }
  const head = require('node:fs').readFileSync(f).subarray(0, 4096).toString('latin1');
  if (head.indexOf('moov') < 0 || (head.indexOf('mdat') >= 0 && head.indexOf('mdat') < head.indexOf('moov'))) bad.push('moov is not at the front (not fast-start)');
  // the sound
  const lo = ffErr(['-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const I = +((lo.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop() || '').replace(/[^-\d.]/g, ''), TP = +((lo.match(/Peak:\s+(-?[\d.]+) dBFS/g) || []).pop() || '').replace(/[^-\d.]/g, '');
  if (!(Math.abs(I + 16) <= 1.5)) bad.push(`loudness ${I} LUFS (want -16)`);
  if (!(TP <= -1)) bad.push(`true peak ${TP} dBTP (want at or under -1)`);
  const sil = [...ffErr(['-i', f, '-af', 'silencedetect=n=-50dB:d=1', '-f', 'null', '-']).matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_duration: ([\d.]+)/g)].map(x => [+x[1], +x[2]]);
  if (sil.length) bad.push(`silence ${sil.map(([s, d]) => d.toFixed(1) + ' s at ' + s.toFixed(1)).join(', ')}`);
  // the picture
  const blk = [...ffErr(['-i', f, '-vf', 'blackdetect=d=0.03:pix_th=0.06', '-an', '-f', 'null', '-']).matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map(x => [+x[1], +x[2]]);
  if (blk.length) bad.push(`black ${blk.map(([s, e]) => s.toFixed(2) + '-' + e.toFixed(2) + ' s').join(', ')}`);
  const lim = m.duration >= 8 ? 2 : 1.5;
  /* on a moving scene the house measure (audit.js) draws the clip's first frame and cannot see it move, so a scene ad
     is read on its own file: the same window, a frame at 160 px changing under 1.5 levels counted still */
  if (m.st.clip) {
    const g = run('ffmpeg', ['-nostdin', '-v', 'error', '-i', f, '-vf', 'scale=160:-2,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'])
      .split('\n').filter(l => /YAVG/.test(l)).map(l => +l.split('=')[1]);
    let r = 0, b = 0; g.forEach((y, i) => { const t = (i + 1) / 30; if (t >= m.num + .5 && t < m.out) { r = y < 1.5 ? r + 1 : 0; b = Math.max(b, r); } });
    m.still = b / 30;
  }
  if (m.still > lim + 1e-6) bad.push(`stands still ${m.still.toFixed(2)} s between the number and the end card (rule 179: ${lim} s)`);
  const yl = run('ffmpeg', ['-nostdin', '-v', 'error', '-i', f, '-vf', 'scale=192:-2,format=gray,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'])
    .split('\n').filter(l => /YAVG/.test(l)).map(l => +l.split('=')[1]);
  if (!(yl[0] > 6)) bad.push(`the first frame is blank (mean ${yl[0] && yl[0].toFixed(1)})`);
  const dl = run('ffmpeg', ['-nostdin', '-v', 'error', '-i', f, '-vf', 'scale=192:-2,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'])
    .split('\n').filter(l => /YAVG/.test(l)).map(l => +l.split('=')[1]);
  /* a jump: a step at least 25 levels and five times the median of the second either side. A flash (the headline's
     hit) brightens and comes back within six frames, and is the ad's own; a jump whose frame stays changed is not */
  const jumps = [], flashes = [];
  for (let i = 1; i < dl.length; i++) {
    const near = dl.slice(Math.max(0, i - 30), i + 30).filter((_, k) => k !== Math.min(i, 30)).sort((x, y) => x - y), med = near[near.length >> 1] || 0;
    if (!(dl[i] >= 25 && dl[i] > 5 * Math.max(med, 1))) continue;
    const t = +((i + 1) / 30).toFixed(2), before = yl[i], back = yl.slice(i + 1, i + 8).some(y => Math.abs(y - before) < 6);
    (back || flashes.some(f => Math.abs(f - t) < .3) ? flashes : jumps).push(t);
  }
  if (jumps.length) bad.push(`jumps that do not come back at ${jumps.join(', ')} s`);
  // drawing
  if (m.frameFails) bad.push(`${m.frameFails} frames failed to draw (kept the frame before)`);
  if (m.seekSlow) bad.push(`${m.seekSlow} clip seeks timed out (kept the frame before)`);
  if (m.pageErrors.length) bad.push('page errors: ' + m.pageErrors.join(' | '));
  if (!m.pre.ok) bad.push('pre-flight: ' + m.pre.fix.join('; '));
  // a sheet of five moments, for the eye
  const W = 300, ts = [.4, .3 * m.duration, .55 * m.duration, .8 * m.duration, m.duration - .2];
  ff(['-y', ...ts.flatMap(t => ['-ss', String(t), '-i', f]), '-filter_complex', ts.map((_, k) => `[${k}:v]scale=${W}:-2,trim=end_frame=1[s${k}]`).join(';') + ';' + ts.map((_, k) => `[s${k}]`).join('') + `hstack=inputs=${ts.length}`, '-frames:v', '1', f.replace(/\.mp4$/, '-sheet.jpg')]);
  m.measured = { frames, loudness: I, truePeak: TP, jumps, flashes, still: +m.still.toFixed(2), maxStep: +Math.max(...dl).toFixed(1), medianStep: +dl.slice().sort((x, y) => x - y)[dl.length >> 1].toFixed(2) };
  m.bad = bad;
  if (bad.length) failures.push(m.id + ': ' + bad.join('; '));
  console.log(`${bad.length ? 'FAIL' : 'ok  '} ${m.id}  ${I} LUFS ${TP} dBTP  still ${m.still.toFixed(2)} s${flashes.length ? '  flash ' + flashes.join(', ') + ' s' : ''}${bad.length ? '\n       ' + bad.join('\n       ') : ''}`);
}
writeFileSync(OUT + 'report.json', JSON.stringify(made, null, 1));
[...notes].forEach(n => console.log('note: ' + n));
console.log(`\n${made.length} video ads made and read; ${failures.length} with a problem. Files, sheets and report.json in ${OUT}`);
process.exit(failures.length ? 1 : 0);
