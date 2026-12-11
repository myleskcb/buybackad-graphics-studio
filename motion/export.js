// Phone Ad Maker export: an MP4 made frame by frame with WebCodecs (no server,
// no upload), or a real-time recording where WebCodecs is missing.

import { canvas, turn3dReady } from "./engine.js";
import { drawShuttered } from "./shutter.js";
import { MotionMeter, regionsOf } from "./motion-audit.js";
import { renderSoundtrack } from "./audio.js";

// Yield to the page without a timer: a background tab throttles setTimeout to
// once a second or even once a minute, which stalls an export somebody left
// running while they switched tabs. A message round trip is not throttled.
const yieldNow = () => new Promise(r => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });

/** Whether this browser can make the MP4 frame by frame: an encoder that takes H.264 at
 *  this size, not only an encoder (a Chromium without H.264, or a Firefox without it, has
 *  VideoEncoder and would fail at the first frame; those record in real time instead). */
export async function canEncode(w = 1080, h = 1920, fps = 30) {
  if (typeof VideoEncoder === "undefined" || typeof window.Mp4Muxer === "undefined") return false;
  return !!(await pickVideoCodec(w, h, fps));
}

// software: a hardware encoder that crashed partway is often fine in software
async function pickVideoCodec(w, h, fps, software = false) {
  for (const codec of ["avc1.640034", "avc1.640028", "avc1.4d0034", "avc1.42003e", "avc1.42001f"]) {
    const cfg = { codec, width: w, height: h, bitrate: Math.round(w * h * fps * .16), framerate: fps, avc: { format: "avc" }, ...(software ? { hardwareAcceleration: "prefer-software" } : {}) };
    try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) return cfg; } catch (e) { /* next */ }
  }
  return null;
}

async function pickAudioCodec() {
  if (typeof AudioEncoder === "undefined") return null;
  for (const [codec, muxCodec] of [["mp4a.40.2", "aac"], ["opus", "opus"]]) {
    const cfg = { codec, sampleRate: 44100, numberOfChannels: 2, bitrate: 160000 };
    try { if ((await AudioEncoder.isConfigSupported(cfg)).supported) return { cfg, muxCodec }; } catch (e) { /* next */ }
  }
  return null;
}

/** Render the whole ad to an MP4 Blob. onProgress(0..1, label). Pass audioBuf
 *  (the rendered soundtrack) to reuse one, or null for a silent video. Every frame
 *  is drawn through the shutter (motion/shutter.js) and measured for jitter as it
 *  is encoded: the result's `motion` is motion-audit.js's report (null if the
 *  meter could not run), DESIGN-LAW 197. */
export async function exportMp4(ad, onProgress = () => {}, { fps = 30, audioBuf, software = false } = {}) {
  const W = ad.W, H = ad.H, M = window.Mp4Muxer;
  const vcfg = await pickVideoCodec(W, H, fps, software);
  if (!vcfg) throw codeError("no-h264", "This browser cannot encode H.264 video at " + W + "×" + H + ".");
  if (audioBuf === undefined) { onProgress(0, "Mixing the sound"); audioBuf = await renderSoundtrack(ad); }
  await phonesReady(ad);
  const acodec = audioBuf ? await pickAudioCodec() : null;
  const muxer = new M.Muxer({
    target: new M.ArrayBufferTarget(),
    video: { codec: "avc", width: W, height: H, frameRate: fps },
    audio: acodec ? { codec: acodec.muxCodec, numberOfChannels: 2, sampleRate: 44100 } : undefined,
    fastStart: "in-memory",
  });
  let failed = null, venc = null, aenc = null, meter = null;
  // an encoder left open after a failure can hold the hardware encoder the
  // next attempt needs, so every way out of here closes both
  const shut = () => { for (const e of [venc, aenc]) try { e && e.state !== "closed" && e.close(); } catch (x) { /* closed */ } };
  try {
    venc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: e => { failed = e; } });
    venc.configure(vcfg);
    if (acodec) {
      // a sound encoder failure is marked, so the next try can drop the sound and keep the video
      aenc = new AudioEncoder({ output: (chunk, meta) => muxer.addAudioChunk(chunk, meta), error: e => { e.code = e.code || "audio"; failed = e; } });
      aenc.configure(acodec.cfg);
    }

    const c = canvas(W, H), ctx = c.getContext("2d"), scratch = canvas(W, H);
    const frames = Math.round(ad.st.duration * fps), dt = 1 / fps;
    // every video is measured as it is made (DESIGN-LAW 197): the jitter half of the motion audit, on
    // the frames it encodes (cheap: each frame read at 288 px). A meter that fails never stops the video.
    try { meter = new MotionMeter(W, H, { fps }); } catch (e) { meter = null; }
    ad.still = null;
    const draw = frameGuard(frames);
    // a moving ground (rule 175): a player of the ad's own, moved to each frame's exact moment before it is drawn
    if (ad.prepareExport) await ad.prepareExport();
    for (let i = 0; i < frames; i++) {
      if (failed) throw failed;
      if (ad.prepareFrame) await ad.prepareFrame(i * dt);
      draw(() => drawShuttered(ad, ctx, scratch, i * dt, dt));
      if (meter) try { meter.frame(c, i * dt); } catch (e) { meter = null; }
      const vf = new VideoFrame(c, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
      venc.encode(vf, { keyFrame: i % (fps * 2) === 0 });
      vf.close();
      while (venc.encodeQueueSize > 6) await yieldNow();
      if (i % 5 === 0) { onProgress(i / frames * .92, "Drawing frames"); await yieldNow(); }
    }
    await venc.flush();
    if (aenc) {
      onProgress(.94, "Encoding the sound");
      const L = audioBuf.getChannelData(0), R = audioBuf.getChannelData(1), step = 4096;
      for (let s = 0; s < audioBuf.length; s += step) {
        const n = Math.min(step, audioBuf.length - s), data = new Float32Array(n * 2);
        data.set(L.subarray(s, s + n), 0); data.set(R.subarray(s, s + n), n);
        const ad2 = new AudioData({ format: "f32-planar", sampleRate: 44100, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(s / 44100 * 1e6), data });
        aenc.encode(ad2); ad2.close();
      }
      try { await aenc.flush(); } catch (e) { e.code = e.code || "audio"; throw e; }
    }
    if (failed) throw failed;
    muxer.finalize();
  } finally { shut(); if (ad.endExport) ad.endExport(); }
  onProgress(1, "Done");
  let motion = null;
  if (meter) try { motion = meter.report(regionsOf(ad)); if (!motion.ok) console.warn("Motion audit:", motion.says.join("; ")); } catch (e) { motion = null; }
  return { blob: new Blob([muxer.target.buffer], { type: "video/mp4" }), ext: "mp4", audio: !!acodec, soundLost: !!audioBuf && !acodec, motion };
}

/** The ad's phones' 3D turns (engine.js, DESIGN-LAW 201), in before the first frame is drawn. */
const phonesReady = ad => turn3dReady((ad.phones || []).map(p => p.meta && p.meta.id).filter(Boolean));

function codeError(code, message) { const e = new Error(message); e.code = code; return e; }

/** One frame that fails to draw keeps the one before it (the canvas still
 *  holds it) rather than losing the whole video; more than one in ten is a
 *  broken look, and that is thrown. */
function frameGuard(total) {
  let bad = 0;
  return fn => {
    try { fn(); }
    catch (e) {
      bad++; console.warn("A frame could not be drawn, keeping the one before:", e);
      if (bad > Math.max(3, total * .1)) { e.code = e.code || "frames"; throw e; }
    }
  };
}

/** The best format the real-time recorder can write here. A bare "video/mp4"
 *  is only trusted where the browser also plays H.264: an open-source Chromium
 *  answers yes and then writes VP9 in an MP4 box, which the platforms refuse. */
export function recorderMime() {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return null;
  const ok = m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } };
  let h264 = false;
  try { h264 = !!document.createElement("video").canPlayType('video/mp4; codecs="avc1.42E01E"'); } catch (e) { /* no */ }
  return ["video/mp4;codecs=avc1,mp4a", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1"].find(ok)
    || (h264 && ok("video/mp4") ? "video/mp4" : null)
    || ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(ok) || "";
}

/** Fallback: play the ad in real time into a MediaRecorder. audioBuf as for
 *  exportMp4. Hiding the tab stops it (timers drop to once a second there, so
 *  it would save a frozen video) with an error that says so. */
export async function recordRealtime(ad, onProgress = () => {}, { fps = 30, audioBuf } = {}) {
  const mime = recorderMime();
  if (mime === null) throw codeError("no-recorder", "This browser cannot record video.");
  const W = ad.W, H = ad.H, c = canvas(W, H), ctx = c.getContext("2d");
  if (audioBuf === undefined) audioBuf = await renderSoundtrack(ad);
  await phonesReady(ad);
  const stream = c.captureStream(fps);
  let actx = null, src = null;
  if (audioBuf) {
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: audioBuf.sampleRate });
      const dest = actx.createMediaStreamDestination();
      src = actx.createBufferSource(); src.buffer = audioBuf; src.connect(dest);
      dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    } catch (e) { console.warn("Recording without sound:", e); src = null; }
  }
  const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 8e6 });
  const parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
  const done = new Promise((res, rej) => { rec.onstop = res; rec.onerror = e => rej((e && e.error) || new Error("The recorder stopped with an error.")); });
  let hidden = false, finish = null;
  const onVis = () => { if (document.hidden) { hidden = true; if (finish) finish(); } };
  document.addEventListener("visibilitychange", onVis);
  ad.still = null;
  const draw = frameGuard(Math.round(ad.st.duration * fps));
  let failed = null;
  // a moving ground (rule 175) plays in real time here, on a player of the ad's own
  if (ad.prepareExport) await ad.prepareExport();
  if (ad.prepareFrame) await ad.prepareFrame(0);
  draw(() => ad.frame(ctx, 0));
  try {
    rec.start(250);
    if (src) { try { await actx.resume(); } catch (e) { /* plays silent */ } src.start(); }
    // a timer on absolute time, not requestAnimationFrame: rAF follows the
    // display (and crawls in a background or headless tab), captureStream does not
    const t0 = performance.now(), step = 1000 / fps;
    await new Promise(resolve => {
      finish = resolve;
      let n = 0;
      const tick = () => {
        if (hidden) return;
        const t = (performance.now() - t0) / 1000;
        if (t >= ad.st.duration) { resolve(); return; }
        if (ad.clipSrc && ad.clipSrc.follow) ad.clipSrc.follow(t, true);
        try { draw(() => ad.frame(ctx, t, { subsFly: 3, subsMove: 2 })); } catch (e) { failed = e; resolve(); return; }
        onProgress(t / ad.st.duration, "Recording");
        n = Math.max(n + 1, Math.floor((performance.now() - t0) / step) + 1);
        setTimeout(tick, Math.max(0, t0 + n * step - performance.now()));
      };
      tick();
    });
  } finally {
    if (ad.endExport) ad.endExport();
    document.removeEventListener("visibilitychange", onVis);
    try { rec.state !== "inactive" && rec.stop(); } catch (e) { /* stopped */ }
    if (src) try { src.stop(); } catch (e) { /* stopped */ }
  }
  await done;
  stream.getTracks().forEach(t => t.stop());
  if (actx) actx.close().catch(() => {});
  if (hidden) throw codeError("hidden", "The recording stopped because this tab was hidden.");
  if (failed) throw failed;
  const type = (rec.mimeType || mime || "video/webm").split(";")[0];
  return { blob: new Blob(parts, { type }), ext: type.includes("mp4") ? "mp4" : "webm", audio: !!src };
}
