// Private, local 3D compositor. The GPU draws every pose from its own
// perspective matrix, using the two neighbouring Cycles lighting samples
// projected onto the actual triangles, with depth-tested visibility.
// No models, point data, contact details or Blender files go into the app.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from "node:fs";
import { once } from "node:events";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
const [src,dst,brief,...ids]=process.argv.slice(2);
if(!ids.length || !ids.every(id=>/^1[56]-pro(-max)?-(black|white|natural|blue|desert)$/.test(id)))
  throw Error("Pass a render root, output folder, private brief JSON and the device IDs.");
const keys=[0,13,26,38,47,48,62,79,80,96,111,112,126,150,191];
const words=JSON.parse(readFileSync(brief));
const music=process.env.SCORE || "motion/sounds/cinema/after-hours-8.mp3";
const ff = args=>execFileSync("ffmpeg",["-v","error","-y","-threads","2","-filter_threads","1",...args]);
const server=createServer();
server.listen(0,"127.0.0.1");
await once(server,"listening");
const browser=await chromium.launch({channel:"chrome",args:["--enable-gpu","--use-angle=metal"]});
try {
  for (const id of ids) {
    const dir=join(src,id), out=join(dst,id);
    const bg=join(src,id.slice(0,id.lastIndexOf("-"))+"-background");
    if (existsSync(join(out,"done")) && !process.env.REDO) continue;
    let tries=0;
    while(!keys.every(f=>existsSync(join(bg,f+".jpg")) && existsSync(join(dir,String(f).padStart(4,"0")+".jpg")))){
      if(++tries>300)throw Error("Missing Cycles shots for "+id);
      await delay(2500);
    }
    mkdirSync(out,{recursive:true});
    const files=new Map([["/mux.js","motion/vendor/mp4-muxer.min.js"],["/film.js","motion/cinema/black-tie.js"],
     ...["gloock-400","satoshi-700","satoshi-900"].map(f=>["/assets/fonts/"+f+".woff2","assets/fonts/"+f+".woff2"]),
     ["/mesh",join(dir,"stage.bin")],...keys.map(f=>["/empty"+f,join(bg,f+".jpg")]),...keys.map(f=>["/"+f,join(dir,String(f).padStart(4,"0")+".jpg")])]);
    server.removeAllListeners("request");
    server.on("request",(req,res)=>{
      if(req.url==="/")return res.end('<!doctype html><script src="/mux.js"></script>');
      if(req.url==="/favicon.ico")return res.writeHead(204).end();
      res.setHeader("Cache-Control","no-store");
      if(!files.has(req.url))return res.writeHead(404).end();
      if (req.url.endsWith(".js"))res.setHeader("Content-Type","text/javascript");
      res.end(readFileSync(files.get(req.url)));
    });
    console.log(new Date().toISOString(),"Projecting",id);
    const page=await browser.newPage();
    page.on("console",m=>{if(m.type()==="error")console.error(m.text().slice(0,120));});
    await page.exposeFunction("save", (name,b64)=>{
      if(!/^(clean|spot)\.mp4$|^\d+\.jpg$/.test(name))throw Error(name);
      writeFileSync(join(out,name),Buffer.from(b64,"base64"));
    });
    await page.goto("http://127.0.0.1:"+server.address().port);
    await page.evaluate(async({keys,matrices,words})=>{
      const {blackTie,loadCinemaFonts}=await import("/film.js");
      await loadCinemaFonts();
      const size=2048;
      function canvas() {
        const c=document.createElement("canvas");
        c.width=c.height=size;
        return c;
      }
      const c=canvas(), spot=canvas();
      const ctx=spot.getContext("2d",{alpha:false});
      const g=c.getContext("webgl2",{alpha:false,preserveDrawingBuffer:true,antialias:true});
      if(!g)throw Error("WebGL 2 is required");
      const mesh = new Float32Array(await (await fetch("/mesh")).arrayBuffer());
      const buffer=g.createBuffer();
      g.bindBuffer(g.ARRAY_BUFFER,buffer);
      // Keep the moving camera on the actual device. The sweep is an
      // unoccupied plate so it never projects a second phone at silhouettes.
      // Preserve the floor, dais and contact reflections on the wide shot.
      const sorted=new Float32Array(mesh.length);
      let phone=0,stage=mesh.length;
      for(let j=0;j<mesh.length;j+=9){
        // Sweep is a thin upright cylinder. Keep the whole ground mesh
        // and clip its far side at the wall in the fragment shader.
        if([j,j+3,j+6].every(p=>mesh[p+1]>.36 && mesh[p+1]<.37))continue;
        if(Math.min(mesh[j+2],mesh[j+5],mesh[j+8])<-.00005) {
          stage-=9;
          sorted.set(mesh.subarray(j,j+9),stage);
        } else {
          sorted.set(mesh.subarray(j,j+9),phone);
          phone+=9;
        }
      }
      sorted.copyWithin(phone,stage);
      const count=i=>(phone+(i>=112?mesh.length-stage:0))/3;
      g.bufferData(g.ARRAY_BUFFER,sorted,g.STATIC_DRAW);
      g.enableVertexAttribArray(0);
      g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);
      function shader(type,src){
        const s=g.createShader(type);
        g.shaderSource(s,"#version 300 es\nprecision highp float;\n"+src);
        g.compileShader(s);
        if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
        return s;
      }
      function program(v,f){
        const p=g.createProgram();
        g.attachShader(p,shader(g.VERTEX_SHADER,v));
        g.attachShader(p,shader(g.FRAGMENT_SHADER,f));
        g.linkProgram(p);
        if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
        return p;
      }
      const setPlate=program(`
        out vec2 uv;
        void main(){
          uv=vec2(float(gl_VertexID==1)*2.,float(gl_VertexID==2)*2.);
          gl_Position=vec4(uv*2.-1.,0.,1.);
        }`,`
        in vec2 uv;
        uniform sampler2D a,b;
        uniform float u;
        out vec4 Color;
        void main(){Color=mix(texture(a,uv),texture(b,uv),u);}`);
      const visibility=program(`
        layout(location=0) in vec3 xyz; uniform mat4 C;
        void main(){ gl_Position=C*vec4(xyz,1.0); }
      `,`void main(){}`);
      const view=program(`
        layout(location=0) in vec3 xyz;
        uniform mat4 C,A,B;
        out vec4 a,b;
        out vec2 yz;
        void main(){
          vec4 p=vec4(xyz,1.0);
          yz=xyz.yz; a=A*p; b=B*p; gl_Position=C*p;
        }`,`
        in vec4 a,b;
        in vec2 yz;
        uniform sampler2D imageA,imageB,emptyA,emptyB;
        uniform highp sampler2D depthA,depthB;
        uniform float u;
        out vec4 Color;
        float visible(highp sampler2D depth,vec3 q,float z){
          float observed=texture(depth,q.xy).r;
          float delta=(q.z-observed)*z*z/0.0303;
          vec2 d=min(q.xy,1.0-q.xy);
          return smoothstep(0.0,.008,min(d.x,d.y))*(1.0-smoothstep(.00014,.00062,delta));
        }
        void main(){
          if(yz.x>.364)discard;
          vec3 p=.5+.5*a.xyz/a.w, q=.5+.5*b.xyz/b.w;
          float wa=visible(depthA,p,a.w)*(1.-u);
          float wb=visible(depthB,q,b.w)*u;
          float k=wa+wb>.00001?wb/(wa+wb):u;
          vec3 ca=texture(imageA,p.xy).rgb;
          vec3 cb=texture(imageB,q.xy).rgb;
          vec3 finalColor=mix(ca,cb,k);
          // The back of the floor, briefly obscured in both samples, must
          // reveal the bare set. Keep the contact shadow and front reflection.
          if(yz.y < -.01795) {
            vec2 uv=gl_FragCoord.xy/2048.;
            vec3 clean=mix(texture(emptyA,uv).rgb,texture(emptyB,uv).rgb,u);
            float fade=max(smoothstep(.06,.105,yz.x),1.-smoothstep(.0,.04,wa+wb));
            finalColor=mix(finalColor,clean,fade);
          }
          Color=vec4(finalColor,1.0);
        }`);
      const loc=(p,name)=>g.getUniformLocation(p,name);
      const set=(p,name,i)=>g.uniformMatrix4fv(loc(p,name),false,matrices[i]);
      g.useProgram(view);
      ["imageA","imageB","depthA","depthB","emptyA","emptyB"].forEach((name,i)=>g.uniform1i(loc(view,name),i));
      g.enable(g.DEPTH_TEST);
      g.clearColor(.015,.013,.019,1);
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);
      g.viewport(0,0,size,size);
      const cache=new Map();
      function tex(filter){
        const t=g.createTexture();
        g.bindTexture(g.TEXTURE_2D,t);
        for(const key of [g.TEXTURE_MAG_FILTER,g.TEXTURE_MIN_FILTER])g.texParameteri(g.TEXTURE_2D,key,filter);
        for(const key of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,key,g.CLAMP_TO_EDGE);
        return t;
      }
      async function sample(i){
        if(cache.has(i))return cache.get(i);
        const img=new Image(); img.src="/"+i;
        await img.decode();
        if(img.width!==size || img.height!==size)throw Error("Source is not 2K");
        g.activeTexture(g.TEXTURE0);
        const color=tex(g.LINEAR);
        g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);
        const bg=new Image();bg.src="/empty"+i;
        await bg.decode();
        const empty=tex(g.LINEAR);
        g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,bg);
        const depth=tex(g.NEAREST);
        g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,size,size);
        const fb=g.createFramebuffer();
        g.bindFramebuffer(g.FRAMEBUFFER,fb);
        g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,depth,0);
        g.drawBuffers([g.NONE]);
        g.readBuffer(g.NONE);
        if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error("No depth support");
        g.useProgram(visibility);set(visibility,"C",i);
        g.clear(g.DEPTH_BUFFER_BIT);
        g.drawArrays(g.TRIANGLES,0,count(i));
        g.bindFramebuffer(g.FRAMEBUFFER,null);
        g.deleteFramebuffer(fb);
        cache.set(i,{color,depth,empty});
        return {color,depth,empty};
      }
      async function render(i) {
        const l=keys.findLast(k=>k<=i),r=keys.find(k=>k>=i);
        for (const [k,s] of cache)if(k!==l && k!==r){
          g.deleteTexture(s.empty);g.deleteTexture(s.depth);g.deleteTexture(s.color);cache.delete(k);
        }
        const a=await sample(l),b=await sample(r);
        const u=l===r?0:(i-l)/(r-l);
        g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
        g.disable(g.DEPTH_TEST);
        g.useProgram(setPlate);
        [a.empty,b.empty].forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);});
        g.uniform1i(loc(setPlate,"a"),0);g.uniform1i(loc(setPlate,"b"),1);
        g.uniform1f(loc(setPlate,"u"),u);
        g.drawArrays(g.TRIANGLES,0,3);
        g.enable(g.DEPTH_TEST);
        g.useProgram(view);
        [a.color,b.color,a.depth,b.depth,a.empty,b.empty].forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);});
        set(view,"A",l);set(view,"B",r);set(view,"C",i);
        g.uniform1f(loc(view,"u"),u);
        g.drawArrays(g.TRIANGLES,0,count(i));
        if(g.getError()!==g.NO_ERROR)throw Error("Failed to draw frame "+i);
      }
      const save=async (name,blob)=>{
        const data=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(",")[1]);r.readAsDataURL(blob);});
        await window.save(name,data);
      };
      let err;
      function encoder(name,bitrate) {
        const M=window.Mp4Muxer;
        const mux=new M.Muxer({target:new M.ArrayBufferTarget(),video:{codec:"avc",width:size,height:size,frameRate:24},fastStart:"in-memory"});
        const enc=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error:e=>{err=e;}});
        enc.configure({codec:"avc1.640034",width:size,height:size,framerate:24,bitrate,latencyMode:"quality"});
        return {async push(canvas,i){
          while(enc.encodeQueueSize>5 && !err)await new Promise(r=>setTimeout(r,5));
          if(err)throw err;
          const f=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/24),duration:41667});
          enc.encode(f,{keyFrame:[0,24,48,64,80,96,112,136,160,184].includes(i)});f.close();
        },async finish(){
          await enc.flush();enc.close();mux.finalize();
          await save(name+".mp4",new Blob([mux.target.buffer]));
        }};
      }
      const first=encoder("clean",9300000),second=encoder("spot",16000000);
      for(let i=0;i<192;i++){
        await render(i);
        blackTie(ctx,c,i,words);
        if([6,26,55,62,96,118,150].includes(i))
          await save(i+".jpg",await new Promise(r=>c.toBlob(r,"image/jpeg",.97)));
        await first.push(c,i);await second.push(spot,i);
      }
      await first.finish();await second.finish();
    },{keys,matrices:JSON.parse(readFileSync(join(dir,"cameras.json"))),words});
    await page.close();
    ff(["-i",join(out,"spot.mp4"),"-i",music,"-c:v","copy","-c:a","aac","-b:a","224k","-movflags","+faststart",join(out,id+".mp4")]);
    ff(["-ss","6.25","-i",join(out,id+".mp4"),"-frames:v","1","-q:v","1",join(out,id+".jpg")]);
    ff(["-i",join(out,"clean.mp4"),"-i",music,"-vf","scale=720:720:flags=lanczos","-c:v","libx264","-threads","2","-crf","17","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-movflags","+faststart",join(out,"preview.mp4")]);
    writeFileSync(join(out,"done"),id);
    console.log(new Date().toISOString(),"Encoded",id);
  }
}finally{await browser.close();server.close();}
