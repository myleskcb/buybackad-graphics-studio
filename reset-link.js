'use strict';
/* reset-link.html, the owner's page for letting a customer back in (DESIGN-LAW 182). Forgot
   password? sends people to support@webuy.ad while the site cannot mail; here the owner types the
   account's email, POST /api/admin/reset-link makes the one-time link, and the owner sends it from
   their own mailbox: a new Gmail message already addressed to that account, or the words to copy
   into a reply. The server decides who may (an operator, signed in within the last hour); this page
   only asks. Nothing here is kept: the link is on the page until it is left or another is made. */
(() => {
  const A = window.pgfxAccount;
  const $ = (id) => document.getElementById(id);
  const show = (id, on) => { $(id).hidden = !on; };
  const say = (id, text) => { $(id).textContent = text || ''; };
  const LEAD = 'For somebody who wrote to support@webuy.ad because they forgot their password. You get a link that works once, to send them yourself.';

  function only(id) { for (const x of ['rl-gate', 'rl-form', 'rl-done']) show(x, x === id); }
  function gate(words, button) {
    say('rl-lead', 'This page is for the owner of WeBuy.AD.');
    say('rl-gate-words', words);
    say('rl-signin', button);
    show('rl-signin', !!button);
    only('rl-gate');
  }
  async function start() {
    if (A.demo) return gate('This works on the live site, where the accounts are.', '');
    if (!A.signedIn()) return gate("Sign in with the owner's account to go on.", 'Sign in');
    const me = await A.me();
    if (!me) return gate(A.signedIn() ? 'We could not read your account just now. Sign in again, or try in a minute.' : "Sign in with the owner's account to go on.", 'Sign in');
    if (me.role !== 'admin') return gate('You are signed in as ' + me.email + ", which is not the owner's account.", 'Use another account');
    say('rl-lead', LEAD);
    only('rl-form');
    $('rl-email').focus();
  }
  const signIn = (message, next) => A.openAuth({ mode: 'in', message, next });
  $('rl-signin').addEventListener('click', () => signIn("Sign in with the owner's account.", start));

  /* a new message already addressed to the account: Gmail's own window on a computer, the
     phone's mail app on a phone (Gmail's phone site drops what a link fills in) */
  const onPhone = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  function writeTo(j, from) {
    const q = encodeURIComponent, a = $('rl-write');
    if (onPhone()) { a.href = 'mailto:' + q(j.email).replace(/%40/g, '@') + '?subject=' + q(j.subject) + '&body=' + q(j.text.replace(/\n/g, '\r\n')); a.removeAttribute('target'); say('rl-write', 'Open in Mail'); }
    else { a.href = 'https://mail.google.com/mail/?authuser=' + q(from) + '&view=cm&fs=1&to=' + q(j.email) + '&su=' + q(j.subject) + '&body=' + q(j.text); a.target = '_blank'; say('rl-write', 'Open in Gmail'); }
  }
  /* the box is as tall as the message, so all of it is read before it is sent */
  function fit() { const b = $('rl-text'); b.style.height = 'auto'; b.style.height = b.scrollHeight + b.offsetHeight - b.clientHeight + 'px'; }
  window.addEventListener('resize', () => { if (!$('rl-done').hidden) fit(); });

  async function make() {
    const email = $('rl-email').value.trim().toLowerCase();
    say('rl-msg', '');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { say('rl-msg', 'Enter a valid email address'); $('rl-email').focus(); return; }
    $('rl-make').disabled = true;
    try {
      const j = await A.api('/admin/reset-link', { email });
      j.text = j.text.trim();
      const until = new Date(j.until).toLocaleString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' });
      say('rl-done-words', 'The link for ' + j.email + ' is ready. It works once, until ' + until + '. Any older link for this account has stopped.');
      say('rl-easier', j.easier ? 'Quicker: they can press Continue with ' + j.easier + (j.easier === 'Google' ? ' and pick this address' : '') + '. It opens this same account, with no link and no password.' : '');
      show('rl-easier', !!j.easier);
      $('rl-text').value = j.text;
      say('rl-to', j.email);
      say('rl-copy-msg', '');
      writeTo(j, ((await A.me()) || {}).email || '');
      say('rl-lead', '');
      only('rl-done');
      fit();
      $('rl-done-words').focus({ preventScroll: true });   // the form it was typed in is gone: read on from here
      $('rl-done-words').scrollIntoView({ block: 'center' });
    } catch (e) {
      say('rl-msg', e.message);
      if (e.data && e.data.needs === 'signin') signIn(e.message, make);   // then make it, with what was typed
      else if (e.status === 403) start();
    }
    $('rl-make').disabled = false;
  }
  $('rl-form').addEventListener('submit', (e) => { e.preventDefault(); make(); });
  $('rl-copy').addEventListener('click', async () => {
    const box = $('rl-text');
    let done = false;
    try { await navigator.clipboard.writeText(box.value); done = true; }
    catch (e) { box.focus(); box.select(); try { done = document.execCommand('copy'); } catch (e2) { /* by hand */ } }
    say('rl-copy-msg', done ? 'Copied. Paste it into your reply.' : 'Press Copy on the selected message.');
  });
  function clear() { $('rl-text').value = ''; $('rl-email').value = ''; $('rl-write').removeAttribute('href'); say('rl-to', ''); }
  $('rl-again').addEventListener('click', () => { clear(); start(); });
  /* the back button must not bring somebody's link back onto the screen */
  window.addEventListener('pagehide', clear);
  window.addEventListener('pageshow', (e) => { if (e.persisted) start(); });
  start();
})();
