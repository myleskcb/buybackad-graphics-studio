// Verify the served MacBook WebPs and the first views affected by the Apple
// preview refresh. GFX_BASE should point at the studio's local static server.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => JSON.parse(readFileSync(new URL('../'+file, import.meta.url)));
const previews = read('assets/recipe-stills/index.json').items;
const reviewed = ['r-bubblePop-du07-15','r-glassCard-nn01-20','r-hudTech-du01-30',
  'r-of_iphone_float_cream','r-of_iphone_band_sun','r-hudTech-cd10-20','r-of_ipad_float_violet'];
const inputs = reviewed.map(id => ({id, ...previews[id]}));
const browser = await chromium.launch();
try {
  const base = process.env.GFX_BASE || 'http://127.0.0.1:8931/';
  const page = await browser.newPage({viewport:{width:1280,height:900}});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(new URL('?demo=1',base).href);
  await page.waitForFunction(()=>window.FullAdStudio && typeof resolveArea==='function');
  const results = await page.evaluate(async inputs => {
    const M = await import('/motion/fullad.js');
    const { reviewedOpening } = await import('/motion/recipe-lean.js');
    const check = (ok,msg)=>{if(!ok)throw Error(msg)};
    // Measured centres at the camera angles in cinema/mac_cutouts.py.
    // Follow the sloped top edge in each column and stay inside the glass.
    const masks = [
      ['air-13-sky-blue-screen-29',700],['air-15-midnight-screen-32',1368],
      ['air-15-starlight-screen-39',619],['pro-14-silver-screen-24',1304],
      ['pro-16-space-black-screen-12',867]
    ];
    masks.push(...masks.slice(3).map(([file,x])=>[file+'-desktop',x]));
    const c = document.createElement('canvas'), g = c.getContext('2d',{willReadFrequently:true});
    for (const [file,x] of masks) {
      const im = new Image();
      im.src = 'assets/cutouts/macbook-'+file+'.webp?v='+M.CUTOUT_REV;
      await im.decode();
      check(im.width===2048, 'Wrong master size '+file);
      c.width=im.width; c.height=im.height;
      g.drawImage(im,0,0);
      for (const offset of [-200,0,200]) {
        const col = g.getImageData(x+offset-18,0,37,c.height).data;
        for (let i=0;i<37;i++) {
          let j=i*4;
          while(j<col.length&&col[j+3]<245) j+=37*4;
          for(let y=offset?11:34;y<=(offset?18:44);y++){
            const k=j+y*37*4;
            check(col[k+3]===255 && Math.max(col[k],col[k+1],col[k+2])<=5,
              'Light or transparent display mask on '+file+' at '+(x+offset+i-18));
          }
        }
      }
    }
    const FS=window.FullAdStudio, FA=FS.state;
    const area=await resolveArea('90802'); if(area)setArea(area);
    $('ez-website').value='';
    for(const {id, seed, pair, background, number, headline} of inputs){
      $('ez-phone').value=number;
      await FS.useRecipe(id); FA.biz='';
      const {ad,st}=await FS.build(1080,FORMATS.square);
      check(st.full_colour===pair && st.background===background && st.headline===headline, 'Changed look '+id);
      check(M.fullPreflight(ad,M.fullStill(ad)).ok,'Preflight failed '+id);
      const products=M.renderedProducts(ad);
      if(id==='r-hudTech-cd10-20')check(['iphone','ipad'].every(f=>products.some(p=>p.startsWith(f))), 'Missing device');
      if(id==='r-of_iphone_band_sun')check(products.length===3,'Crowded sticker layout');
      for (const patch of [{box_view:'boxes'},{pin_phones:['16-black']},{aspect:'9:16'}])
        check(!reviewedOpening({...st,...patch},seed),'Overrode a selection '+id);
      check(!reviewedOpening(st,seed+1),'Locked New look '+id);
    }
    return {masks:masks.length,openings:inputs.length};
  },inputs);
  assert.deepEqual(errors,[]);
  console.log(results);
} finally { await browser.close(); }
