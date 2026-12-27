// The shop requests only a preference per reviewed video. Nothing here
// supplies media, creates opportunities or overrides the shop's approvals.
import { sha256 } from "./mail.mjs";
import { media as entries } from "./review-assets.mjs";
export const seasonalIDs = new Set(entries.filter((r) => !r.id.startsWith("e")).map((r) => r.id));
// A new release must rerank even if no vote changed.
export const selectionVersion = "v1:" + JSON.stringify(entries);
const proofs = "https://admin.iphones.la/api/buy-ads/studio/selection-proof";

export async function shopReader(req) {
  if (req.method !== "GET") return false;
  const token = /^Studio ([a-f0-9]{64})$/.exec(req.headers.get("authorization") || "");
  if (!token) return false;
  const result = await fetch(proofs, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(4500) });
  return result.ok && (await result.json()).digest === (await sha256(token[1]));
}

export function selection(votes) {
  const scores = {};
  for (const item of entries) {
    // The exact queue cut wins, including a deliberate Neutral. An original
    // YR design is also the default for its dated or Hailuo edition.
    const parent = /^film-(yr\d\d)$/.exec(item.stage || "")?.[1];
    const grade = votes[item.id]?.grade || votes[parent]?.grade;
    if (grade === "bad") {
      scores[item.digest] = -1;
      continue;
    }
    if (grade === "neutral") continue;
    let affinity = 0;
    for (const other of entries) {
      const vote = votes[other.id];
      if (!vote) continue;
      if (other.id !== item.id && other.motion === item.motion) {
        affinity += vote.grade === "good" ? 2 : vote.grade === "bad" ? -2 : 0;
      }
      for (const [aspect, key] of [
        ["music", "track"],
        ["layout", "layout"],
        ["background", "background"],
        ["motion", "motion"],
        ["effects", "effects"],
        ["product", "product"],
      ]) {
        if (!item[key] || item[key] !== other[key]) continue;
        affinity += vote.details?.[aspect] === "good" ? 1 : vote.details?.[aspect] === "bad" ? -1 : 0;
      }
    }
    const score = (grade === "good" ? 50 : 0) + Math.max(0, Math.min(10, affinity));
    if (score) scores[item.digest] = score;
  }
  return { version: 1, scores };
}
