#!/usr/bin/env node
/* CHANGE PASSWORD WHILE SIGNED IN, CHECKED (OPEN-ITEMS §CJ 3; netlify/functions/api.mjs /auth/password;
   app.js openPasswordChange; index.html #pw-overlay and the two account menus).

   1. The real function, on a stand-in @netlify/blobs (as mail_check runs it):
      - signed out is 401; a wrong current password is 401 and changes nothing; a new password under 8
        characters, or the same as the current one, is 400;
      - a good change answers a new token that works; the old password stops signing in and the new one
        signs in; the token from before the change no longer works (every other device signed out);
      - an account with no password (Google or Apple) is told to use the reset link (400, needs: reset);
      - the account says whether it has a password (user.password), so the dialog knows which to show;
      - ten tries an hour for an account (429 on the eleventh), the window over after an hour.
   2. In Chromium, demo mode (skip with --no-browser; GFX_BASE, default http://127.0.0.1:8899/): both menus
      have Change password; the dialog checks the current password, changes it, and the new one signs in;
      Escape closes it; no page errors.

   Run: [GFX_BASE=http://127.0.0.1:8899/] node scripts/password_change_check.mjs [--no-browser]
*/
import { mkdirSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8899/').replace(/\/?$/, '/');
let passes = 0, fails = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log('  FAIL ' + m); } return !!c; };

/* ---------- 1. the function, on a stand-in blob store ---------- */
const T = join(tmpdir(), 'pw-check-' + process.pid);
rmSync(T, { recursive: true, force: true });
mkdirSync(join(T, 'netlify'), { recursive: true });
cpSync(join(ROOT, 'netlify'), join(T, 'netlify'), { recursive: true });
cpSync(join(ROOT, 'motion/shop-offer.js'), join(T, 'motion/shop-offer.js'));
mkdirSync(join(T, 'node_modules/@netlify/blobs'), { recursive: true });
writeFileSync(join(T, 'node_modules/@netlify/blobs/package.json'), JSON.stringify({ name: '@netlify/blobs', type: 'module', main: 'index.js' }));
writeFileSync(join(T, 'node_modules/@netlify/blobs/index.js'), [
  'export const all = new Map();',
  'export const getStore = (o) => { const n = typeof o === "string" ? o : o.name; if (!all.has(n)) all.set(n, new Map()); const m = all.get(n);',
  '  return { get: async (k, o2) => { if (!m.has(k)) return null; const v = m.get(k); return o2 && o2.type === "json" ? JSON.parse(v) : v; }, set: async (k, v) => { m.set(k, v); }, setJSON: async (k, v) => { m.set(k, JSON.stringify(v)); }, delete: async (k) => { m.delete(k); }, list: async (o) => ({ blobs: [...m.keys()].filter((k) => !(o && o.prefix) || k.startsWith(o.prefix)).map((key) => ({ key })) }) }; };',
].join('\n'));
const env = process.env;
for (const k of ['POSTMARK_TOKEN', 'SITE_URL', 'URL', 'STRIPE_SECRET', 'GOOGLE_CLIENT_ID', 'APPLE_CLIENT_ID', 'APPLE_BUNDLE_ID', 'FAL_KEY', 'GEMINI_KEY', 'ADMIN_EMAILS']) delete env[k];
env.JWT_SECRET = 'pw-check-' + 'x'.repeat(32);
const realNow = Date.now;
let clock = 0;
Date.now = () => realNow() + clock;

const api = (await import(pathToFileURL(join(T, 'netlify/functions/api.mjs')).href)).default;
const blobs = await import(pathToFileURL(join(T, 'node_modules/@netlify/blobs/index.js')).href);
const usersStore = () => blobs.all.get('pgfx-users') || new Map();
let ipN = 0;
const hit = async (method, path, body, o = {}) => {
  const ip = o.ip || '10.9.' + ((++ipN >> 8) & 255) + '.' + (ipN & 255);
  const res = await api(new Request('https://studio.example/api' + path, {
    method, headers: Object.assign({ 'Content-Type': 'application/json', 'x-nf-client-connection-ip': ip }, o.token ? { Authorization: 'Bearer ' + o.token } : {}),
    body: body === undefined ? undefined : JSON.stringify(body),
  }));
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch { /* text */ }
  return { status: res.status, json };
};
const tick = () => { clock += 5; };   // tokens are told apart by the millisecond they were made

{
  const em = 'pw@example.com';
  const up = await hit('POST', '/auth/signup', { email: em, password: 'first-pass-1' });
  ok(up.status === 200 && up.json.token && up.json.user.password === true, 'sign-up: the account says it has a password (' + up.status + ')');
  const t0 = up.json.token;
  tick();
  ok((await hit('POST', '/auth/password', { current: 'first-pass-1', password: 'second-pass-2' })).status === 401, 'signed out: 401');
  const wrong = await hit('POST', '/auth/password', { current: 'not-it', password: 'second-pass-2' }, { token: t0 });
  ok(wrong.status === 401 && /current password/i.test(wrong.json.error), 'a wrong current password: 401 (' + JSON.stringify(wrong.json) + ')');
  ok((await hit('POST', '/auth/login', { email: em, password: 'first-pass-1' })).status === 200, 'after a wrong try the password is unchanged');
  ok((await hit('POST', '/auth/password', { current: 'first-pass-1', password: 'short' }, { token: t0 })).status === 400, 'a new password under 8 characters: 400');
  ok((await hit('POST', '/auth/password', { current: 'first-pass-1', password: 'first-pass-1' }, { token: t0 })).status === 400, 'the same password again: 400');
  tick();
  const good = await hit('POST', '/auth/password', { current: 'first-pass-1', password: 'second-pass-2' }, { token: t0 });
  ok(good.status === 200 && good.json.ok && good.json.token && good.json.user.email === em, 'a good change: 200 with a new token (' + good.status + ')');
  tick();
  ok((await hit('GET', '/me', undefined, { token: good.json.token })).status === 200, 'the new token works');
  ok((await hit('GET', '/me', undefined, { token: t0 })).status === 401, 'the token from before the change is signed out');
  ok((await hit('POST', '/auth/login', { email: em, password: 'first-pass-1' })).status === 401, 'the old password stops signing in');
  ok((await hit('POST', '/auth/login', { email: em, password: 'second-pass-2' })).status === 200, 'the new password signs in');
}
{
  const em = 'gonly@example.com';
  usersStore().set('u:' + em, JSON.stringify({ email: em, provider: 'google', plan: 'free', exports: { period: '', count: 0 }, created: Date.now() }));
  const login = await hit('POST', '/auth/login', { email: em, password: 'x' });
  ok(login.status === 401, 'a Google-only account cannot sign in with a password');
  // a token as Google sign-in would make it
  const sign = (await import('node:crypto')).createHmac;
  const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const body = b64u(JSON.stringify({ email: em, exp: Date.now() + 86400e3, iat: Date.now() }));
  const tok = body + '.' + b64u(sign('sha256', env.JWT_SECRET).update(body).digest());
  const me = await hit('GET', '/me', undefined, { token: tok });
  ok(me.status === 200 && (me.json.user || me.json).password === false, 'a Google-only account says it has no password (' + JSON.stringify(me.json && (me.json.user || me.json).password) + ')');
  const r = await hit('POST', '/auth/password', { current: '', password: 'brand-new-pass' }, { token: tok });
  ok(r.status === 400 && r.json.needs === 'reset' && /Google/.test(r.json.error), 'a Google-only account is sent to the reset link (' + JSON.stringify(r.json) + ')');
}
{
  const em = 'limit@example.com';
  const t = (await hit('POST', '/auth/signup', { email: em, password: 'limit-pass-1' })).json.token;
  const codes = [];
  for (let i = 0; i < 11; i++) codes.push((await hit('POST', '/auth/password', { current: 'nope-' + i, password: 'whatever-new' }, { token: t })).status);
  ok(codes.slice(0, 10).every((c) => c === 401) && codes[10] === 429, 'ten tries an hour for an account, the eleventh 429 (' + codes.join(',') + ')');
  clock += 3601e3;
  ok((await hit('POST', '/auth/password', { current: 'nope', password: 'whatever-new' }, { token: t })).status === 401, 'an hour later the account may try again');
}
rmSync(T, { recursive: true, force: true });

/* ---------- 2. the dialog, in Chromium, demo mode ---------- */
if (!process.argv.includes('--no-browser')) {
  const require = createRequire(import.meta.url);
  let chromium = null;
  try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')); } catch { console.log('  (no playwright: the browser part is skipped)'); }
  if (chromium) {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { localStorage.setItem('pgfx_local_demo', '1'); });
    await page.goto(BASE + '?demo=1', { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => typeof demoSignup === 'function', null, { timeout: 30000 });
    await page.evaluate(async () => { localStorage.removeItem('pgfx_demo_users'); await demoSignup('dlg@example.com', 'demo-pass-1'); account = await loadAccount() || account; syncAcctUI(); });
    ok(await page.evaluate(() => !!document.getElementById('am-password') && !!document.getElementById('lpam-password')), 'both account menus have Change password');
    await page.evaluate(() => document.getElementById('lpam-password').click());
    ok(await page.isVisible('#pw-overlay.show #pw-current'), 'Change password opens the dialog on the current password');
    await page.fill('#pw-current', 'wrong-one');
    await page.fill('#pw-new', 'demo-pass-2');
    await page.click('#pw-go');
    await page.waitForFunction(() => document.getElementById('pw-err').textContent.length > 0, null, { timeout: 5000 }).catch(() => {});
    ok(/current password/i.test(await page.textContent('#pw-err')), 'a wrong current password is said in the dialog (' + await page.textContent('#pw-err') + ')');
    await page.fill('#pw-current', 'demo-pass-1');
    await page.fill('#pw-new', 'short');
    await page.click('#pw-go');
    ok(/8 characters/.test(await page.textContent('#pw-err')), 'a short new password is said before anything is sent');
    await page.fill('#pw-new', 'demo-pass-2');
    await page.click('#pw-go');
    await page.waitForFunction(() => !document.getElementById('pw-overlay').classList.contains('show'), null, { timeout: 5000 }).catch(() => {});
    ok(!(await page.isVisible('#pw-overlay.show')), 'a good change closes the dialog');
    ok(/Password changed/.test(await page.textContent('#notif')), 'and says so (' + await page.textContent('#notif') + ')');
    const signs = await page.evaluate(async () => { const r = []; for (const p of ['demo-pass-1', 'demo-pass-2']) { try { await demoLogin('dlg@example.com', p); r.push(true); } catch { r.push(false); } } return r; });
    ok(!signs[0] && signs[1], 'the new password signs in and the old one does not (' + signs + ')');
    await page.evaluate(() => document.getElementById('am-password').click());
    await page.keyboard.press('Escape');
    ok(!(await page.isVisible('#pw-overlay.show')), 'Escape closes it');
    ok(!errors.length, 'no page errors (' + errors.join(' | ') + ')');
    await browser.close();
  }
}

console.log('password_change_check: ' + passes + ' passed' + (fails ? ', ' + fails + ' failed' : ''));
process.exit(fails ? 1 : 0);
