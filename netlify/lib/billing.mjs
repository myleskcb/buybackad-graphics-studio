/**
 * Stripe for the plans and the AI credit packs (netlify/lib/plans.mjs).
 * Owner, 2026-10-08: "make it live we can use stripe".
 *
 * Built so that going live is ONE environment variable, STRIPE_SECRET:
 *  - The catalogue makes itself. Each plan, interval and pack is a Stripe
 *    price found by its lookup key (bbad_pro_month, bbad_credits100...), and
 *    created, with its product, the first time it is sold. Change a price in
 *    plans.mjs and the next sale makes the new one and moves the lookup key
 *    to it; people already subscribed keep the price they signed up at.
 *    PRICE_<KEY> (PRICE_PRO_MONTH...; PRICE_PRO, the old name, is
 *    PRICE_PRO_MONTH) points a key at a price made by hand instead.
 *  - The plan switches on when the customer comes back from Checkout
 *    (/checkout/confirm reads the session from Stripe), not only when a
 *    webhook arrives.
 *  - The webhook registers itself at SITE_URL (or Netlify's URL) the first
 *    time someone checks out and keeps its signing secret in Blobs, unless
 *    STRIPE_WEBHOOK_SECRET is set. It carries renewals, plan switches made
 *    in the billing portal, failed payments and cancellations.
 *  - And without any webhook at all, an account whose paid period has run
 *    out is checked against Stripe the next time it signs in (syncDue).
 */
import { PLANS, PACKS, KITS, KIT_UPGRADE, KIT_ADDON_OFF, planId } from './plans.mjs';

const API = 'https://api.stripe.com/v1';
export const WEBHOOK_EVENTS = [
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'charge.refunded',   // a refunded credit pack takes its credits back, a refunded brand kit its kit
];

/** The terms a customer agrees to at checkout (terms.html carries the same
 *  date); recorded on the Checkout session, the subscription or the payment,
 *  and the account, with the time it was given. 2026-11-18: Pro's videos are
 *  counted apart, 30 a month, and Business's are unlimited (plans.mjs). */
export const TERMS_VERSION = '2026-11-24';   // 2026-11-24: brand kits (section 7) and AI name ideas
/** statuses that keep the plan on: past_due is Stripe still retrying the card */
const LIVE = new Set(['active', 'trialing', 'past_due']);

export const billingOn = (env) => !!env.STRIPE_SECRET;
export const stripeMode = (env) => (/^(sk|rk)_test_/.test(env.STRIPE_SECRET || '') ? 'test' : 'live');

/** nested objects and arrays as Stripe's form encoding: a[b][0]=c */
export function form(obj, prefix, out) {
  out = out || new URLSearchParams();
  for (const [k, v] of Object.entries(obj || {})) {
    if (v === undefined || v === null || v === '') continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === 'object') form(v, key, out);
    else out.append(key, String(v));
  }
  return out;
}

export async function stripe(env, method, path, params) {
  const q = params ? form(params) : null;
  const get = method === 'GET' || method === 'DELETE';
  const r = await fetch(API + path + (get && q && [...q].length ? '?' + q : ''), {
    method,
    headers: Object.assign({ Authorization: 'Bearer ' + env.STRIPE_SECRET }, get ? {} : { 'Content-Type': 'application/x-www-form-urlencoded' }),
    body: get ? undefined : q,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error((j.error && j.error.message) || 'Stripe answered ' + r.status);
    e.status = r.status; e.code = j.error && j.error.code;
    throw e;
  }
  return j;
}

/** Everything sellable, by key: plan_interval for the plans, the pack id
 *  for credit packs. */
export function catalog() {
  const out = {};
  for (const [id, p] of Object.entries(PLANS)) {
    for (const [interval, amount] of Object.entries(p.price)) {
      if (amount > 0) out[id + '_' + interval] = { key: id + '_' + interval, product: 'bbad_' + id, name: 'WeBuy.AD ' + p.label, amount, interval, plan: id };
    }
  }
  for (const [id, k] of Object.entries(PACKS)) {
    out[id] = { key: id, product: 'bbad_credits', name: 'WeBuy.AD AI credits', amount: k.price, credits: k.credits, pack: id, label: k.label };
  }
  /* the brand kits (plans.mjs KITS): one-time, alone or as the add-on at a Starter plan's checkout */
  for (const [id, k] of Object.entries(KITS)) {
    out['kit_' + id] = { key: 'kit_' + id, product: 'bbad_brandkit', name: 'WeBuy.AD brand kit', amount: k.price, kit: id, label: k.label };
    out['kit_' + id + '_addon'] = { key: 'kit_' + id + '_addon', product: 'bbad_brandkit', name: 'WeBuy.AD brand kit', amount: k.price - KIT_ADDON_OFF, kit: id, label: k.label + ' (with a plan)' };
  }
  out.kit_upgrade = { key: 'kit_upgrade', product: 'bbad_brandkit', name: 'WeBuy.AD brand kit', amount: KIT_UPGRADE.price, kit: 'upgrade', label: KIT_UPGRADE.label };
  return out;
}
const lookupKey = (key) => 'bbad_' + key;
const overrideFor = (env, key) => env['PRICE_' + key.toUpperCase()] || (key === 'pro_month' ? env.PRICE_PRO : '') || '';

/* The Stripe account is shared (owner, 2026-11-23: WeBuy.AD has no registered
   business yet, so it sells through the iPhones.LA account). A card statement
   is then the account's own prefix, a star and this suffix ("IPHONES.LA*
   WEBUY.AD"): Stripe lets a card charge set only the suffix. A credit pack sets
   it on its payment; a plan's renewals take it from the product. */
export const STATEMENT_SUFFIX = 'WEBUY.AD';

/* The shared account's webhook also hears that account's other sales. Only a
   session the site made (it always names a plan or a pack) or a subscription to
   one of the site's plans may touch an account here: an iPhones.LA
   subscription bought with the same email must not end a WeBuy.AD plan. */
export function ownSession(cs) {
  const md = (cs && cs.metadata) || {};
  return !!((md.plan && planId(md.plan) !== 'free') || PACKS[md.pack] || KITS[md.kit] || md.kit === 'upgrade');
}
export function ownSubscription(sub, env) {
  const item = sub && sub.items && sub.items.data && sub.items.data[0];
  const md = (sub && sub.metadata) || {};
  return !!(planOfPrice(item && item.price, env) || (md.plan && planId(md.plan) !== 'free'));
}

const priceIds = new Map();   // per warm instance: mode:key:amount → price id
export function forgetPrices() { priceIds.clear(); }

async function ensureProduct(env, item) {
  try { return await stripe(env, 'GET', '/products/' + item.product); }
  catch (e) { if (e.status !== 404) throw e; }
  try { return await stripe(env, 'POST', '/products', { id: item.product, name: item.name, statement_descriptor: STATEMENT_SUFFIX }); }
  catch (e) { if (e.code === 'resource_already_exists') return { id: item.product }; throw e; }
}

/** The Stripe price id that sells `key`, made the first time it is asked for. */
export async function priceFor(env, key) {
  const item = catalog()[key];
  if (!item) throw Object.assign(new Error('Unknown plan or pack'), { status: 400 });
  const own = overrideFor(env, key);
  if (own) return own;
  const ck = stripeMode(env) + ':' + key + ':' + item.amount;
  if (priceIds.has(ck)) return priceIds.get(ck);
  const found = await stripe(env, 'GET', '/prices', { lookup_keys: [lookupKey(key)], active: 'true', limit: 10 });
  let price = (found.data || []).find((p) => p.unit_amount === item.amount && p.currency === 'usd'
    && ((p.recurring && p.recurring.interval) || null) === (item.interval || null));
  if (!price) {
    await ensureProduct(env, item);
    price = await stripe(env, 'POST', '/prices', {
      product: item.product, currency: 'usd', unit_amount: item.amount,
      lookup_key: lookupKey(key), transfer_lookup_key: 'true',
      nickname: item.plan ? PLANS[item.plan].label + ' ' + (item.interval === 'year' ? 'yearly' : 'monthly') : item.label,
      recurring: item.interval ? { interval: item.interval } : undefined,
      metadata: { plan: item.plan, interval: item.interval, pack: item.pack, credits: item.credits, kit: item.kit },
    });
  }
  priceIds.set(ck, price.id);
  return price.id;
}

/** which plan a Stripe price sells, or null */
export function planOfPrice(price, env) {
  if (!price) return null;
  const md = price.metadata || {};
  if (md.plan && PLANS[md.plan]) return md.plan;
  const m = /^bbad_([a-z]+)_(month|year)$/.exec(price.lookup_key || '');
  if (m && PLANS[m[1]]) return m[1];
  for (const key of Object.keys(catalog())) {
    const own = overrideFor(env, key);
    if (own && own === price.id) return catalog()[key].plan || null;
  }
  return null;
}

/** what a subscription means for the account */
export function subState(sub, env) {
  const item = sub.items && sub.items.data && sub.items.data[0];
  const price = item && item.price;
  const named = planOfPrice(price, env) || planId((sub.metadata || {}).plan);
  const end = sub.current_period_end || (item && item.current_period_end) || null;   // moved onto the item in newer API versions
  const on = LIVE.has(sub.status) && named !== 'free';
  return {
    id: sub.id, status: sub.status, plan: on ? named : 'free',
    interval: (price && price.recurring && price.recurring.interval) || null,
    periodEnd: end ? end * 1000 : null,
    cancelAt: sub.cancel_at_period_end ? (end ? end * 1000 : null) : sub.cancel_at ? sub.cancel_at * 1000 : null,
    item: (item && item.id) || null,
    customer: typeof sub.customer === 'string' ? sub.customer : (sub.customer && sub.customer.id) || null,
  };
}
/** the account takes the subscription's plan */
export function applySub(user, s, env) {
  const was = planId(user.plan);
  user.plan = s.plan;
  user.sub = Object.assign({}, s, { checkedAt: Date.now() });
  if (s.customer) { user.stripeCustomer = s.customer; user.stripeMode = stripeMode(env); }
  if (was === 'free' && s.plan !== 'free') user.exports = { period: '', count: 0 };   // a fresh count on the first paid day
  return user;
}
/** a stored customer is only good in the mode it was made in (test or live) */
export const customerOf = (user, env) => (user.stripeCustomer && (user.stripeMode || 'live') === stripeMode(env) ? user.stripeCustomer : null);

/** A completed Checkout can still be awaiting payment. The webhook, return
 *  and recovery on a later checkout must agree about what can be delivered. */
export function sessionReady(session, sub, env) {
  if (session.status !== 'complete' || !ownSession(session)) return false;
  const paid = session.payment_status === 'paid';
  if (!paid && session.payment_status !== 'no_payment_required') return false;
  if (session.mode === 'subscription') return !!sub && subState(sub, env).plan !== 'free';
  // Promotion codes can cover the full cost of a kit. Packs always require payment.
  const md = session.metadata || {};
  return session.mode === 'payment' && !!((paid && PACKS[md.pack]) || KITS[md.kit] || md.kit === 'upgrade');
}

/** A paid Checkout session onto the account: the plan, or a pack's credits
 *  once. `sub` is the session's subscription, expanded. Returns what changed. */
export function applySession(user, session, sub, env) {
  const md = session.metadata || {};
  if (!sessionReady(session, sub, env)) return null;
  if (session.mode === 'subscription' && sub) {
    applySub(user, subState(sub, env), env);
    // the brand kit added at a Starter plan's checkout rides on its first invoice
    if (KITS[md.kit]) grantKit(user, session.id, md.kit);
    return 'plan';
  }
  if (session.mode === 'payment' && (KITS[md.kit] || md.kit === 'upgrade')) {
    if (!grantKit(user, session.id, md.kit, md.kit_id)) return null;
    if (session.customer) { user.stripeCustomer = typeof session.customer === 'string' ? session.customer : session.customer.id; user.stripeMode = stripeMode(env); }
    return 'kit';
  }
  if (session.mode === 'payment' && session.payment_status === 'paid' && PACKS[md.pack]) {
    user.paid = Array.isArray(user.paid) ? user.paid : [];
    if (user.paid.includes(session.id)) return null;
    user.paid.unshift(session.id);
    user.paid.length = Math.min(user.paid.length, 50);
    user.creditsBought = Math.max(0, user.creditsBought || 0) + PACKS[md.pack].credits;
    if (session.customer) { user.stripeCustomer = typeof session.customer === 'string' ? session.customer : session.customer.id; user.stripeMode = stripeMode(env); }
    return 'credits';
  }
  return null;
}

/* ---------- the brand kits on an account (DESIGN-LAW 180) ----------
   user.kits = { bought: [{ s: session, tier, at, used: kit id or null, refunded }], saved: [{ id, key, name, tier,
   spec, at, via: "bought" | "plan" | "admin", refunded }] }. A bought kit is a credit until a kit is saved with it;
   a saved kit is one business name, its design free to change, downloaded again any time. */
export function kitsOf(user) {
  const k = (user && user.kits) || {};
  return { bought: Array.isArray(k.bought) ? k.bought : [], saved: Array.isArray(k.saved) ? k.saved : [] };
}
/** a paid kit onto the account, once a session; an upgrade lifts the saved kit it names to Complete */
export function grantKit(user, sid, tier, kitId) {
  const k = user.kits = kitsOf(user);
  if (k.bought.some((b) => b.s === sid)) return false;
  if (tier === 'upgrade') {
    const kit = k.saved.find((x) => x.id === kitId);
    k.bought.unshift({ s: sid, tier: 'upgrade', at: Date.now(), used: kit ? kit.id : null });
    if (kit) kit.tier = 'complete';
    else k.bought.unshift({ s: sid + ':credit', tier: 'complete', at: Date.now(), used: null });   // the kit is gone: a Complete credit instead
  } else k.bought.unshift({ s: sid, tier, at: Date.now(), used: null });
  k.bought.length = Math.min(k.bought.length, 200);
  return true;
}
/** the kits bought and not yet used, a tier */
export const kitCredits = (user) => {
  const out = { essentials: 0, complete: 0 };
  for (const b of kitsOf(user).bought) if (!b.used && !b.refunded && out[b.tier] !== undefined) out[b.tier]++;
  return out;
};
/** a refunded kit's purchase: its credit goes, or the kit made with it stops downloading */
export function refundKit(user, sid) {
  const k = user.kits = kitsOf(user), b = k.bought.find((x) => x.s === sid);
  if (!b || b.refunded) return false;
  b.refunded = true;
  if (b.used) { const kit = k.saved.find((x) => x.id === b.used); if (kit) { if (b.tier === 'upgrade') kit.tier = 'essentials'; else kit.refunded = true; } }
  return true;
}

/** Is the stored subscription due a look at Stripe? Its paid period ran out
 *  (a renewal, a cancellation or a failed card the webhook did not bring), or
 *  it has not been read in three days. */
export function syncDue(user, now) {
  const s = user.sub;
  if (!s || !s.id || planId(user.plan) === 'free') return false;
  now = now || Date.now();
  return (s.periodEnd && now > s.periodEnd + 5 * 60e3) || !s.checkedAt || now - s.checkedAt > 3 * 86400e3;
}
/** Reads the subscription again; true when the account changed. A test-mode
 *  subscription read with live keys is gone, and so is its plan. */
export async function syncSub(user, env) {
  try {
    const sub = await stripe(env, 'GET', '/subscriptions/' + user.sub.id);
    applySub(user, subState(sub, env), env);
    return true;
  } catch (e) {
    if (e.status === 404) { user.plan = 'free'; user.sub = Object.assign({}, user.sub, { status: 'gone', plan: 'free', checkedAt: Date.now() }); return true; }
    console.warn('billing: could not read the subscription, keeping the plan for now', e.message);
    return false;
  }
}

/* ---------- the webhook ---------- */
const whKey = (mode) => 'stripe:whsec:' + mode;

/** Registers the webhook endpoint (once per mode) unless one is configured.
 *  Never for a draft deploy's address, which dies with the draft.
 *  When the site's own address moves (a new primary domain, webuy.ad on
 *  2026-11-18, makes Netlify's URL the new one), the endpoint moves with it:
 *  Stripe does not follow a redirect, so events sent to the old address
 *  would fail once the old host answers 301. Only the site's configured
 *  address (SITE_URL or Netlify's URL) moves it, never the address a request
 *  happened to arrive on, so visitors on two hosts cannot swap it back and
 *  forth. The old secret is kept for events already on their way. */
export async function ensureWebhook(env, store, origin) {
  if (env.STRIPE_WEBHOOK_SECRET) return { ok: true, source: 'env' };
  const mode = stripeMode(env);
  let have = null;
  try { const raw = await store.get(whKey(mode)); if (raw) have = JSON.parse(raw); } catch (e) { /* remake it */ }
  const fixed = !!(env.SITE_URL || env.URL);
  const site = String(env.SITE_URL || env.URL || origin || '').replace(/\/$/, '');
  let host = '';
  try { host = new URL(site).hostname; } catch (e) { /* no address */ }
  const production = /^https:\/\//.test(site) && host && !host.includes('--') && !/^(localhost|127\.)/.test(host);
  const url = production ? site + '/api/stripe-webhook' : '';
  if (have && have.secret && (!url || !fixed || have.url === url)) return { ok: true, source: 'stored', url: have.url };
  if (!url) return { ok: false, reason: 'no production https address to send events to (set SITE_URL)' };
  const list = await stripe(env, 'GET', '/webhook_endpoints', { limit: 100 });
  for (const w of list.data || []) if (w.url === url) await stripe(env, 'DELETE', '/webhook_endpoints/' + w.id);   // its secret is not ours to read
  const w = await stripe(env, 'POST', '/webhook_endpoints', {
    url, enabled_events: WEBHOOK_EVENTS, description: 'WeBuy.AD: plans and AI credits (registered by the site)',
  });
  const moved = !!(have && have.secret);
  await store.set(whKey(mode), JSON.stringify({ id: w.id, secret: w.secret, url, ts: Date.now(), prev: moved ? have.secret : undefined }));
  /* the endpoint at the old address was registered by this site (its id is
     the one kept here), so it goes; one already gone is no matter */
  if (moved && have.id && have.id !== w.id) await stripe(env, 'DELETE', '/webhook_endpoints/' + have.id).catch(() => {});
  return moved ? { ok: true, source: 'moved', url, from: have.url } : { ok: true, source: 'created', url };
}

/* ---------- the payment method domain ---------- */
const pmdKey = (mode, host) => 'stripe:pmdomain:' + mode + ':' + host;

/** Apple Pay, Google Pay and Link show in the embedded form only on a domain
 *  registered with Stripe (Settings, Payment method domains). This registers
 *  the site's own, once per mode and host (kept in Blobs), the way the
 *  webhook registers itself, and turns a disabled registration back on.
 *  Same rule as the webhook: never a draft deploy's address. */
export async function ensurePaymentDomain(env, store, origin) {
  const mode = stripeMode(env);
  const site = String(env.SITE_URL || env.URL || origin || '').replace(/\/$/, '');
  let host = '';
  try { host = new URL(site).hostname; } catch (e) { /* no address */ }
  if (!/^https:\/\//.test(site) || !host || host.includes('--') || /^(localhost|127\.)/.test(host)) {
    return { ok: false, reason: 'no production https address to register (set SITE_URL)' };
  }
  const have = await store.get(pmdKey(mode, host));
  if (have) { try { return Object.assign({ ok: true, source: 'stored' }, JSON.parse(have)); } catch (e) { /* remake it */ } }
  const list = await stripe(env, 'GET', '/payment_method_domains', { domain_name: host, limit: 10 });
  let d = (list.data || []).find((x) => x.domain_name === host);
  const source = d ? 'found' : 'created';
  if (d && !d.enabled) d = await stripe(env, 'POST', '/payment_method_domains/' + d.id, { enabled: 'true' });
  if (!d) d = await stripe(env, 'POST', '/payment_method_domains', { domain_name: host, enabled: 'true' });
  const rec = { id: d.id, host, applePay: (d.apple_pay && d.apple_pay.status) || null, googlePay: (d.google_pay && d.google_pay.status) || null, ts: Date.now() };
  await store.set(pmdKey(mode, host), JSON.stringify(rec));
  return Object.assign({ ok: true, source }, rec);
}
export const paymentDomainKey = pmdKey;

const enc = new TextEncoder();
async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(msg)))].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

/** The event, if the Stripe-Signature header is good for any secret we hold
 *  and under five minutes old; otherwise null. */
export async function verifyEvent(env, store, payload, header) {
  const secrets = [env.STRIPE_WEBHOOK_SECRET];
  for (const mode of ['live', 'test']) {
    try { const raw = await store.get(whKey(mode)); if (raw) { const h = JSON.parse(raw); secrets.push(h.secret, h.prev); } } catch (e) { /* none */ }
  }
  const t = (String(header || '').match(/(?:^|,)t=(\d+)/) || [])[1];
  const sigs = [...String(header || '').matchAll(/(?:^|,)v1=([0-9a-f]+)/g)].map((m) => m[1]);
  if (!t || !sigs.length) return null;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return null;
  for (const s of secrets.filter(Boolean)) {
    const want = await hmacHex(s, t + '.' + payload);
    if (sigs.some((v) => same(v, want))) { try { return JSON.parse(payload); } catch (e) { return null; } }
  }
  return null;
}
export const webhookSecretKey = whKey;

/* ---------- the billing portal ---------- */
const portalKey = (mode) => 'stripe:portal:' + mode;
/** Stripe refuses a portal session until a portal configuration exists, and
 *  a new Stripe account has none until someone saves the portal settings in
 *  the dashboard. This makes one (once per mode, its id kept in Blobs):
 *  cancel at the period's end with a reason, the card, the invoices, and the
 *  billing details (name, email, address, tax ID) a business needs on an
 *  invoice. Plan changes stay in the studio (/billing/change). */
export async function ensurePortalConfig(env, store, site) {
  const mode = stripeMode(env);
  const have = await store.get(portalKey(mode));
  if (have) { try { return JSON.parse(have).id; } catch (e) { /* remake it */ } }
  const c = await stripe(env, 'POST', '/billing_portal/configurations', {
    business_profile: {
      headline: 'WeBuy.AD: your plan, card and invoices',
      privacy_policy_url: site + '/privacy.html',
      terms_of_service_url: site + '/terms.html',
    },
    default_return_url: site + '/?billing=back',
    features: {
      customer_update: { enabled: 'true', allowed_updates: ['name', 'email', 'address', 'tax_id'] },
      invoice_history: { enabled: 'true' },
      payment_method_update: { enabled: 'true' },
      subscription_cancel: {
        enabled: 'true', mode: 'at_period_end',
        cancellation_reason: { enabled: 'true', options: ['too_expensive', 'missing_features', 'switched_service', 'unused', 'other'] },
      },
    },
  });
  await store.set(portalKey(mode), JSON.stringify({ id: c.id, ts: Date.now() }));
  return c.id;
}
export const portalConfigKey = portalKey;

