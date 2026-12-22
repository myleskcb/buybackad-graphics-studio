// Exercise the mobile preview link and the late thumbnail refresh that used
// to scroll back to the template picker. No accounts or downloads needed.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(process.argv[2] || 'http://127.0.0.1:8899/?demo=1', { waitUntil: 'domcontentloaded' });
  await page.locator('#lp-cta-main').click();
  await page.locator('#ez-phone').fill('5625550136');
  await page.locator('#ez-phone').blur();
  await page.locator('.ez-jump a').tap();
  await page.waitForFunction(() => {
    const r = document.getElementById('ez-download').getBoundingClientRect();
    return r.top >= 0 && r.bottom <= innerHeight;
  });
  await page.evaluate(() => buildEzStrip());
  await page.waitForTimeout(1800);
  const button = await page.locator('#ez-download').boundingBox();
  assert(button && button.y >= 0 && button.y + button.height <= 844, 'Preview lost after thumbnails loaded');
  const centered = await page.evaluate(() => {
    const strip = document.getElementById('ez-strip');
    const cards = strip.querySelectorAll('.ez-tpl');
    for (const c of cards) c.classList.remove('sel');
    const last = cards[cards.length - 1];
    last.classList.add('sel');
    revealSelectedTpl();
    return last.getBoundingClientRect().right <= strip.getBoundingClientRect().right + 1;
  });
  assert(centered, 'The selected design must still scroll into the horizontal viewport');
  assert.deepEqual(errors, []);
  console.log('Preview stays in view after a refresh. The last design remains reachable.', button);
} finally {
  await browser.close();
}
