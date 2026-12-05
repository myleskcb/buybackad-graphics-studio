/**
 * The plans, the AI credits and what every paid model costs us: the one
 * table the function enforces (netlify/functions/api.mjs), the ad library
 * reads (netlify/lib/adlibrary.mjs), billing sells (netlify/lib/billing.mjs)
 * and scripts/plan_economics.mjs checks. The browser's copy is PLANS in
 * app.js (display only, between PLANS:BEGIN and PLANS:END); the check holds
 * the two to the same numbers.
 *
 * Owner, 2026-10-08: "isn't really built around cost effectiveness and
 * profitability" and "Token or credits? That way if we use real paid models,
 * we can make sure the cost of it is still profitable."
 *
 * Two meters, because two kinds of thing cost us differently:
 *  - DOWNLOADS (photos and videos). Both are drawn and encoded in the
 *    customer's browser; a download costs us one function call and a few
 *    bytes of Blobs. They are counted per plan as a value fence, not charged.
 *  - AI CREDITS. Anything that calls a paid model. One credit buys up to
 *    CREDIT_USD of model cost and an action costs
 *    ceil(model cost / CREDIT_USD) credits, so a pricier model is a pricier
 *    action without anyone re-deciding the plans, and a model with no price
 *    here (or in the MODEL_COSTS env) cannot be sold at all.
 *
 * Each plan's credits are sized so that a customer who spends every one
 * still leaves the plan above TARGETS.planMargin after Stripe's cut;
 * scripts/plan_economics.mjs fails if any plan, interval or pack slips.
 */

/** What one credit is allowed to cost us, in dollars of model spend. */
export const CREDIT_USD = 0.04;

/** Per call, in dollars, the higher figure where sources disagree
 *  (docs/SAAS-AUDIT-2026-10-05.md, OPEN-ITEMS §AS). Add a model here, or in
 *  the MODEL_COSTS env as JSON ({"model-id": 0.05}), before selling it. */
export const MODEL_COST_USD = {
  'gemini-3.1-flash-lite-image': 0.034,  // the AI background default, 1K
  'gemini-2.5-flash-image': 0.039,       // 1024x1024, flat
  'gemini-3.1-flash-image': 0.068,       // 1K (Vertex lists $0.0672)
  'gemini-3-pro-image': 0.134,           // 1K to 2K
  'gemini-3-pro-image-preview': 0.134,
  'fal-seedream-v4': 0.03,               // fal Seedream v4 text-to-image, 2048 square
  'fal-seedream-v4-edit': 0.03,          // fal Seedream v4 edit: the generator's products as reference photos (bggen.mjs)
  // AI name ideas (netlify/lib/names.mjs): Claude Opus 5.5 at low effort, capped at 3,000 tokens out. Priced at
  // the dearer of it and its refusal fallback ($5/$25 a million): about 600 in and 3,000 out at worst
  'claude-names': 0.078,
};

/** Prices in cents. `weekly`/`monthly` are PHOTO downloads (null and null on
 *  a paid plan: unlimited); `video` is whether the plan downloads video ads
 *  (studio and video maker; anyone can make and watch one) and `videos` how
 *  many a calendar month (0: none, null: unlimited), counted apart from the
 *  photos; `credits` are AI credits a calendar month; `library` is ads kept.
 *  Owner, 2026-10-09: "3 plans and the 2nd/3rd has the most features $25,
 *  $60, $100/mo", videos from $60, Free kept as a line above them.
 *  Owner, 2026-11-18: "so the highest package gets video credits", "videos are
 *  limited on the 2nd but fully allowed on 3rd". Pro's 30 is a video a day: a
 *  shop that posts one video ad a day across Marketplace, OfferUp and
 *  Instagram never meets it, and one that posts several a day is Business's
 *  customer. A video is made and encoded in the customer's browser, so the
 *  allowance is the line between the two plans, not a cost we carry
 *  (HOSTING_USD already counts the library's larger video files). Until this
 *  date Pro's 500 downloads were "photos or videos" in one count.
 *  `cards` is whether the plan downloads print-ready business cards (cards/:
 *  anyone can design one and see it). Owner, 2026-11-22, of the business card
 *  designer and a logo designer to come: "needs to be super pay walled".
 *  A card download is one of the plan's photo downloads.
 *  `logos` is whether the plan downloads the logo files and the brand kit
 *  (logo/: SVG and PNG, colour, see-through, black and white, the mark, the
 *  profile picture and the cover), drawn by the function (logos.mjs). Anyone
 *  designs and previews a logo. Owner, 2026-11-24: "that's something you would
 *  probably be paying for". One download of the kit is one photo download.
 *  `logoAds` is whether the plan downloads ads and videos that wear the logo
 *  (logo/onad.js, DESIGN-LAW 191: the full ad's badge in Easy Mode and in the
 *  video maker, in the ad's colours, smart colours from the kit or its own).
 *  Anyone puts it on a preview. Owner, 2026-12-05: "logo implementation into
 *  buying ads and videos as a feature for the top plan". */
export const PLANS = {
  free: {
    label: 'Free', price: { month: 0 },
    weekly: 3, monthly: null, maxPx: 1080, watermark: true, video: false, videos: 0,
    credits: 5, library: 12, allDesigns: false, qr: false, cards: false, logos: false, logoAds: false,
  },
  basic: {   // shown as Starter
    label: 'Starter', price: { month: 2500, year: 25000 },
    weekly: null, monthly: 100, maxPx: 2160, watermark: false, video: false, videos: 0,
    credits: 50, library: 300, allDesigns: true, qr: false, cards: false, logos: false, logoAds: false,
  },
  pro: {
    label: 'Pro', price: { month: 6000, year: 60000 },
    weekly: null, monthly: 500, maxPx: 2160, watermark: false, video: true, videos: 30,
    credits: 200, library: 1000, allDesigns: true, qr: true, cards: true, logos: true, logoAds: false,
  },
  business: {
    label: 'Business', price: { month: 10000, year: 100000 },
    weekly: null, monthly: null, maxPx: 2160, watermark: false, video: true, videos: null,
    credits: 500, library: 3000, allDesigns: true, qr: true, cards: true, logos: true, logoAds: true,
  },
};

/* ── THE FEATURE BREAKDOWN, in the words every page prints ──
   Owner, 2026-11-18: "rebuild the checkout, pricing tiers.. and feature
   breakdown". One row a feature, one cell a plan; the landing's #pricing,
   the plans page (app.js, from its generated copy) and the checkout dialog's
   list are written from these, by scripts/build_pricing.mjs, so a number is
   typed once: in PLANS above. */
const num = (v) => Number(v).toLocaleString('en-US');
const usdOf = (c) => '$' + (c % 100 ? (c / 100).toFixed(2) : String(c / 100));
const designs = (p) => (p.allDesigns ? 'Every design in all 13 categories' : 'Every Phones design, plus the top 3 in every other category');
/** what a plan's video allowance is called, everywhere */
export const videosText = (p) => (!p.video ? 'No' : p.videos === null ? 'Unlimited' : num(p.videos) + ' a month');
export function featureRows() {
  const ids = Object.keys(PLANS);
  const row = (key, label, cell, note) => ({ key, label, note: note || '', cells: Object.fromEntries(ids.map((id) => [id, cell(PLANS[id], id)])) });
  return [
    row('photos', 'Photo downloads', (p) => (p.weekly ? num(p.weekly) + ' a week' : p.monthly ? num(p.monthly) + ' a month' : 'Unlimited')),
    row('videos', 'Video ads to download', videosText, 'Anyone can make and watch a video ad. Downloading one, with sound and no watermark, comes with Pro and Business.'),
    row('designs', 'Designs', designs),
    row('size', 'Largest download', (p) => p.maxPx + ' pixels'),
    row('watermark', 'Watermark', (p) => (p.watermark ? 'A light WeBuy.AD mark' : 'None')),
    row('credits', 'AI credits a month', (p) => num(p.credits)),
    row('library', 'Ads kept in your library', (p) => num(p.library)),
    row('qr', 'A QR code on your ad', (p) => (p.qr ? 'Yes' : 'No')),
    row('cards', 'Business cards to print', (p) => (p.cards ? 'Yes' : 'No'), 'Anyone can design a business card. Downloading the print-ready file comes with Pro and Business.'),
    row('logos', 'Brand kit: your logo and its files', (p, id) => (p.logos ? 'Complete, included' : id === 'basic' ? '$5 off a kit' : 'From ' + usdOf(KITS.essentials.price) + ' once'),
      'Anyone can make a logo and see the whole kit. Essentials (' + KITS.essentials.files + ' files) is ' + usdOf(KITS.essentials.price) + ' and Complete (' + KITS.complete.files + ' files) is ' + usdOf(KITS.complete.price) + ', once, and yours to download again any time; ' + usdOf(KIT_ADDON_OFF) + ' less with Starter. Pro and Business include Complete.'),
    row('logoAds', 'Your logo on your ads and videos', (p) => (p.logoAds ? 'Yes' : 'No'),
      "Anyone can try their logo on an ad and its video, in the ad's colours, colours from their kit that match it, or the logo's own. Downloading ads and videos that wear it comes with Business."),
  ];
}
/** the short list on each plan's card (and the checkout dialog), most telling first */
export function planBullets(id) {
  const p = PLANS[id];
  const credits = num(p.credits) + ' AI credits a month', lib = 'Keep ' + num(p.library) + ' ads in your library';
  if (id === 'free') return [num(p.weekly) + ' photo downloads a week', designs(p), 'Standard size (' + p.maxPx + ' pixels) with a light WeBuy.AD watermark', credits];
  if (id === 'basic') return [num(p.monthly) + ' photo downloads a month', designs(p), 'No watermark, up to double size (' + p.maxPx + ' pixels)', credits, lib, usdOf(KIT_ADDON_OFF) + ' off a brand kit'];
  if (id === 'pro') return [num(p.monthly) + ' photo downloads a month', num(p.videos) + ' video ads a month, with sound', 'Everything in Starter', 'Add a QR code people can scan', 'Print-ready business cards', 'The Complete brand kit (' + KITS.complete.files + ' files)', credits, lib];
  return ['Unlimited photo downloads', 'Unlimited video ads, with sound', 'Your logo on every ad and video', 'Everything in Pro', credits, lib];
}
/** who each plan is for, in one line under its name */
export const PLAN_FOR = { free: 'Try every step, no card', basic: 'Photo ads, every design', pro: 'Photos, and a video a day', business: 'Unlimited photos and video' };
/** names an account may still carry from before (the first backend's
 *  "starter" was today's Pro) */
const LEGACY = { starter: 'pro' };
export const planId = (p) => (PLANS[p] ? p : LEGACY[p] || 'free');
export const PAID = Object.keys(PLANS).filter((id) => id !== 'free');
/* A plan that comes with a Reselling.US plan (netlify/lib/rsus.mjs, DESIGN-LAW 187): every paid
   Reselling.US plan includes one of ours, kept on the account as `rsus` with the date it holds until.
   `plan` stays the one the account is BILLED for (Stripe moves it and only it); what the account may
   DO is planOf, the higher of the two while the included one holds. */
export const RANK = ['free', 'basic', 'pro', 'business'];
export const INCLUDED_PLANS = ['basic', 'pro', 'business'];
/** the plan a Reselling.US plan includes on this account now, else 'free' */
export const includedPlan = (u, now) => {
  const g = u && u.rsus;
  return g && INCLUDED_PLANS.includes(g.plan) && g.until > (now === undefined ? Date.now() : now) ? g.plan : 'free';
};
/** what the account may do: its billed plan or the included one, whichever is higher */
export const planOf = (u, now) => {
  const own = planId(u && u.plan), inc = includedPlan(u, now);
  return RANK.indexOf(inc) > RANK.indexOf(own) ? inc : own;
};
/** can this plan download (or save to the library) a video ad */
export const videoOk = (plan) => !!PLANS[planId(plan)].video;
/** whether a plan downloads print-ready business cards (cards/) */
export const cardsOk = (plan) => !!PLANS[planId(plan)].cards;
/** whether a plan downloads the logo files and the brand kit (logo/) */
export const logosOk = (plan) => !!PLANS[planId(plan)].logos;
/** whether a plan downloads ads and videos that wear the customer's logo (logo/onad.js) */
export const logoAdsOk = (plan) => !!PLANS[planId(plan)].logoAds;

/** One-off AI credit packs, any signed-in account. Never expire; spent after
 *  the month's plan credits. */
export const PACKS = {
  credits100: { label: '100 AI credits', credits: 100, price: 900 },
  credits300: { label: '300 AI credits', credits: 300, price: 2500 },
};

/** The brand kits (logo/kit.js, DESIGN-LAW 180): one business's logo and its files, bought once, kept on
 *  the account and downloaded again any time. The owner, 2026-11-24: "a logo brand kit fee ... one time you
 *  can save these and re-download them at any time", a bigger pack that "gives you 50 images and covers
 *  more platforms", "How about 1499 and 1999", and "five dollars off if you buy a month subscription as
 *  well" (the add-on, at a plan's own checkout). Pro and Business include Complete (`logos`). The files are
 *  drawn by our own engine, no model: a kit costs us a function call, so its margin is Stripe's cut.
 *  `upgrade` takes a saved Essentials kit to Complete for the difference. */
export const KITS = {
  essentials: { label: 'Brand kit: Essentials', price: 1499, files: 20 },
  complete: { label: 'Brand kit: Complete', price: 1999, files: 50 },
};
export const KIT_UPGRADE = { label: 'Brand kit: Essentials to Complete', price: KITS.complete.price - KITS.essentials.price };
/** off a kit bought at a Starter plan's own checkout */
export const KIT_ADDON_OFF = 500;
/** the kit a plan includes (Pro and Business: Complete), or null */
export const kitIncluded = (plan) => (PLANS[planId(plan)].logos ? 'complete' : null);

/** Stripe, US cards: 2.9% + 30c a charge, Billing 0.7% on recurring. */
export const STRIPE_FEES = { pct: 0.029, fixed: 0.30, billingPct: 0.007 };
/** Hosting a month an account, an estimate (Netlify credits for its function
 *  calls, Blobs and the bandwidth of its library link; SAAS-AUDIT §2). The
 *  video plans keep more and larger ads (a 10-second clip is 4 to 8 MB). */
export const HOSTING_USD = { free: 0.02, basic: 0.25, pro: 0.75, business: 2.0 };
/** The bars scripts/plan_economics.mjs holds every plan and pack to. */
export const TARGETS = { planMargin: 0.70, packMargin: 0.45, freeCostMax: 0.25 };

/** What we keep of a charge, in dollars. */
export function netUsd(cents, recurring) {
  const usd = cents / 100;
  if (!usd) return 0;
  return usd - (usd * STRIPE_FEES.pct + STRIPE_FEES.fixed) - (recurring ? usd * STRIPE_FEES.billingPct : 0);
}

/** The price table with the MODEL_COSTS env merged over it. */
export function modelCosts(env) {
  let extra = {};
  try { if (env && env.MODEL_COSTS) extra = JSON.parse(env.MODEL_COSTS); } catch (e) { /* malformed: the table alone */ }
  return { ...MODEL_COST_USD, ...extra };
}
/** Credits one call to `model` costs, or null when the model has no price. */
export function creditsFor(model, env) {
  const usd = Number(modelCosts(env)[model]);
  if (!(usd > 0)) return null;
  return Math.max(1, Math.ceil(usd / CREDIT_USD - 1e-9));
}

/** The models an AI background may run on, first choice first, from the
 *  same env the function reads; the charge is the dearest of them, so a
 *  fallback can never cost more than was taken. */
export function backgroundModels(env) {
  const out = [];
  if (env.GEMINI_KEY) out.push(env.PGFX_BG_MODEL || 'gemini-3.1-flash-lite-image');
  if (env.FAL_KEY) out.push('fal-seedream-v4');
  return out;
}
export function backgroundCredits(env) {
  const models = backgroundModels(env);
  if (!models.length) return null;
  let most = 0;
  for (const m of models) {
    const c = creditsFor(m, env);
    if (c === null) return null;   // one unpriced model in the chain stops the sale
    most = Math.max(most, c);
  }
  return most;
}

const thisMonth = () => { const d = new Date(); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); };

/** The account's credits now: the plan's for this month, and bought. */
export function creditState(user, month) {
  const plan = PLANS[planOf(user)];
  const m = month || thisMonth();
  const c = (user && user.credits) || {};
  const used = c.period === m ? c.used || 0 : 0;
  const bought = Math.max(0, (user && user.creditsBought) || 0);
  const left = Math.max(0, plan.credits - used);
  return { allowance: plan.credits, used, left, bought, total: left + bought, period: m };
}
/** Takes n credits, the month's first; returns what came from where, or null
 *  (nothing taken) when there are not enough. */
export function spendCredits(user, n, month) {
  const s = creditState(user, month);
  if (s.total < n) return null;
  const fromPlan = Math.min(s.left, n), fromBought = n - fromPlan;
  user.credits = { period: s.period, used: s.used + fromPlan };
  user.creditsBought = s.bought - fromBought;
  return { fromPlan, fromBought, period: s.period };
}
/** Gives back what spendCredits took (the model failed). */
export function refundCredits(user, spent) {
  if (!spent) return;
  const c = user.credits || {};
  if (spent.fromPlan && c.period === spent.period) user.credits = { period: c.period, used: Math.max(0, (c.used || 0) - spent.fromPlan) };
  if (spent.fromBought) user.creditsBought = Math.max(0, user.creditsBought || 0) + spent.fromBought;
}

/** Every plan, interval and pack: what it nets, what it can cost us at
 *  worst (every credit spent on the dearest model the credit allows), and
 *  the margin left. Months are the unit; a year is divided by twelve. */
export function economics() {
  const rows = [];
  for (const [id, p] of Object.entries(PLANS)) {
    for (const [interval, cents] of Object.entries(p.price)) {
      const net = netUsd(cents, true) / (interval === 'year' ? 12 : 1);
      const cost = p.credits * CREDIT_USD + HOSTING_USD[id];
      rows.push({ kind: 'plan', id, interval, priceUsd: cents / 100, netUsd: net, worstCostUsd: cost, margin: net ? (net - cost) / net : null });
    }
  }
  for (const [id, k] of Object.entries(PACKS)) {
    const net = netUsd(k.price, false), cost = k.credits * CREDIT_USD;
    rows.push({ kind: 'pack', id, interval: 'once', priceUsd: k.price / 100, netUsd: net, worstCostUsd: cost, margin: (net - cost) / net });
  }
  /* a kit: drawn by the engine (no model), kept in Blobs; what it costs us is the hosting of a year of
     downloads, generously a few cents. The add-on is the kit less KIT_ADDON_OFF, charged with a plan's
     first invoice (one Stripe fee for both, so the fixed 30c is not charged twice; counted here as if it were). */
  const KIT_HOSTING_USD = 0.05;
  for (const [id, k] of [...Object.entries(KITS), ['upgrade', KIT_UPGRADE], ...Object.entries(KITS).map(([i, k]) => [i + '_addon', { price: k.price - KIT_ADDON_OFF }])]) {
    const net = netUsd(k.price, false);
    rows.push({ kind: 'kit', id, interval: 'once', priceUsd: k.price / 100, netUsd: net, worstCostUsd: KIT_HOSTING_USD, margin: (net - KIT_HOSTING_USD) / net });
  }
  return rows;
}
