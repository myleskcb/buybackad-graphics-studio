// Private style preferences. One object per ad, so concurrent votes for
// different ads never overwrite each other or touch the account/plan record.
import { sha256 } from "./mail.mjs";

const grade = new Set(["", "good", "neutral", "bad"]);
const aspects = new Set(["layout", "motion", "music", "effects", "background", "product"]);
const valid = /^e(0[1-9]|[123]\d|4[0-8])[a-d]$/;
const json = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Authorization" },
  });
const object = (x) => x && typeof x === "object" && !Array.isArray(x);
function clean(v) {
  if (!object(v) || !grade.has(v.grade) || !object(v.details) || typeof v.note !== "string" || v.note.length > 500)
    return null;
  const details = {};
  for (const [key, value] of Object.entries(v.details)) {
    if (!aspects.has(key) || !value || !grade.has(value)) return null;
    details[key] = value;
  }
  return { grade: v.grade, note: v.note, details };
}

export async function everydayRatings(req, store, owner) {
  const prefix = "v1/" + owner + "/";
  if (req.method === "GET") {
    const { blobs } = await store.list({ prefix });
    const rows = blobs.filter((b) => b.key.startsWith(prefix) && valid.test(b.key.slice(prefix.length)));
    const revision = rows.every((b) => b.etag)
      ? await sha256(owner + JSON.stringify(rows.map((b) => [b.key, b.etag]).sort()))
      : "";
    if (revision && revision === req.headers.get("X-Board-Version")) return json({ owner, revision, unchanged: true });
    const votes = {};
    // Bound concurrent reads. An unchanged board needs just the listing.
    for (let i = 0; i < rows.length; i += 12) {
      await Promise.all(
        rows.slice(i, i + 12).map(async ({ key }) => {
          const raw = await store.get(key);
          if (raw) votes[key.slice(prefix.length)] = JSON.parse(raw);
        }),
      );
    }
    return json({ version: 1, owner, revision, votes });
  }
  if (req.method !== "POST") return json({ error: "Use GET or POST." }, 405);
  if (Number(req.headers.get("content-length")) > 32768) return json({ error: "Ratings too large." }, 413);
  const raw = await req.text();
  if (raw.length > 32768) return json({ error: "Ratings too large." }, 413);
  let data;
  try {
    data = JSON.parse(raw);
  } catch {}
  if (!object(data) || data.version !== 1 || !object(data.votes)) return json({ error: "Invalid ratings." }, 400);
  if (data.owner !== owner) return json({ error: "Account changed. Reload your ratings." }, 409);
  const entries = Object.entries(data.votes).map(([id, v]) => [id, clean(v)]);
  if (!entries.length || entries.length > 12 || entries.some(([id, v]) => !valid.test(id) || !v))
    return json({ error: "Invalid Everyday vote." }, 400);
  await Promise.all(
    entries.map(([id, v]) => {
      if (!v.grade && !v.note && !Object.keys(v.details).length) return store.delete(prefix + id);
      return store.set(prefix + id, JSON.stringify(v));
    }),
  );
  return json({ saved: true, owner });
}
