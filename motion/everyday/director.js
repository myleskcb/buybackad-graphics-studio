// One deterministic feedback format for the maker, the offline review and the
// campaign compiler. Only catalog IDs cross the file boundary, never scores,
// styles, HTML, product selections or contact information.
export const storageKey = "webuy.everyday.v1";
export const aspects = ["layout", "motion", "music", "effects", "background", "product"];
export const grades = ["good", "neutral", "bad"];
export const blank = () => ({ version: 1, votes: {}, recent: [] });

export function readBoard(data, pool) {
  if (data?.version !== 1 || !data.votes || typeof data.votes !== "object" || Array.isArray(data.votes))
    throw Error("Select an Everyday ratings file.");
  const valid = new Set(pool.map((x) => x.id));
  const out = blank();
  for (const [id, vote] of Object.entries(data.votes)) {
    if (!valid.has(id)) continue;
    if (!vote || ![...grades, ""].includes(vote.grade)) throw Error("Invalid rating for " + id);
    const details = {};
    for (const aspect of aspects)
      if (grades.includes(vote.details?.[aspect])) details[aspect] = vote.details[aspect];
    out.votes[id] = { grade: vote.grade, details, note: String(vote.note ?? "").slice(0, 500) };
  }
  if (Array.isArray(data.recent)) out.recent = data.recent.filter((id) => valid.has(id)).slice(-30);
  return out;
}

export function remember(board, item) {
  board.recent = [...board.recent, item.id].slice(-30);
}

// Candidate traits come from the actual shot, independent of the name.
// Limit feedback so that a single review never dictates a whole direction.
const weight = { layout: 10, motion: 6, music: 5, effects: 3, background: 5, product: 4, palette: 3, direction: 3 };
const sign = (grade) => (grade === "bad" ? -1 : grade === "good" ? 1 : 0);
function fatigue(item, earlier) {
  let sum = 0;
  for (const [key, w] of Object.entries(weight)) if (item[key] && item[key] === earlier[key]) sum += w;
  return sum + (item.id === earlier.id ? 35 : 0);
}

export function shortlist(pool, board, { eligible = () => true, count = 3, accept = () => true } = {}) {
  const byId = new Map(pool.map((p) => [p.id, p]));
  const history = board.recent
    .slice(-30)
    .map((id) => byId.get(id))
    .filter(Boolean)
    .reverse();
  const reviews = Object.entries(board.votes)
    .map(([id, v]) => [byId.get(id), v])
    .filter(([p]) => p);
  const ranked = [];
  for (const item of pool) {
    if (!eligible(item) || board.votes[item.id]?.grade === "bad") continue;
    let affinity = 0;
    for (const [p, v] of reviews) {
      if (p.direction === item.direction) affinity += sign(v.grade);
      for (const a of aspects) if (p[a] && p[a] === item[a]) affinity += 2 * sign(v.details?.[a]);
    }
    const feedback = 15 * sign(board.votes[item.id]?.grade) + 8 * Math.tanh(affinity / 6);
    const repeat = history.reduce((cost, p, j) => cost + fatigue(item, p) * 0.84 ** j, 0);
    ranked.push({ item, feedback, repeat, score: item.fit + feedback - repeat });
  }
  // Compare groups after each choice so three finishes of one template
  // never occupy the three slots. A rejected proof consumes no history.
  const winners = [],
    rejected = [];
  while (winners.length < count && ranked.length) {
    ranked.sort((a, b) => b.score - a.score || (a.item.id < b.item.id ? -1 : 1));
    const row = ranked.shift();
    if (winners.some((x) => x.item.design === row.item.design)) continue;
    if (!accept(row.item)) {
      rejected.push(row.item.id);
      continue;
    }
    winners.push(row);
    for (const r of ranked) r.score -= fatigue(row.item, r.item);
  }
  return { winners, rejected };
}
