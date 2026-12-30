// node scripts/cinema/mac_export.mjs <scratch directory from mac_cutouts.py>
// Trim only transparent space. Keep a 2K long edge, with no stretching.
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { mkdirSync, copyFileSync } from 'node:fs';

const dir = resolve(process.argv[2]), size = 2048;
const dest = fileURLToPath(new URL('../../assets/cutouts/', import.meta.url));
const staged = resolve(dir, 'cutouts');
mkdirSync(staged, { recursive:true });
const names = [
  'macbook-air-13-sky-blue-screen-29', 'macbook-air-15-midnight-screen-32',
  'macbook-air-15-starlight-screen-39', 'macbook-pro-14-silver-screen-24',
  'macbook-pro-16-space-black-screen-12',
];
names.push(...names.slice(3).map(id => id + '-desktop'));

const browser = await chromium.launch({args:['--allow-file-access-from-files']});
try {
  const page = await browser.newPage();
  for (const name of names) {
    const src = resolve(dir, 'new', name + '.png');
    const out = resolve(staged, name + '.webp');
    await page.goto(pathToFileURL(src).href);
    const crop = await page.evaluate(async () => {
      const image = document.images[0];
      await image.decode();
      const c = document.createElement('canvas');
      const w = c.width = image.naturalWidth, h = c.height = image.naturalHeight;
      const ctx = c.getContext('2d');
      ctx.drawImage(image,0,0);
      const pixels = ctx.getImageData(0,0,w,h).data;
      let left=w,top=h,right=0,bottom=0;
      for (let i=3; i<pixels.length; i+=4) if (pixels[i]>2) {
        const x=(i>>2)%w, y=Math.floor((i>>2)/w);
        left=Math.min(left,x); top=Math.min(top,y);
        right=Math.max(right,x+1); bottom=Math.max(bottom,y+1);
      }
      if (Math.min(left,top,w-right,h-bottom)<5) throw Error('Device clipped');
      return [left-4,top-4,right-left+8,bottom-top+8];
    });
    assert(crop[2]-8>=size,name+' needs a larger render');
    execFileSync('cwebp',['-quiet','-q','93','-m','5','-sharp_yuv','-crop',...crop.map(String),
      '-resize',String(size),'0',src,'-o',out]);
    console.log(name, crop);
  }
} finally { await browser.close(); }
for (const name of names) copyFileSync(resolve(staged,name+'.webp'),resolve(dest,name+'.webp'));
