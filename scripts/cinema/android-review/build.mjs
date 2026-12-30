import fs from 'node:fs';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const work=resolve(process.argv[2],'work');
const {build}=createRequire(resolve(work,'package.json'))('esbuild');
process.chdir(work);
const base=fs.readFileSync('geometry.json','utf8');
const data=JSON.parse(base), pics={};
for(const [key,body] of Object.entries(data))for(const finish of Object.keys(body.variants)){
 const id=key+'-'+finish;
 pics[id]='data:image/jpeg;base64,'+fs.readFileSync('../plates/'+id+'/0150.jpg').toString('base64');
}
const bundle=(await build({entryPoints:[fileURLToPath(new URL('review.mjs',import.meta.url))],nodePaths:[resolve(work,'node_modules')],minify:true,bundle:true,write:false})).outputFiles[0].text;
const font=f=>"url(data:font/woff2;base64,"+fs.readFileSync(new URL('../../../assets/fonts/'+f+'.woff2',import.meta.url)).toString("base64")+")";
fs.writeFileSync('../Studio.html',`<!doctype html><html lang="en"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>Black tie · Pixel & Galaxy</title>
<style>
@font-face{font-family:display;src:${font('gloock-400')}}@font-face{font-family:ui;src:${font('satoshi-700')}}
*{box-sizing:border-box}body{margin:0;background:#0d0c0a;color:#fff8e9;font:16px ui,system-ui}main{margin:auto;max-width:1530px;padding:20px 4vw}
header,nav,section,#devices,#finishes,#views,.bar{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
header{padding:0 0 17px;border-bottom:1px solid #645136;justify-content:space-between;margin-bottom:21px}strong{font:clamp(36px,4vw,72px) display;letter-spacing:-2px}
button{font:inherit;background:none;border:1px solid #544839;border-radius:26px;color:#fff6e4;cursor:pointer;padding:11px 16px}
button:hover,button:focus-visible{border-color:#fff7e4}button[aria-pressed=true]{background:#f0d8b0;color:#19140d}
section{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(300px,1fr);gap:4vw}
#stage{height:min(74vh,760px);position:relative;border-radius:17px;overflow:hidden;background:radial-gradient(ellipse at 46% 40%,#ac7136,#4b301a 51%,#0f0d0a 92%);}
#stage:before{content:"";position:absolute;inset:64% 0 0;transform:skewY(-2deg);background:linear-gradient(90deg,#1e140b,#4b2f18 41%,#19130e 68%,#403324 77%,#191514);filter:blur(4px);margin:-9px}
canvas,#photo{width:100%;height:100%;position:absolute;top:0;left:0;object-fit:contain;touch-action:none}canvas{cursor:grab}canvas:active{cursor:grabbing}#photo{background:#0d0c0a}
small{color:#dfbf8e;letter-spacing:3px;font-size:12px}h1{font-size:clamp(30px,3.8vw,59px);letter-spacing:-.05em;line-height:1.02;margin:14px 0}p{color:#c4b79f;margin:10px 0 24px}h2{font-size:25px;margin-bottom:15px}
#finishes button{width:39px;height:39px;background:var(--paint);border:3px solid #0d0c0a;box-shadow:0 0 0 1px #484338}
#finishes button[aria-pressed=true]{box-shadow:0 0 0 2px #efd09c}#views{margin:31px 0 14px;border-top:1px solid #52402c;padding-top:24px}
.bar button{padding:8px 16px;color:#eacb95}.note{font-size:14px;line-height:1.44;max-width:350px;margin:20px 0 0}
@media(max-width:800px){header{margin-bottom:12px}header button{font-size:14px;padding:7px 11px}section{grid-template-columns:1fr;gap:19px}#stage{height:min(48vh,112vw)}main{padding:12px 14px 28px} h1{margin:6px 0;font-size:30px}h2{font-size:20px;margin:7px 0 12px}p{margin:6px 0 9px}#views{padding-top:14px;margin:17px 0 9px}button{font-size:14px;padding:8px 11px}}
</style>
<main><header><strong>Black tie</strong><nav id="devices"></nav></header>
<section><div id="stage"><canvas aria-label="Drag to rotate the 3D model" id="viewer"></canvas><img id="photo" alt="Cycles studio photograph" hidden></div>
<div><small>PRODUCT STUDY &nbsp; ✦ &nbsp; 3D</small><h1 id="title"></h1><p id="detail"></p><h2 id="finish"></h2><nav id="finishes"></nav>
<nav id="views"><button>Studio</button><button>Camera</button><button>Buttons</button><button>Ports</button><button>Back</button><button>Front</button><button>Cycles</button></nav>
<div class="bar"><button id="spin">Auto turn</button><button id="less" aria-label="Zoom out">−</button><button id="more" aria-label="Zoom in">+</button></div>
<p class="note">Drag the model to rotate it. Use Cycles for the final 2K lighting and finish. The interactive view uses real-time lighting.</p></div></section></main>
<script>window.PRODUCTS=${base};window.PHOTOS=${JSON.stringify(pics)};</script><script>${bundle.replaceAll('</script','<\\/script')}</script></html>`);
