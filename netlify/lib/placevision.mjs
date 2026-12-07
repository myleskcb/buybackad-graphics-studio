/* DOES A LOCAL KNOW THIS PLACE AT A GLANCE? (2026-12-06; the owner, of a customer's gallery: "these aren't
   recognizable", of a Marine's back at a truck filed under the Vincent Thomas Bridge: "it's his back and no
   imagery", of a stall of pottery filed under Olvera Street, of a helicopter over open water filed under the
   Hermosa Beach Pier).

   A photograph's words (its title, its categories, its tags) say what it was filed under, not what it shows.
   Claude looks at each preview the gallery shows (the site's own 500-pixel copy, places.mjs) and says whether
   someone who lives there would know the place at a glance, and if not why, in a few plain words for the shop
   owner. The gallery moves one it turns down under "Not recommended", unticked; the customer may still take it.

   A verdict is kept per photograph (store pgfx-place-photos, v:<id>), for every account that is shown it, so a
   photograph is looked at once. It runs only with ANTHROPIC_API_KEY set in Netlify, at the house's cost: about
   220 tokens a preview, eight to a request. Without it the gallery keeps the words' own advice
   (placephotos.mjs adviseOf). */
/* the SDK is imported when a batch is judged, not when the function starts (as names.mjs does) */
const sdk = () => import('@anthropic-ai/sdk').then((m) => m.default);

export const VISION_MODEL = 'claude-opus-5-5';
export const visionOn = (env) => !!(env && env.ANTHROPIC_API_KEY);
export const VISION_BATCH = 8;

const SYSTEM = `You check photographs that a local shop will put behind its ads, to show the town it is in.
For each numbered photograph, decide whether someone who lives there would recognise the place at a glance and would be glad to see it: a landmark seen clearly (a pier, a famous ship, a bridge, a lighthouse, a skyline, a city hall, a well-known street, plaza or beach), in good light, the place itself the subject.
Not recognisable, or not fit to stand behind an ad:
- the place is not the subject: goods on a stall, a vehicle, a boat, aircraft or animal in the foreground or in open water, a person or a crowd (above all one seen from behind or close up);
- a close-up, a detail, a plaque, a sign or a logo as the subject, or another firm's brand names prominent;
- an interior; mostly sky, sea, sand, grass or trees with no landmark;
- seen from the air (a drone, a plane, a high tower looking down): recognisable only when the landmark is unmistakable from above and fills the view (the Queen Mary from above, a famous pier); a grid of roofs, a port, a freeway or a district from above is not;
- black and white, blurred, very dark, or a different place than the one it is filed under.
"reason": when not recognisable, at most five plain words for the shop owner ("a man's back, no landmark", "goods on a stall", "mostly open water"); when recognisable, what it shows in at most five words ("the Queen Mary at dusk").
"aerial": whether it is seen from the air or from high above, looking down.
The words given with each photograph are only what it was filed under, and may be wrong: judge the picture.`;

const SCHEMA = {
  type: 'object',
  properties: { photos: { type: 'array', items: { type: 'object', properties: { n: { type: 'integer' }, recognizable: { type: 'boolean' }, aerial: { type: 'boolean' }, reason: { type: 'string' } }, required: ['n', 'recognizable', 'aerial', 'reason'], additionalProperties: false } } },
  required: ['photos'],
  additionalProperties: false,
};

const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const b64 = (bytes) => Buffer.from(bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes).toString('base64');

/**
 * Judge up to VISION_BATCH photographs in one request.
 * items: [{ id, bytes (a JPEG: ArrayBuffer or Uint8Array), filed (what it is filed under), town }]
 * Returns { [id]: { ok, reason } }; an Error with .status when the model fails (503 off, 502 failed).
 * client: an Anthropic client (the checks pass one that answers here); else one is made from env.
 */
export async function judgeBatch(env, items, client) {
  if (!items.length) return {};
  let Anthropic = null;
  if (!client) {
    if (!visionOn(env)) throw Object.assign(new Error('The photo check is not switched on'), { status: 503 });
    Anthropic = await sdk();
    client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 25000 });
  }
  const content = [];
  items.forEach((x, i) => {
    content.push({ type: 'text', text: `Photograph ${i + 1}: filed under "${clean(x.filed, 90) || 'the town'}", near ${clean(x.town, 60) || 'the shop'}.` });
    content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64(x.bytes) } });
  });
  content.push({ type: 'text', text: `Judge each of the ${items.length} photographs.` });
  let res;
  try {
    res = await client.beta.messages.create({
      model: VISION_MODEL,
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      system: SYSTEM,
      messages: [{ role: 'user', content }],
    });
  } catch (e) {
    if (Anthropic && e instanceof Anthropic.RateLimitError) throw Object.assign(new Error('Busy right now'), { status: 503 });
    throw Object.assign(new Error('The photo check did not answer' + (e && e.status ? ' (' + e.status + ')' : '')), { status: 502 });
  }
  if (!res || res.stop_reason === 'refusal' || res.stop_reason === 'max_tokens') throw Object.assign(new Error('The photo check did not finish'), { status: 502 });
  const text = (res.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  let list;
  try { list = JSON.parse(text).photos; } catch (e) { throw Object.assign(new Error('The photo check answered in a form we could not read'), { status: 502 }); }
  const out = {};
  for (const v of Array.isArray(list) ? list : []) {
    const x = items[(v && v.n) - 1]; if (!x) continue;
    out[x.id] = { ok: !!v.recognizable, aerial: !!v.aerial, reason: clean(v.reason, 60) };
  }
  return out;
}
