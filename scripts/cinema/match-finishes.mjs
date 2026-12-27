// Run on a clean set of source turns and backs, after the physical render.
// GRADE is built with the command at the top of orbit-grade.cpp.
// GRADE=... node scripts/cinema/match-finishes.mjs <source motion folder> <empty output>
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {join,resolve} from "node:path";
import {promisify} from "node:util";
import {execFile} from "node:child_process";
import {allDevices,catalogId,captured,family} from "../../motion/cinema/models.js";
const run=promisify(execFile);
const [src,dst]=process.argv.slice(2);
if(!src||!dst||!process.env.GRADE||resolve(dst)===resolve(src)||existsSync(dst))
  throw Error("Provide GRADE, a source and a new destination");
const finishes=JSON.parse(readFileSync(new URL("finishes.json",import.meta.url)));
for(const dir of ["turn3d","phones"])mkdirSync(join(dst,dir),{recursive:true});
const turns=JSON.parse(readFileSync(join(src,"turn3d.json"))).phones;
const ids=allDevices.filter(id=>family(id)==="iphone"&&!id.endsWith("-ultramarine"));
async function worker(){
  while(ids.length){
    const id=ids.shift(),key=catalogId(id),target=finishes[id].day;
    if(!/^[a-f0-9]{6}$/.test(target)||turns[key].n!==120)throw Error(id);
    for(const sub of ["phones/"+key+".webp","turn3d/"+key]){
      const out=join(dst,sub);
      await run(process.env.GRADE,["--match",join(src,sub),out,target]);
      if(!existsSync(out)||sub.startsWith("phones"))continue;
      writeFileSync(join(out,"render.json"),JSON.stringify(turns[key]));
      if(captured(id))console.log(key);
    }
  }
}
await Promise.all([worker(),worker(),worker()]);
