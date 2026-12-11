/* THE CREDIT LINE (2026-12-10).

   A photograph whose licence asks for a credit (CC BY, CC BY-SA) carries its artist and licence on every ad
   and video it is drawn in. Backgrounds did since 2026-12-08 (motion/fullad.js); the owner, 2026-12-10, of
   the product photographs that need one: "Small credit line". One line holds every credit an ad owes, its
   background's and its product pictures', so two never overlap: small, up the ad's right edge, inside the
   1.6% margin the layout keeps clear of words and products, light with a soft dark edge, drawn last on each
   frame so nothing covers it. An ad that owes none draws nothing. */
import { CUTOUT_CREDITS } from "./cutout-credits.js";

/** The line an ad owes: its background's credit ("Photo: who / licence (modified)", or none) and the credits
 *  of the product pictures it draws (each phone's meta.id: "sub-<cut-out>" or "sub-<cut-out>@<size>"). */
export function creditLine(groundCredit, phones) {
  const parts = [], seen = new Set();
  const add = (w, l) => { const k = w + " / " + l; if (!seen.has(k)) { seen.add(k); parts.push(k); } };
  if (groundCredit) { const m = /^Photo:\s*(.+?)\s*\/\s*(.+?)(\s*\(modified\))?$/.exec(String(groundCredit)); if (m) add(m[1], m[2]); else add(String(groundCredit), ""); }
  for (const q of phones || []) {
    const id = String((q && q.meta && q.meta.id) || (q && q.id) || "").replace(/^sub-/, "").replace(/@.*$/, "");
    const c = CUTOUT_CREDITS[id]; if (c) add(c[0], c[1]);
  }
  if (!parts.length) return "";
  return (parts.length > 1 ? "Photos: " : "Photo: ") + parts.join("; ") + " (modified)";
}

/** The line drawn: up the right edge, at about 1.15% of the ad's short side (9 px at the least). Returns the
 *  box it took, [x0, y0, x1, y1]: it stands in the margin on purpose, and the pre-flight's edge check leaves it
 *  out (fullad.js fullPreflight). */
export function drawCredit(ctx, W, H, text) {
  if (!text) return null;
  const S = Math.min(W, H), px = Math.max(9, Math.round(S * .0115));
  ctx.save();
  ctx.translate(W - S * .005, H - S * .02);
  ctx.rotate(-Math.PI / 2);
  ctx.font = `500 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  ctx.textAlign = "left"; ctx.textBaseline = "bottom";
  ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = Math.max(2, px * .35);
  ctx.fillStyle = "rgba(255,255,255,.85)";
  const len = Math.min(ctx.measureText(String(text)).width, H * .6), pad = px * .6;
  ctx.fillText(String(text), 0, 0, H * .6);
  ctx.restore();
  return [W - S * .005 - px * 1.3 - pad, H - S * .02 - len - pad, W, H - S * .02 + pad];
}
