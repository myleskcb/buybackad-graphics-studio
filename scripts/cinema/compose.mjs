// Pass a frame directory, output folder and private JSON with shop, city,
// number. For a proof sheet pass comma-separated frame numbers too.
import {chromium} from "playwright";
import {readFileSync, mkdirSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {createServer} from "node:http";
import {once} from "node:events";
import {spawn} from "node:child_process";
import {cinemaFonts} from "../../motion/cinema/black-tie.js";

const [source,out,brief,range] = process.argv.slice(2);
if (!source || !out || !brief) throw new Error("Supply frames, output, and a brief.");
const words = JSON.parse(readFileSync(brief));
for (const key of ["shop","city","number"]) {
  if(!words[key]?.trim()) throw new Error("Missing " + key);
}
if (!/^[+() .0-9-]{7,23}$/.test(words.number)) throw new Error("Check phone number");
const frames = range ? range.split(",").map(Number) : Array.from({length:192},(_,i)=>i);
mkdirSync(out,{recursive:true});
const file = i=>String(i).padStart(4,"0")+".jpg";
const jobs=[];
const server=createServer(async(req,res)=>{
  try {
    if(req.url==="/") return res.end("<!doctype html><canvas></canvas>");
    if(req.url==="/black-tie.js") {
      res.setHeader("Content-Type","text/javascript");
      return res.end(readFileSync(new URL("../../motion/cinema/black-tie.js",import.meta.url)));
    }
    if(cinemaFonts.some(([,font])=>req.url==="/assets/fonts/"+font+".woff2"))
      return res.end(readFileSync(resolve("."+req.url)));
    if(/^\/\d{4}\.jpg$/.test(req.url)) return res.end(readFileSync(join(source,req.url.slice(1))));
    const m=req.url.match(/^\/(0|1)\/(\d{4}\.jpg)$/);
    if(m && req.method==="POST"){
      const chunks=[];
      for await (const chunk of req) chunks.push(chunk);
      const data=Buffer.concat(chunks);
      if(range) writeFileSync(join(out,m[1]+"-"+m[2]),data);
      else if(!jobs[+m[1]].proc.stdin.write(data)) await once(jobs[+m[1]].proc.stdin,"drain");
      return res.end("OK");
    }
    res.writeHead(404).end();
  } catch(e) {console.error(e);res.writeHead(500).end();}
});
server.listen(0,"127.0.0.1");
await once(server,"listening");
const browser=await chromium.launch();
try {
  const page=await browser.newPage();
  await page.goto("http://127.0.0.1:"+server.address().port);
  if(!range) for(const name of ["Black-Tie-2K","Black-Tie-Vertical"]){
    const proc=spawn("ffmpeg",["-v","error","-y","-f","image2pipe","-framerate","24","-vcodec","mjpeg","-i","pipe:",
      "-i",join(out,"Music","After Hours.wav"),"-c:v","libx264","-threads","3","-crf","14","-preset","fast","-pix_fmt","yuv420p",
      "-vf","scale=out_color_matrix=bt709","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
      "-movflags","+faststart","-c:a","aac","-b:a","256k",join(out,name+".mp4")],{stdio:["pipe","ignore","inherit"]});
    jobs.push({proc,done:once(proc,"close")});
  }
  await page.evaluate(async ({frames,words})=>{
    const {blackTie,loadCinemaFonts}=await import("/black-tie.js");
    await loadCinemaFonts();
    const cs=[2048,1152].map(w=>{const c=document.createElement("canvas"); c.width=w;c.height=2048;return c;});
    for(const f of frames) {
      const id=String(f).padStart(4,"0")+".jpg";
      const img=new Image();
      img.src="/"+id;
      await img.decode();
      if(img.width!==2048 || img.height!==2048)throw Error("Plate must be 2K");
      await Promise.all(cs.map(async(c,i)=>{
        blackTie(c.getContext("2d",{alpha:false}),img,f,words);
        const data=await new Promise(r=>c.toBlob(r,"image/jpeg",.995));
        if(!(await fetch("/"+i+"/"+id,{method:"POST",body:data})).ok)throw Error(id);
      }));
    }
  },{frames,words});
} finally {
  for(const job of jobs)job.proc.stdin.end();
  await browser.close();
  server.close();
}
for(const job of jobs) if((await job.done)[0]!==0)throw Error("Encoder failed");
