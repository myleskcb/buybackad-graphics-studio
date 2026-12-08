/* A PICTURE THAT DOES NOT ARRIVE IS NEVER SHOWN BROKEN, ON EVERY PAGE (DESIGN-LAW 169; OPEN-ITEMS §BY 2).

   app.js pictureWatch keeps the landing's wall and library from ever showing the browser's broken-picture
   mark. The other pictures a visitor loads from the server (the studio's background and photo pickers, the
   video maker's posters, the card maker's grounds, the logo maker's previews) had no such watch: a dropped
   request on a phone showed the mark and the picture's alt text in the middle of the product.

   This is the same promise as a net under every page: one listener, in the capture phase (an image's error
   does not bubble), for every <img> that pictureWatch does not already look after. The picture is hidden
   the moment it fails (the tile keeps its own surface), asked for once more after two seconds and once more
   when the connection comes back, and shown again if it arrives. Nothing is removed from the page, so a
   page's own handlers (a picker that skips a missing ground) still run. A picture with no address, or one
   drawn on the page (data: and blob: addresses cannot fail in transit), is left alone. */
(function () {
  if (window.__pictureGuard) return;
  window.__pictureGuard = true;
  var RETRY_MS = 2000, waiting = new Set();
  function ask(img) {
    var src = img.getAttribute('src');
    if (!src || !img.isConnected) return;
    img.setAttribute('src', src);   // setting it again, even to the same address, asks again
  }
  function shown(img) {
    if (!img._guard) return;
    img._guard.lost = false; waiting.delete(img);
    if (img._guard.hid) { img.style.visibility = ''; img._guard.hid = false; }
  }
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || img._watch) return;          // app.js pictureWatch has it
    var src = img.getAttribute('src') || '';
    if (!src || /^(data|blob):/i.test(src)) return;
    var g = img._guard || (img._guard = { tries: 0, hid: false, lost: false });
    if (img.style.visibility !== 'hidden') { img.style.visibility = 'hidden'; g.hid = true; }
    if (!g.bound) { g.bound = true; img.addEventListener('load', function () { shown(img); }); }
    if (g.tries++ < 1) { setTimeout(function () { ask(img); }, RETRY_MS); return; }
    g.lost = true; waiting.add(img);
  }, true);
  function again() { waiting.forEach(function (img) { if (img.isConnected) ask(img); else waiting.delete(img); }); }
  window.addEventListener('online', again);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') again(); });
})();
