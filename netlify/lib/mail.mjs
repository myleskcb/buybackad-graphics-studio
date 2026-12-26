/**
 * Mail out (DESIGN-LAW 182, OPEN-ITEMS §CJ): the password reset link and the
 * email address check, sent through Resend's email API with one key
 * (RESEND_API_KEY), from support@webuy.ad and signed WeBuy.AD.
 *
 * Why Resend (the owner, 2026-12-23; Postmark until then, never switched on):
 * its free plan is 3,000 emails a month, at most 100 a day, where Postmark's is
 * 100 a month, and there is no approval to wait for once the domain is verified.
 * webuy.ad's mail comes in through Namecheap's free Email Forwarding, which owns
 * the domain's MX records: Namecheap keeps no other MX while it is on. So
 * Resend's records must be TXT and CNAME, never an MX (docs/MAIL-SETUP.md).
 *
 * No tracking: open and click tracking are settings of the domain at Resend,
 * off by default and left off, so a reset link is the site's own address and
 * nothing is counted.
 *
 * The tokens: 32 random bytes, sent in the link after a # (never to a server,
 * never in a Referer), kept only as their SHA-256 under `mt:<hash>` in the
 * users store, with the kind, the account and the time they stop working. The
 * account keeps the hash of its newest link of each kind, so asking again
 * retires the older link, and using one deletes it.
 */

export const FROM = 'WeBuy.AD <support@webuy.ad>';
export const REPLY_TO = 'support@webuy.ad';
export const RESEND_URL = 'https://api.resend.com/emails';
export const RESET_MINUTES = 60;
/* a reset link the owner makes and sends from their own mailbox (/api/admin/reset-link) waits for
   a person to read it, so it has a day */
export const HAND_HOURS = 24;
export const CONFIRM_DAYS = 7;

export const mailOn = (env) => !!String(env.RESEND_API_KEY || '').trim();

const enc = new TextEncoder();
const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(String(s))));
export const newToken = () => b64u(crypto.getRandomValues(new Uint8Array(32)));
export const tokenShape = (t) => typeof t === 'string' && /^[A-Za-z0-9_-]{43}$/.test(t);

/* the site's own address for a link: the configured one first, never a Host
   header alone (a reset link must not point anywhere a request says) */
export const siteOf = (env, origin) => String(env.SITE_URL || env.URL || origin || 'https://webuy.ad').replace(/\/$/, '');

/** one mail through Resend; resolves to its id, throws with Resend's words.
    Resend refuses a call with no User-Agent (403, error 1010), so it is named here
    rather than left to the runtime's fetch. */
export async function sendMail(env, { to, subject, text, html, tag }) {
  const r = await fetch(RESEND_URL, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'webuy.ad/1.0',
      Authorization: 'Bearer ' + String(env.RESEND_API_KEY || '').trim() },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: REPLY_TO, subject, text, html, tags: [{ name: 'kind', value: tag }] }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error('Resend: ' + (j.message || 'HTTP ' + r.status) + (j.name ? ' (' + j.name + ')' : ''));
    e.status = r.status;
    throw e;
  }
  return j.id || '';
}

/* ---------- the words ----------
   Plain and friendly, the way the shop owner would say it to a customer: what
   happened, the one thing to do, how long it works, what to do if it was not
   them. Signed WeBuy.AD. The HTML is the same words with the link as a button. */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function html(paras, link, button) {
  const p = (t) => '<p style="margin:0 0 16px;font:16px/1.55 -apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Arial,sans-serif;color:#1d2433">' + t + '</p>';
  const [before, after] = paras;
  return '<!doctype html><html><body style="margin:0;padding:24px;background:#f2f4f8">'
    + '<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:14px;padding:28px 26px">'
    + before.map((t) => p(esc(t))).join('')
    + '<p style="margin:22px 0"><a href="' + esc(link) + '" style="display:inline-block;background:#0a5fe0;color:#ffffff;text-decoration:none;font:600 16px/1 -apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Arial,sans-serif;padding:14px 22px;border-radius:999px">' + esc(button) + '</a></p>'
    + p('Or copy this address into your browser:<br><span style="word-break:break-all;color:#4e5970">' + esc(link) + '</span>')
    + after.map((t) => p(esc(t))).join('')
    + p('WeBuy.AD<br><a href="https://webuy.ad" style="color:#0a5fe0">webuy.ad</a>')
    + '</div></body></html>';
}
const text = (paras, link) => [...paras[0], link, ...paras[1], 'WeBuy.AD\nhttps://webuy.ad'].join('\n\n') + '\n';

/** the password reset mail; `social` names Google or Apple when the account also signs in with one;
    `byHand` is the same mail for a link the owner sends to somebody who wrote in */
export function resetMail({ link, social, byHand }) {
  const paras = [
    ['Hi,', (byHand ? 'You asked for help getting back into your WeBuy.AD account, the one for this email address.'
      : 'Someone asked to reset the password for your WeBuy.AD account, the one for this email address.') + ' To choose a new password, open this link:'],
    ['The link works once, for the next ' + (byHand ? HAND_HOURS + ' hours' : RESET_MINUTES + ' minutes') + '. A new password signs you out on every other phone or computer.'
      + (social ? ' Your account also signs in with ' + social + ', and that keeps working either way.' : ''),
    "If you didn't ask for this, you can ignore this email. Your password stays as it is.",
    'Questions? Just reply to this email.'],
  ];
  return { subject: 'Reset your WeBuy.AD password', text: text(paras, link), html: html(paras, link, 'Choose a new password'), tag: 'password-reset' };
}

/** the address check, sent when an account is made with an email and a password */
export function confirmMail({ link }) {
  const paras = [
    ['Hi,', 'Thanks for making a WeBuy.AD account. Please confirm this is your email address, so we can always help you get back in if you forget your password:'],
    ['The link works for ' + CONFIRM_DAYS + ' days. Your account already works, whether you confirm or not.',
      "If you didn't make this account, you can ignore this email.",
      'Questions? Just reply to this email.'],
  ];
  return { subject: 'Confirm your email for WeBuy.AD', text: text(paras, link), html: html(paras, link, 'Confirm my email'), tag: 'email-confirm' };
}

/* ---------- rate limits ----------
   A window per key, one record each (not one per hour), so the store does not
   grow with time: `{ t, n }`, started again once the window has passed. Keys
   carry a hash of the address or the IP, never the value itself. */
export async function windowLimit(store, key, max, ms) {
  const now = Date.now();
  let w = null;
  try { w = JSON.parse((await store.get(key)) || 'null'); } catch (e) { w = null; }
  if (!w || typeof w.t !== 'number' || now - w.t >= ms) w = { t: now, n: 0 };
  if (w.n >= max) return { ok: false, retry: Math.max(1, Math.ceil((w.t + ms - now) / 60000)) };
  w.n++;
  await store.set(key, JSON.stringify(w));
  return { ok: true };
}

/* the limits (DESIGN-LAW 182): reset links 3 an hour for an address, 10 an
   hour from an IP; confirmation links 3 an hour for an account and 10 an hour
   from an IP (sign-ups included); tries at a link 30 an hour from an IP; a password
   changed while signed in, 10 tries an hour for an account (OPEN-ITEMS §CJ 3); reset
   links made by hand, 20 an hour for an operator */
export const LIMITS = {
  forgotAddress: [3, 3600e3],
  forgotIp: [10, 3600e3],
  confirmAccount: [3, 3600e3],
  confirmIp: [10, 3600e3],
  linkIp: [30, 3600e3],
  passwordAccount: [10, 3600e3],
  handOperator: [20, 3600e3],
};
