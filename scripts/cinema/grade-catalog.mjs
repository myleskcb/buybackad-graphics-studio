// Use pristine WebPs as inputs. Keep metadata and the flat photo separate
// from the 120 numbered files published on the CDN.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";

const [src, dest, ...only] = process.argv.slice(2);
if (!src || !dest || resolve(src) === resolve(dest)) throw Error("Specify distinct raw and finished directories");
const run=promisify(execFile);
const profiles=JSON.parse(readFileSync(new URL("finishes.json",import.meta.url)));
const colors={
  // Preserve the turn-specific black point. The four pastel enclosures
  // share their daylight targets with the 2K finish pass and swatches.
  "15-black":"444547",
  "14-pro-silver":"e6e5e3","14-pro-black":"444245","14-pro-purple":"60556a",
  "14-starlight":"e4ded4","14-purple":"cfc4d8","14-red":"d12e3e",
  "13-pro-gold":"d2b59b","13-pro-silver":"e2e3e2","13-pro-sierra-blue":"9ab1c3",
  "13-pro-graphite":"555553","13-pro-alpine-green":"495a4c",
  "13-pink":"e5c8c2","13-starlight":"e0dcd4",
  "12-pro-gold":"cfb496","12-pro-silver":"e2e3e1","12-pro-pacific-blue":"3c5664",
  "12-pro-graphite":"525251","12-white":"e5dfd8","12-purple":"bdb3da","12-green":"aad6c5"
};
const key=id=>id.replace(/-(plus|max|mini)-/,"-");
mkdirSync(dest,{recursive:true});
async function grade(id){
  const dir=join(dest,id);
  const meta=join(src,id,"render.json");
  if(existsSync(join(dir,"measured.json")))return;
  const target=/^15-(plus-)?(yellow|blue|green|pink)$/.test(id)?profiles[id].day:colors[key(id)]||"0";
  const {stdout}=await run(process.env.GRADE,[join(src,id),dir,target]);
  const m=JSON.parse(stdout);
  if(m.swing>1.5)throw Error(id+" off axis");
  writeFileSync(join(dir,"render.json"),readFileSync(meta));
  writeFileSync(join(dir,"measured.json"),JSON.stringify({...m,target}));
  console.log(new Date().toISOString(),id,m.swing,m.rgb);
}
async function batch(ids) {
  async function worker(){while(ids.length)await grade(ids.shift());}
  await Promise.all(Array.from({length:+process.env.JOBS||2},worker));
}
do {
  const ids=only.length?only:readdirSync(src).filter(id=>existsSync(join(src,id,"render.json"))
    && !existsSync(join(dest,id,"measured.json")) && !id.includes("white-as-"));
  if(ids.length)await batch(ids.slice());
  else if(process.env.FOLLOW && !existsSync(join(dest,"stop")))await wait(20000);
  else break;
}while(!only.length && process.env.FOLLOW);
