import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
process.chdir(resolve(process.argv[2],'work'));
const b=await chromium.launch({channel:"chrome",args:["--enable-gpu","--use-angle=metal"]});
try {
const p=await b.newPage({viewport:{width:1250,height:886}});
let errors=[];
p.on('pageerror',e=>{console.log(e);errors.push(e.message)});p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,270))});
p.setDefaultTimeout(50000);
await p.goto(pathToFileURL(resolve('../Studio.html')).href);
await p.waitForSelector('[data-ready="ok"]');
for(const [i,key] of ['pixel-11-pro','galaxy-s26-ultra'].entries()){
  await p.locator('#devices button').nth(i).click();
  await p.waitForSelector('#finishes button:nth-child('+(i?6:4)+')');
  await p.screenshot({path:'../'+key+'.jpg'});
  for(const button of await p.locator('#finishes button').all()){
    await button.click();assert.equal(await p.locator('#finish').textContent(),await button.getAttribute('title'));
    await p.locator('#photo').evaluate(o=>o.decode());
  }
  for(const view of ['Camera','Buttons','Ports','Back','Front','Cycles','Studio']){
    await p.getByRole('button',{name:view,exact:true}).click();
    await p.waitForFunction(view=>document.querySelector('#views [aria-pressed=true]')?.textContent===view,view);
    if(['Camera','Buttons','Ports'].includes(view))await p.screenshot({path:'../'+key+view+'.jpg'});
  }
  console.log(key,"all finishes ready");
}
await p.setViewportSize({width:390,height:844});await p.screenshot({path:'../mobile.jpg',fullPage:true});
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390));assert.deepEqual(errors,[]);
}finally{await b.close()}
