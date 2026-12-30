// Generate the optional Pro texture using the exact same desktop as Easy Mode.
// The 2:1 carrier maps to the active glass. Draw the Dock before UV packing.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = resolve(process.argv[2], 'display');
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.evaluate(() => { window.GROUNDS = { register() {} }; });
  await page.addScriptTag({ path: fileURLToPath(new URL('../../mac-wallpapers.js', import.meta.url)) });
  const png = await page.evaluate(() => {
    const screen = MAC_WALLPAPERS.paint('wpCoast', 2560, 1664);
    const texture = document.createElement('canvas');
    texture.width = 2560;
    texture.height = 1280;
    const ctx = texture.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(screen, 0, 0, texture.width, texture.height);
    return texture.toDataURL().split(',')[1];
  });
  await writeFile(resolve(dir, 'desktop.png'), Buffer.from(png, 'base64'));
} finally {
  await browser.close();
}
