// Shared by the interactive maker and the campaign export. Evaluate the
// actual product, copy and badge, with all fonts and ground assets ready.
import { fullBlockers, fullPreflight, fullStill } from "./fullad.js";
import { layoutChoices, composition, distinct } from "./stage-layout.js";

export function selectLayout(st, makeAd, history, { only, samples = 8, fresh = false } = {}) {
  const rejected = {};
  const choices = only ? [only] : layoutChoices(st.seed, history);
  const recent = history.slice(-3);
  const sameSet = (id) => history.some((h) => h.id === id && h.stage === st.season_stage);
  if (!only) choices.sort((a, b) => Number(sameSet(a)) - Number(sameSet(b)));
  for (const id of choices) {
    if (!only && ((fresh && id === "classic") || recent.some((h) => h.id === id))) continue;
    const ad = makeAd({ ...st, stage_layout: id });
    if (ad.stage?.layoutId !== id) {
      rejected[id] = ad.stageNote || "Missing artwork";
      continue;
    }
    const still = fullStill(ad);
    const positions = composition(ad.full.rects, ad.W);
    if (!only && recent.some((h) => !distinct(h.positions, positions))) {
      rejected[id] = "Too similar to a recent layout";
      continue;
    }
    const report = fullPreflight(ad, still);
    if (!report.clean) {
      rejected[id] = report.checks.filter((q) => !q.ok).map((q) => q.value);
      continue;
    }
    const issues = motionIssues(ad, still, samples);
    if (issues.length) {
      rejected[id] = issues;
      continue;
    }
    return { ad, entry: { id, stage: st.season_stage, positions }, rejected };
  }
  return { rejected };
}

// A change to the picture or the words can invalidate a previously chosen
// layout. Use the same margins again just before a file is delivered.
export function motionIssues(ad, still, samples = 12) {
  const id = ad.stage.layoutId;
  const ctx = still.getContext("2d");
  let issues = [];
  for (let j = 0; j <= samples; j++) {
    ad.frame(ctx, (j / samples) * (ad.st.duration - 1 / 30), { subsMove: 1, subsFly: 1 });
    issues = fullBlockers(ad);
    const [l, t, r, b] = ad.full.rects.product.map((v) => (v * 1000) / ad.W);
    if (
      (id === "medallion" && Math.hypot(Math.max(716 - l, r - 716), Math.max(388 - t, b - 388)) > 219) ||
      (id === "spread" && (r > 445 || t < 140 || b > 638)) ||
      (id === "ticket" && (r > 574 || t < 341 || b > 768))
    )
      issues.push("Product touches illustration frame");
    if (ad.st.marketplace === "offerup") {
      for (const [name, r] of Object.entries(ad.full.rects))
        if (Math.min(r[0], ad.W - r[2]) < ad.W * 0.09 - 0.5) issues.push(name + " outside gallery safe area");
    }
    if (issues.length) break;
  }
  return issues;
}
