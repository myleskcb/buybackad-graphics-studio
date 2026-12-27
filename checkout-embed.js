'use strict';
/* ═══════════════ CHECKOUT, ON THE SITE (Stripe Embedded Checkout) ═══════════════
   One additive file, loaded after app.js. app.js's startCheckout() asks the
   function for an embedded session (/api/checkout with embedded: true) and,
   when it answers a client secret, hands it here.

   Owner, 2026-10-11: "We need to have a functional checkout that is also
   wrapped so we don't show the main generic Stripe checkout. It's built into
   our site and looks clean." The customer never leaves the page: Stripe's
   payment form (card, Apple Pay, Google Pay, Link and whatever else the
   Stripe dashboard switches on) is mounted inside this dialog, under the
   plan's name and price, and takes its colours and font from the Stripe
   dashboard's Branding settings. Card details go to Stripe inside its own
   frame; they never touch this page or the function.

   Two steps (the audit, 2026-10-11). First the agreement: what is being
   bought, the renewal terms in plain words, and a box the customer ticks for
   the Terms of Service (and a plan's automatic renewal) before any Checkout
   session exists; the function refuses a checkout without it and records the
   terms version and the time on the session, the subscription or payment,
   and the account. Then the payment: a card pays without a redirect, and
   onComplete closes the dialog while app.js's finishCheckout() switches the
   plan (or the credits) on from Stripe's own record of the session, the same
   path the hosted page's return takes. A method that must redirect comes back
   to /?checkout=success&session_id=…, which handleCheckoutReturn() reads.
   Stripe.js loads only at checkout (a script from js.stripe.com, never
   bundled, as Stripe requires), the dahlia release, the one that matches the
   API's embedded_page sessions (2026-10-13); if it cannot load, or the function has no
   publishable key, the customer goes to Stripe's hosted page instead, so a
   blocker never leaves anyone unable to pay. */
(function () {
  const $ = (id) => document.getElementById(id);
  let stripeLoad = null;
  let current = null;

  function loadStripe() {
    if (window.Stripe) return Promise.resolve(window.Stripe);
    if (stripeLoad) return stripeLoad;
    stripeLoad = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://js.stripe.com/dahlia/stripe.js';
      s.async = true;
      const fail = () => { clearTimeout(timer); stripeLoad = null; s.remove(); reject(new Error('Stripe did not load')); };
      const timer = setTimeout(fail, 15000);
      s.onload = () => { clearTimeout(timer); if (window.Stripe) resolve(window.Stripe); else fail(); };
      s.onerror = fail;
      document.head.appendChild(s);
    });
    return stripeLoad;
  }

  function teardown() {
    const c = current;
    current = null;
    if (c) { try { c.destroy(); } catch (e) { /* already gone */ } }
    const m = $('co-mount');
    if (m) m.innerHTML = '';
  }
  function close() {
    opts = null;
    teardown();
    const ov = $('co-overlay');
    if (ov) ov.classList.remove('show');
  }

  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let opts = null;

  /* Step 1, the agreement (2026-10-11, the audit): what is being bought, the
     renewal terms in plain words, and a box the customer ticks for the Terms
     of Service (and, on a plan, the automatic renewal) before any Checkout
     session exists. The function refuses a checkout without it and records
     the version and the time on the session and the account. */
  function showConsent(o) {
    const features = $('co-features');
    const details = $('co-details');
    if (details) details.replaceWith(features);
    features.innerHTML = (o.features || []).map((f) => '<li>' + esc(f) + '</li>').join('');
    // Landing buttons start monthly. Let a buyer compare annual billing here
    // without losing a chosen kit or stepping back through sign-in.
    $('co-period')?.remove();
    const periods = document.createElement('div');
    periods.id = 'co-period';
    periods.className = 'plans-toggle';
    periods.setAttribute('role', 'group');
    periods.setAttribute('aria-label', 'Billing period');
    let period = o.interval, kit = '';
    for (const [key, label] of Object.entries(o.periods || {})) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.value = key;
      b.onclick = () => { if (key !== period) { period = key; review(); } };
      periods.append(b);
    }
    if (o.periods) features.before(periods);
    // On a phone the optional kit, renewal terms and agreement need room.
    // Keep the plan benefits one tap away without hiding any costs.
    if (o.addons?.length && window.matchMedia('(max-width: 640px)').matches) {
      const list = document.createElement('details');
      list.id = 'co-details';
      const summary = document.createElement('summary');
      summary.textContent = 'What’s included in ' + o.title;
      summary.style.cssText = 'font:600 14px/1.4 var(--ui);cursor:pointer;margin-bottom:12px';
      features.replaceWith(list);
      list.append(summary, features);
    }
    $('co-price').parentElement.setAttribute('aria-live', 'polite');
    $('co-overlay').querySelector('.co-foot').textContent = 'Pay by card through Stripe. Apple Pay, Google Pay and Link appear when available.';
    $('co-agree-text').innerHTML = o.plan
      ? 'I agree to the <a href="terms.html" target="_blank" rel="noopener">Terms of Service</a>, including the automatic renewal above, and I have read the <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.'
      : 'I agree to the <a href="terms.html" target="_blank" rel="noopener">Terms of Service</a> and I have read the <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.';
    /* a plan's add-on (Starter's brand kit, $5 less): none by default, picked here before the session exists */
    let add = $('co-addons');
    if (!add) { add = document.createElement('fieldset'); add.id = 'co-addons'; add.className = 'co-addons'; const ag = $('co-agree'); ag.closest('label').before(add); }
    add.hidden = !(o.addons && o.addons.length);
    add.innerHTML = o.addons && o.addons.length ? '<legend>Add your brand kit, $5 off with your plan</legend>'
      + [{ key: '', label: 'No thanks', price: '' }].concat(o.addons).map((a) => '<label class="co-addon co-agree"><input type="radio" name="co-addon" value="' + esc(a.key) + '"' + (a.key ? '' : ' checked') + '> <span>' + esc(a.label) + '</span>'
      + (a.price ? ' <b>' + esc(a.price) + '</b>' + (a.was ? ' <s>' + esc(a.was) + '</s>' : '') : '') + '</label>').join('')
      + '<small>Pay once with your first bill. Download your kit any time at webuy.ad/logo.</small>' : '';
    add.onchange = (e) => { if (e.target.name === 'co-addon') { kit = e.target.value; review(); } };
    function review() {
      for (const b of periods.children) b.setAttribute('aria-pressed', String(b.value === period));
      const summary = o.review(period, kit);
      $('co-price').textContent = summary.price;
      $('co-note').textContent = summary.note;
      $('co-terms').textContent = summary.terms;
      $('co-agree').checked = false;
      $('co-go').disabled = true;
    }
    review();
    $('co-agree').disabled = false;
    $('co-go').textContent = 'Continue to secure payment';
    $('co-go').onclick = () => proceed();
    $('co-err').textContent = '';
    $('co-consent').hidden = false;
    $('co-loading').hidden = true;
    $('co-overlay').querySelector('.co-body').scrollTop = 0;
  }

  /* Step 2: the session (asked for only now, with the agreement), then
     Stripe's form mounted here; the hosted page when the function answers a
     URL (no publishable key) or Stripe.js cannot load. */
  async function proceed(hosted = false) {
    const o = opts;
    if (!o || !$('co-agree').checked || $('co-go').disabled) return;
    const controls = $('co-consent').querySelectorAll('input,button');
    for (const el of controls) el.disabled = true;
    $('co-go').textContent = 'Preparing secure payment…';
    $('co-err').textContent = '';
    function retry(message, onStripe) {
      if (opts !== o) return;
      teardown();
      $('co-loading').hidden = true;
      $('co-consent').hidden = false;
      $('co-err').textContent = message;
      for (const el of controls) el.disabled = false;
      $('co-go').textContent = onStripe ? 'Pay on Stripe’s page' : 'Try again';
      $('co-go').onclick = () => proceed(onStripe);
      $('co-go').focus();
    }
    let j;
    try { j = hosted ? { url: await o.hosted() } : await o.start(); }
    catch (e) {
      if (opts !== o) return;
      if (o.onError && o.onError(e)) { close(); return; }
      retry(e.message || 'Checkout could not start. Nothing was charged.', hosted);
      return;
    }
    if (opts !== o) return;
    if (!j.clientSecret) {
      if (j.url) location.href = j.url;
      else retry('The payment link is unavailable. Nothing was charged.', true);
      return;
    }
    $('co-consent').hidden = true;
    $('co-loading').hidden = false;
    $('co-overlay').querySelector('.co-body').scrollTop = 0;
    let StripeCtor;
    try { StripeCtor = await loadStripe(); }
    catch (e) {
      console.warn('embedded checkout:', e);
      retry('Secure payment could not load. Continue on Stripe’s secure page.', true);
      return;
    }
    if (opts !== o) return;
    teardown();                              // Stripe allows one embedded checkout at a time
    /* the form itself can still fail to start (an expired session, a key Stripe refuses): the
       dialog never sits on "loading" for good. It says nothing was charged and offers Stripe's
       own page, the same way a blocked Stripe.js does (2026-11-18) */
    try {
      const stripe = StripeCtor(j.publishableKey);
      // dahlia renamed initEmbeddedCheckout to createEmbeddedCheckoutPage (same options)
      const create = stripe.createEmbeddedCheckoutPage ? 'createEmbeddedCheckoutPage' : 'initEmbeddedCheckout';
      const checkout = await stripe[create]({
        fetchClientSecret: () => Promise.resolve(j.clientSecret),
        onComplete: () => {
          if (opts !== o) return;
          close();
          if (typeof o.onDone === 'function') o.onDone(j.sessionId);
        },
      });
      if (opts !== o) { checkout.destroy(); return; }
      current = checkout;
      checkout.mount('#co-mount');
      $('co-loading').hidden = true;
    } catch (e) {
      console.warn('embedded checkout:', e);
      retry('The payment form could not open. Nothing was charged. Continue on Stripe’s secure page.', true);
    }
  }

  /** o: { title, review(interval, kit) → {price, note, terms}, features[], plan (bool), start() → the
   *  /api/checkout answer, hosted() → a hosted Checkout URL, onDone(sessionId),
   *  onError(e) → true when handled (the dialog closes) } */
  function open(o) {
    teardown();
    opts = o;
    $('co-title').textContent = o.title || 'Checkout';
    showConsent(o);
    $('co-overlay').classList.add('show');
    $('co-x').focus({ preventScroll: true });
  }

  function bind() {
    const ov = $('co-overlay');
    if (!ov) return;
    $('co-x').onclick = close;
    $('co-agree').onchange = (e) => { $('co-go').disabled = !e.target.checked; };
    ov.addEventListener('mousedown', (e) => { if (e.target === ov) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ov.classList.contains('show')) close(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();

  window.PGFX_CHECKOUT = { open, close, loadStripe };
})();
