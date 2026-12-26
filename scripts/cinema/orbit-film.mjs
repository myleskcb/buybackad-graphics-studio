// Cut four shots from the actual yaw captures. No interpolated device
// silhouettes. The last shot leaves the Black tie text and mark areas clear.
import {chromium} from "playwright";
import {readFileSync,writeFileSync,existsSync,mkdirSync} from "node:fs";
import {join,resolve} from "node:path";
import {createServer} from "node:http";
import {once} from "node:events";
const [src,dest,...ids]=process.argv.slice(2);
const server=createServer((req,res)=>{
  if(req.url==="/")return res.end('<!doctype html><script src="/mux.js"></script>');
  if(req.url==="/mux.js"){
    res.setHeader("Content-Type","text/javascript");
    return res.end(readFileSync("motion/vendor/mp4-muxer.min.js"));
  }
  if(!/^\/[a-z0-9-]+\/\d{3}\.webp$/.test(req.url))return res.writeHead(404).end();
  res.setHeader("Content-Type","image/webp");
  res.end(readFileSync(join(src,req.url)));
});
server.listen(0,"127.0.0.1");await once(server,"listening");
const browser=await chromium.launch({channel:"chrome",args:["--enable-gpu","--use-angle=metal"]});
try{
  for(const id of ids){
    const dir=resolve(dest,id);
    if(existsSync(join(dir,"done")))continue;
    const {hDev}=JSON.parse(readFileSync(join(src,id,"render.json")));
    mkdirSync(dir,{recursive:true});
    const page=await browser.newPage();
    await page.goto("http://127.0.0.1:"+server.address().port);
    await page.exposeFunction("writeFilm",(name,b64)=>{
      if(!["clean","small"].includes(name))throw Error(name);
      writeFileSync(join(dir,name+".mp4"),Buffer.from(b64,"base64"));
    });
    await page.evaluate(async({id,hDev})=>{
      const edge=2048;
      const board=s=>{const c=document.createElement("canvas");c.width=c.height=s;return c;};
      const film=board(edge),ctx=film.getContext("2d",{alpha:false});
      const small=board(720),mini=small.getContext("2d",{alpha:false});
      const part=board(edge),p=part.getContext("2d");
      const frames=await Promise.all(Array.from({length:120},async(_,i)=>{
        const img=new Image();img.src="/"+id+"/"+String(i).padStart(3,"0")+".webp";
        await img.decode();return img;
      }));
      let error;
      function track(name,canvas,bitrate){
        const {Muxer,ArrayBufferTarget}=Mp4Muxer;
        const mux=new Muxer({target:new ArrayBufferTarget(),video:{codec:"avc",width:canvas.width,height:canvas.width,frameRate:24},fastStart:"in-memory"});
        const encoder=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error:e=>{error=e;}});
        encoder.configure({codec:"avc1.640034",width:canvas.width,height:canvas.width,bitrate,framerate:24});
        return {async push(i){
          while(!error && encoder.encodeQueueSize>5)await new Promise(r=>setTimeout(r,4));
          if(error)throw error;
          const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/24),duration:41667});
          encoder.encode(frame,{keyFrame:i%16===0});frame.close();
        },async close(){
          await encoder.flush();encoder.close();mux.finalize();
          const reader=new FileReader();
          const url=await new Promise(r=>{reader.onload=()=>r(reader.result);reader.readAsDataURL(new Blob([mux.target.buffer]));});
          await window.writeFilm(name,url.split(",")[1]);
        }};
      }
      const a=track("clean",film,7600000),b=track("small",small,1900000);
      for(let i=0;i<192;i++){
        const shot=i<48?0:i<80?1:i<112?2:3;
        const j=i-[0,48,80,112][shot],u=j/[47,31,31,79][shot];
        const angle=[36+j,44-j,91-j,112-Math.min(j,52)][shot];
        const img=frames[angle];
        const h=[3250-520*u,2580+350*u,2000-480*u,1240-112*(1-(1-u)**3)][shot],s=h/hDev;
        const x=[1100+100*Math.sin(u*Math.PI),1010,1024,1024][shot];
        const y=[450+.5*h,970-340*u,825,1420-.5*h][shot];
        const bg=ctx.createRadialGradient(700+u*390,870,50,900,890,1500);
        bg.addColorStop(0,"#91552d");bg.addColorStop(.65,"#27170f");bg.addColorStop(1,"#090705");
        ctx.fillStyle=bg;ctx.fillRect(0,0,edge,edge);
        p.clearRect(0,0,edge,edge);
        p.save();p.translate(x,y);p.rotate([-.24+.08*u,.32,-.14*(1-u),0][shot]);
        p.drawImage(img,-img.width*s/2,-img.height*s/2,img.width*s,img.height*s);
        // A very broad card on the upper glass, kept below 4% opacity.
        if(/^1[2-6]/.test(id)&&angle>30&&angle<90){
          p.globalCompositeOperation="source-atop";
          const cx=h*(.58*u-.32),cy=-h*.37;
          const glow=p.createRadialGradient(cx,cy,0,cx,cy,h*.21);
          glow.addColorStop(0,"rgba(255,249,244,.036)");glow.addColorStop(1,"rgba(255,249,244,0)");
          p.fillStyle=glow;p.fillRect(-h,-h,h*2,h*2);
        }
        p.restore();
        if(shot===3){
          const floor=ctx.createLinearGradient(0,1330,0,1850);
          floor.addColorStop(0,"#241a14");floor.addColorStop(.55,"#100d0c");floor.addColorStop(1,"#080606");
          ctx.fillStyle=floor;ctx.fillRect(0,1330,edge,718);
          ctx.save();ctx.translate(0,2840);ctx.scale(1,-1);ctx.globalAlpha=.16;ctx.drawImage(part,0,0);ctx.restore();
          ctx.save();ctx.translate(1024,1420);ctx.scale(1,.075);
          const shadow=ctx.createRadialGradient(0,0,0,0,0,475);
          shadow.addColorStop(0,"#000");shadow.addColorStop(.5,"#000d");shadow.addColorStop(1,"#0000");
          ctx.fillStyle=shadow;ctx.fillRect(-480,-480,960,960);ctx.restore();
        }
        ctx.drawImage(part,0,0);mini.drawImage(film,0,0,720,720);
        await a.push(i);await b.push(i);
      }
      await a.close();await b.close();
    },{id,hDev});
    await page.close();writeFileSync(join(dir,"done"),id);console.log(new Date().toISOString(),id);
  }
} finally {await browser.close();server.close();}
