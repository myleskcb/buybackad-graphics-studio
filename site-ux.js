'use strict';
/* ═══════════════════════════════════════════════════════
   Site UX helpers. One additive file, loaded after app.js; nothing in app.js
   is edited for it and it only uses what the page already exposes in the DOM.

   1. ?cat=<category>&line=<optional device> opens the landing gallery on that category. The category
      pages under ads/ link here ("See every gold design"), and before this the
      gallery could not be reached filtered from a URL at all. It clicks the
      same chip a visitor would, so the filter, counts and paging are the
      gallery's own. Unknown values are ignored.
   2. Escape closes the dialog on top. Every .modal-overlay already closes on a
      click on its backdrop (app.js binds that for all of them); Escape sends
      that same click, so it can only do what clicking outside already does.
   ═══════════════════════════════════════════════════════ */
(() => {
  const params = new URLSearchParams(location.search);
  const cat = params.get('cat'), line = params.get('line');
  const chips = document.getElementById('lp-chips');
  if (cat && chips) {
    // Wait for the actual gallery, even on a slow connection. Only select
    // existing buttons and never insert query strings into a selector.
    const select = () => {
      const chip = Array.from(chips.querySelectorAll('[data-cat]')).find(b => b.dataset.cat === cat);
      if (!chip) return;
      chip.click();
      // The category click builds its own sub-chips synchronously.
      if (line) {
        const sub = Array.from(document.querySelectorAll('#lp-subchips [data-line]')).find(b => b.dataset.line === line);
        if (sub) sub.click();
      }
      const sec = document.getElementById('lp-templates');
      if (sec) sec.scrollIntoView({ block: 'start' });
    };
    if (chips.querySelector('[data-cat]')) select();
    else {
      const observer = new MutationObserver(() => {
        if (!chips.querySelector('[data-cat]')) return;
        observer.disconnect();
        select();
      });
      observer.observe(chips, { childList: true });
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const open = [...document.querySelectorAll('.modal-overlay.show')];
    if (!open.length) return;
    const top = open.reduce((a, b) => (+getComputedStyle(b).zIndex || 0) >= (+getComputedStyle(a).zIndex || 0) ? b : a);
    top.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
})();
