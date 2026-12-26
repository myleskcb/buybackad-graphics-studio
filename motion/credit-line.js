/* PICTURE CREDITS: the one small line an ad carries when one of its pictures' licences asks for it
   (CC BY and CC BY-SA: the author and the licence). The owner, 2026-12-14: "credit if we have to.
   otherwise the bare minimum is best". The shop's own photographs, public domain and CC0 carry nothing.
   Shared by the full ad (motion/fullad.js) and the photo studio's ads (app.js, its stills and videos),
   so every ad credits the same way. */
import { CUTOUT_CREDITS, LINKED_CREDITS } from "./cutout-credits.js";

/** The credit a product cut-out (its file name, no folder or extension) asks for, or "". */
export const cutoutCredit = file => (file && CUTOUT_CREDITS[file]) || "";

/** The one line: a background photograph's credit and each credited cut-out's, each once.
 *  Every picture is cut, graded or framed, so "(modified)". "" when none asks for one. */
export function creditLine(groundCredit, files = []) {
  const parts = [];
  if (groundCredit) parts.push(String(groundCredit).replace(/^Photos?:\s*/i, "").replace(/\s*\(modified\)\s*$/i, ""));
  for (const f of files) {
    const c = cutoutCredit(f);
    if (c && !parts.includes(c)) parts.push(c);
  }
  return parts.length ? (parts.length > 1 ? "Photos: " : "Photo: ") + parts.join(" · ") + " (modified)" + (files.some(f => LINKED_CREDITS.has(f)) ? " · webuy.ad/credits" : "") : "";
}

/* Small, up the ad's right edge, inside the margin the layouts keep clear of words and products,
   light with a soft dark edge so it reads on any picture without drawing the eye.
   bottom: along the foot, centred (OfferUp's gallery cuts the edges off a square); a number where the
   music's credit shares the foot (engine.js creditPlate): from the left, up to that x. */
export function photoCredit(ctx, W, H, text, bottom = false, ink = "") {
  const S = Math.min(W, H), px = Math.max(9, Math.round(S * .0115)), upTo = typeof bottom === "number" ? bottom : 0;
  ctx.save();
  // Keep the whole credit inside the 1.6% pre-flight margin, including the shadow.
  if (bottom) ctx.translate(upTo ? W * .06 : W * .5, H - S * .021);
  else {
    ctx.translate(W - S * .02, H - S * .025);
    ctx.rotate(-Math.PI / 2);
  }
  ctx.font = `500 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  ctx.textAlign = bottom && !upTo ? "center" : "left"; ctx.textBaseline = "bottom";
  // on a flat ground (a composed direction) the line is set in the ad's own ink: white vanished on cream
  if (!ink) { ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = Math.max(2, px * .35); }
  ctx.fillStyle = ink || "rgba(255,255,255,.85)";
  ctx.fillText(String(text), 0, 0, upTo ? upTo - W * .06 - px : bottom ? W * .82 : H * .92);
  ctx.restore();
}
