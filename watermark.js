'use strict';
/* One cached overlay for Free previews and exports, linked iPhones LA
   work, Social Studio and the shop's private campaign renderer. Ordinary
   paid exports and unlinked operators keep their clean files. */
(() => {
  const WORD = 'WeBuy.AD';
  const URL = 'www.webuy.ad';
  const PLANS = Object.freeze(['free']);
  const tiles = new Map();
  const face = size => '700 ' + size + 'px Satoshi, "Helvetica Neue", Arial, sans-serif';

  function lattice(w, h) {
    const base = Math.min(w, h);
    const fs = base * .026;
    const font = face(fs), label = face(fs * .66);
    let ready = true;
    try { ready = !document.fonts || document.fonts.check(font, URL) && document.fonts.check(label, 'Made with'); } catch {}
    const key = w + 'x' + h;
    if (ready && tiles.has(key)) return tiles.get(key);
    const tile = document.createElement('canvas');
    tile.width = w;
    tile.height = h;
    const x = tile.getContext('2d');
    x.textAlign = 'center';
    x.textBaseline = 'middle';

    // Anchor a complete credit in the centre. Stagger the others so a
    // square or portrait crop still includes a readable domain. Measure in
    // short sides to keep the same positions at preview and export sizes.
    const dx = base * .33, dy = base * .29;
    const nudge = fs * .075;
    const columns = Math.ceil(w / (2 * dx)), rows = Math.ceil(h / (2 * dy));
    for (let row = -rows; row <= rows; row++) {
      const cy = h / 2 + row * dy;
      for (let col = -columns; col <= columns; col++) {
        const cx = w / 2 + (col + (row % 2) * .14) * dx;
        if (cx < base * .098 || cx > w - base * .098 || cy < base * .052 || cy > h - base * .052) continue;
        x.save();
        x.translate(cx, cy);
        x.rotate(-18 * Math.PI / 180);
        // Offset light and dark impressions keep the URL visible on both
        // black and white. No panel, stroke or wash over the shop's copy.
        for (const shift of [nudge, 0]) {
          x.fillStyle = shift ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.18)';
          x.font = label;
          x.fillText('Made with', shift, shift - fs * .52);
          x.font = font;
          x.fillText(URL, shift, shift + fs * .34, base * .18);
        }
        x.restore();
      }
    }
    if (ready) {
      if (tiles.size >= 3) tiles.delete(tiles.keys().next().value);
      tiles.set(key, tile);
    }
    return tile;
  }

  function draw(ctx, w, h) {
    w = Math.round(w); h = Math.round(h || w);
    if (!ctx || !(w > 0 && h > 0)) return;
    ctx.save();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    try { ctx.filter = 'none'; } catch {}
    ctx.drawImage(lattice(w, h), 0, 0, w, h);
    ctx.restore();
  }

  const marked = (plan, role) => role !== 'admin' && (!plan || PLANS.includes(plan));
  // Only an operator in a connected shop session sees house branding.
  // No grant of access or change to the plan follows from a local link.
  function shop(role) {
    if (role !== 'admin') return false;
    if (window.iplaLink) return !!window.iplaLink.state().connected;
    // The separate video maker does not load the studio's upload hooks.
    try { return /^gfx_[A-Za-z0-9_-]{16,200}$/.test(JSON.parse(localStorage.getItem('ipla_link'))?.token); }
    catch { return false; }
  }
  window.PgfxMark = Object.freeze({ draw, marked, shop, PLANS, WORD, URL });
})();
