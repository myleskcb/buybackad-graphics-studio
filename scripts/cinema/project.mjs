import {elevation,turnSize,shelfPose} from "../../motion/cinema/orbit.js";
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
import {byId,isTwelve,isThirteen,isFourteen,isFifteen} from "../../motion/cinema/models.js";
const androidBody=id=>/^(pixel-11-pro|galaxy-s26-ultra)-[a-z]+(?:-[a-z]+)?$/.exec(id)?.[1];
const isStandard=id=>byId[id]?.model==="11"||isTwelve(byId[id]?.model)||id.startsWith("iphone-")||isThirteen(byId[id]?.model)||isFourteen(byId[id]?.model)||isFifteen(byId[id]?.model);
const args=process.argv.slice(2);
const finishesById=JSON.parse(readFileSync(new URL("finishes.json",import.meta.url)));
const channels=hex=>Array.from(Buffer.from(hex,"hex"),n=>n/255);
const portable=args[0]==="--portable";
if(portable)args.shift();
const [src,dst,brief,...ids]=args;
const catalogue=JSON.parse(readFileSync(new URL("studio_devices.json",import.meta.url)));
const finishes=new Map(Object.entries(catalogue).flatMap(([body,[,,colors]])=>
  Object.entries(colors).map(([name,hex])=>[body+"-"+name,{body,hex}])));
if(portable && !ids.length)ids.push(...finishes.keys());
if(!ids.length || !ids.every(id=>portable?finishes.has(id):androidBody(id)?brief==="--clean":isStandard(id)?!!byId[id]:/^1[56]-pro(-max)?-(black|white|natural|blue|desert)$/.test(id)||/^17-pro(-max)?-(cosmic-orange|deep-blue|silver)$/.test(id)))
  throw Error("Pass a render root, output folder, private brief JSON and the device IDs.");
const poses=portable?[0,47,48,79,80,111,112,150,191]:[0,13,26,38,47,48,62,79,80,96,111,112,126,150,191];
const cleanOnly= brief==="--clean";
const words=cleanOnly?{}:JSON.parse(readFileSync(brief));
const music=process.env.SCORE || "motion/sounds/cinema/after-hours-8.mp3";
const ff = args=>execFileSync("ffmpeg",["-v","error","-y","-threads","2","-filter_threads","1",...args]);
const server=createServer();
server.listen(0,"127.0.0.1");
await once(server,"listening");
const browser=await chromium.launch({channel:"chrome",args:["--enable-gpu","--use-angle=metal"]});
try {
  for (const id of ids) {
    const glass=["11","12","12-mini","13","13-mini","14","14-plus"].includes(byId[id]?.model);
    const keys=glass?[...poses,118,136,171].sort((a,b)=>a-b):poses;
    const variant=finishes.get(id);
    const profile=finishesById[id];
    // The lit Cycles key and flat rear photo have different white points.
    // Keep the final shot a little below daylight so the moving strip reads.
    const balance=profile?.key ? channels(profile.day).map((v,c)=>
      Math.max(-.14,Math.min(.19,(profile.exposure??.955)*v-channels(profile.key)[c]))) : null;
    const dir=join(src,variant?.body||id), out=join(dst,id);
    const bg=join(src,(androidBody(id)??byId[id].model)+"-background");
    if (existsSync(join(out,"done")) && !process.env.REDO) continue;
    let tries=0;
    while(!keys.every(f=>(portable || existsSync(join(bg,f+".jpg"))) && existsSync(join(dir,String(f).padStart(4,"0")+".jpg")))){
      if(++tries>1200)throw Error("Missing Cycles shots for "+id);
      await delay(2500);
    }
    const data=portable?JSON.parse(readFileSync(join(dir,"camera.json"))):null;
    // The glossy dual-camera models put the microphone in different places.
    // Use the aperture measured on this exact USDZ, in millimetres (x,z,r).
    const geometry=glass ? JSON.parse(readFileSync(join(dir,"profile.json"))) : null;
    const mic=geometry?.mic??null;
    const optics=byId[id]?.model==="11" ?
      [...geometry.lenses.map(([x,,z,r])=>[x,z,r]),geometry.flash] : null;
    if(glass && !(Array.isArray(mic) && mic.length===3 && mic.every(Number.isFinite) && mic[2]>0))
      throw Error("Missing rear microphone on "+id);
    const matrices=data?data.poses:JSON.parse(readFileSync(join(dir,"cameras.json")));
    // Reproject only the viewing camera. Keep both original sampling
    // cameras for visibility, shadows, optical coatings and the studio key.
    const shelf=id.startsWith("17-pro-");
    const views=shelf?matrices.map((original,i)=>{
      if(i<112)return original;
      const {yaw,pitch}=shelfPose(i),rad=Math.PI/180;
      const ca=Math.cos(yaw*rad),sa=Math.sin(yaw*rad),cp=Math.cos(pitch*rad),sp=Math.sin(pitch*rad);
      const f=Math.hypot(original[0],original[4]);
      const center=(id.includes("-max-")?.1634:.150)*.379;
      const z=.585+sp*center;
      return [f*ca,-f*sa*sp,-1.02*sa*cp,-sa*cp,
              f*sa, f*ca*sp, 1.02*ca*cp, ca*cp,
              0,f*cp,-1.02*sp,-sp,0,-f*cp*center,1.02*z-.0606,z];
    }):matrices;
    if(data){
      delete data.poses;
      data.pitch=elevation(data.mac);data.turnSize=turnSize;
      data.neo=variant.body==="book-neo";
      data.cool=/blue|indigo|midnight|purple|silver/.test(id);
      if(!data.mac)data.panel=variant.body.startsWith("tab-pro")?"tab-pro-11-space-black.png":
        variant.body.startsWith("tab-air")?id.replace("-13-","-11-")+".jpg":
        variant.body==="tab-mini"?"tab-mini-purple.png":id+".png";
      if(variant.body.endsWith("-11"))data.panel=id+(id.includes("air")?".jpg":".png");
      data.color=[...Buffer.from(variant.hex,"hex")].map(c=>c/255);
      words.product=data.mac?"MacBooks":"iPads";
    }
    mkdirSync(out,{recursive:true});
    const files=new Map([["/mux.js","motion/vendor/mp4-muxer.min.js"],["/film.js","motion/cinema/black-tie.js"],
     ...["gloock-400","satoshi-700","satoshi-900"].map(f=>["/assets/fonts/"+f+".woff2","assets/fonts/"+f+".woff2"]),
     ["/spin.js","scripts/cinema/turn.js"],["/wallpaper.js","motion/cinema/wallpaper.js"],["/mesh",join(dir,data?"studio.bin":"stage.bin")],...keys.map(f=>["/empty"+f,join(bg,f+".jpg")]),...keys.map(f=>["/"+f,join(dir,String(f).padStart(4,"0")+".jpg")])]);
    if(data?.panel)files.set("/panel",join(src,"..","panels",data.panel));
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
      if(!/^(clean|spot|preview|turn)\.mp4$|^\d+\.jpg$/.test(name))throw Error(name);
      writeFileSync(join(out,name),Buffer.from(b64,"base64"));
    });
    await page.goto("http://127.0.0.1:"+server.address().port);
    await page.evaluate(async({keys,matrices,words,data,cleanOnly,views,shelf,id,balance,glass,mic,optics,matte,standard})=>{
      const {blackTie,loadCinemaFonts}=await import("/film.js");
      if(!cleanOnly)await loadCinemaFonts();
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
      const lighting=data?await import("/spin.js"):null;
      if(data)lighting.prepareMesh(mesh,data);
      const buffer=g.createBuffer();
      g.bindBuffer(g.ARRAY_BUFFER,buffer);
      let count;
      if(data){
        // Each studio vertex has position, normal and a material index.
        count=i=>i<112?data.count:mesh.length/7;
        g.bufferData(g.ARRAY_BUFFER,mesh,g.STATIC_DRAW);
        for(let i=0;i<3;i++){
          g.enableVertexAttribArray(i);
          g.vertexAttribPointer(i,i===2?1:3,g.FLOAT,false,28,12*i);
        }
      }else{
      // Keep the moving camera on the actual device. The sweep is an
      // unoccupied plate so it never projects a second phone at silhouettes.
      // Preserve the floor, dais and contact reflections on the wide shot.
      // Bridge the gap between the imported glass cutout and the grille.
      // Without this backing, a sliver of the deeper USDZ insert shows through
      // at oblique angles (notably the bright green edge on Midnight).
      const segments=64;
      const sorted=new Float32Array(mesh.length+(mic ? segments*9 : 0));
      let phone=0,stage=sorted.length;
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
      if(mic){
        const [x,z,r]=mic.map(mm=>mm*.001);
        let face=0;
        for(let j=0;j<phone;j+=3){
          const dx=sorted[j]-x,dz=sorted[j+2]-z;
          if(dx*dx+dz*dz<r*r)face=Math.min(face,sorted[j+1]);
        }
        if(face>=-.0038)throw Error("Missing grille surface on "+id);
        // Seat the backing just under the top of the microphone, spanning
        // the full opening even on the 14 Plus. Both depth passes use it.
        const y=face+.000045;
        const edge=i=>[x+1.46*r*Math.cos(2*Math.PI*i/segments),y,z+1.46*r*Math.sin(2*Math.PI*i/segments)];
        for(let i=0;i<segments;i++){
          sorted.set([x,y,z,...edge(i),...edge(i+1)],phone);
          phone+=9;
        }
      }
      sorted.copyWithin(phone,stage);
      count=i=>(phone+(i>=112?sorted.length-stage:0))/3;
      g.bufferData(g.ARRAY_BUFFER,sorted,g.STATIC_DRAW);
      g.enableVertexAttribArray(0);
      g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);
      }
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
      const wash=`
        uniform float intensity;
        vec3 studio(vec2 uv) {
          vec2 d=(uv-vec2(.32,.53))*vec2(2.75,3.5);
          return vec3(.033,.024,.019)+intensity*vec3(.56,.35,.174)*exp(-dot(d,d));
        }`;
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
        ${wash}
        void main(){Color=${data?"vec4(studio(uv),1.)":"mix(texture(a,uv),texture(b,uv),u)"};}`);
      const visibility=program(`
        layout(location=0) in vec3 xyz; uniform mat4 C;
        void main(){ gl_Position=C*vec4(xyz,1.0); }
      `,`void main(){}`);
      const view=program(`
        layout(location=0) in vec3 xyz;
        layout(location=2) in float material;
        flat out float kind;
        uniform mat4 C,A,B;
        out vec4 a,b;
        out vec2 yz;
        out vec3 pos;
        void main(){
          vec4 p=vec4(xyz,1.0);
          kind=material;
          pos=xyz*1000.;yz=xyz.yz; a=A*p; b=B*p; gl_Position=C*p;
        }`,`
        in vec4 a,b;
        flat in float kind;
        uniform vec3 tint;
        uniform float settle;
        uniform sampler2D desktop;
        uniform vec4 displayBounds;
        ${wash}
        in vec2 yz;
        in vec3 pos;
        ${data?lighting.finishGLSL:""}
        uniform sampler2D imageA,imageB,emptyA,emptyB;
        uniform vec3 balance;
        uniform highp sampler2D depthA,depthB;
        uniform float u;
        out vec4 Color;
        ${glass?`
        uniform mat4 A,B;
        uniform vec3 mic;
        ${optics?"uniform vec3 optics[3];":""}
        // Read the glass just outside the original metal rim, in both Cycles
        // lighting samples. The four taps remain on the camera island.
        vec3 housing(sampler2D plate,mat4 camera){
          // Homogeneous millimetres, with the same scale for the offsets.
          vec4 center=camera*vec4(mic.x,pos.y,mic.y,1000.);
          vec4 dx=camera[0]*(2.35*mic.z), dz=camera[2]*(2.35*mic.z);
          vec4 taps[4]=vec4[4](center+dx,center-dx,center+dz,center-dz);
          vec3 sum=vec3(0.);
          for(int i=0;i<4;i++)
            sum+=textureLod(plate,.5+.5*taps[i].xy/taps[i].w,0.).rgb;
          return .25*sum;
        }`:""}
        float visible(highp sampler2D depth,vec3 q,float z){
          float observed=texture(depth,q.xy).r;
          float delta=(q.z-observed)*z*z/0.0303;
          vec2 d=min(q.xy,1.0-q.xy);
          // Feather an incoming light sample from the border of its camera
          // frustum. A narrow band leaves a hard moving seam on flat metal.
          float edge=smoothstep(0.,${data?".235":".008"},min(d.x,d.y));
          return edge*(1.0-smoothstep(.00014,.00062,delta));
        }
        void main(){
          if(yz.x>${data?".65":".364"})discard;
          vec3 p=.5+.5*a.xyz/a.w, q=.5+.5*b.xyz/b.w;
          float wa=visible(depthA,p,a.w)*(1.-u);
          float wb=visible(depthB,q,b.w)*u;
          float k=wa+wb>.00001?wb/(wa+wb):u;
          ${data?`if(kind>=0.){
            // Near a disocclusion, ease in whatever sample is unoccluded.
            vec2 dp=min(p.xy,1.-p.xy),dq=min(q.xy,1.-q.xy);
            float sa=smoothstep(0.,.235,min(dp.x,dp.y))*(1.-u);
            float sb=smoothstep(0.,.235,min(dq.x,dq.y))*u;
            float fallback=sa+sb>.00001?sb/(sa+sb):u;
            k=mix(fallback,k,smoothstep(.0,.07,wa+wb));
          }`:""}
          vec3 ca=texture(imageA,p.xy).rgb;
          vec3 cb=texture(imageB,q.xy).rgb;
          // Let the softbox travel across the shelf, but hold a darker
          // optical reflection in the lenses at the end of the move.
          ${shelf?`if(pos.y < -7.5 && pos.z > 90.) k*=1.-.79*settle;`:""}
          ${glass?`
          // Feather depth rejection where the side rail reveals the set.
          // A winner-take-all weight leaves a seam near rounded corners.
          k=mix(u,k,smoothstep(.0,.07,wa+wb));`:""}
          vec3 finalColor=mix(ca,cb,k);
          // The back of the floor, briefly obscured in both samples, must
          // reveal the bare set. Keep the contact shadow and front reflection.
          ${data?`
          if(kind==6.){
            vec2 st=(pos.xz-displayBounds.xy)/displayBounds.zw+.5;
            vec3 panel=texture(desktop,${data.mac?"st":"st.yx"}).rgb;
            finalColor=panel*.94+min(finalColor,vec3(.3))*.06;
          }else if(kind==1. || kind==2.) {
            float l=dot(finalColor,vec3(.2126,.7152,.0722));
            vec3 base=pow(tint/.82,vec3(.96));
            // Keep a black point in the housing and let the specular shoulder
            // carry the edge instead of washing out the entire rear surface.
            ${data.mac?"":"base *= 1.03;"}
            // Retain the Cycles light field but roll off hotspots before
            // applying fine, object-locked grain to aluminium only.
            finalColor*=mix(base,vec3(1.),.27*smoothstep(.84,1.,l));
            finalColor=shoulder(finalColor)+satin(pos)*(kind==1.?1.:.25);
          }else if(kind==3. || kind==9. || kind==10.) {
            finalColor=shoulder(finalColor*(.32+.83*tint));
          }${data.neo?`else if(kind==4.) {
            finalColor*=mix(tint,vec3(1.),.31)/.93;
          }`:""}else if(kind < -1.5) {
            float fade=max(smoothstep(.17,.54,yz.x),1.-smoothstep(.0,.012,wa+wb));
            finalColor=mix(finalColor,studio(gl_FragCoord.xy/2048.),fade);
          }`:`
          ${shelf?`
          if(pos.z>90. && pos.y< -4.3 && pos.y> -6.8){
            // The unibody rolls into the shelf. Keep a broad response on
            // the ramp so the key does not read as a second parallel rim.
            float bevel=smoothstep(4.32,4.9,-pos.y)*(1.-smoothstep(6.12,6.78,-pos.y));
            float hot=smoothstep(.62,.98,dot(finalColor,vec3(.2126,.7152,.0722)));
            finalColor*=1.-.135*hot*bevel;
          }`:""}
          // Model space in millimetres. Stay off the floor, LCD, black
          // optics and specular glints. The same correction follows all poses.
          if(pos.z>0. && pos.y<3. && abs(pos.x)<43.) {
            float level=max(finalColor.r,max(finalColor.g,finalColor.b));
            float body=smoothstep(.055,.20,level)*(1.-smoothstep(.84,1.,level));
            ${/^(11-black|12-(mini-)?black|(13-(mini-)?|14-(plus-)?)midnight)$/.test(id)?`
            // The dark glass sits below the general optics cutoff. Bring
            // up just the rear surface while preserving the black optics.
            // Outermost glass plane measured on each USDZ, excluding the inlay.
            float rear=1.-smoothstep(.005,.020,abs(pos.y+${id.startsWith("11-")?"4.030":id.startsWith("12-")?"3.636":id.startsWith("13-")?"3.825":"3.90"}));
            body=max(body,rear*(1.-smoothstep(.08,.26,level)));
            `:""}
            ${optics?`
            // Keep the glass correction out of the two optical cavities,
            // flash diffuser and mirror inlay, especially on (PRODUCT)RED.
            for(int i=0;i<3;i++){
              float d=distance(pos.xz,optics[i].xy)-optics[i].z;
              body*=smoothstep(-.04,.09,d);
            }
            if(abs(pos.y+4.158)<.002 && abs(pos.x)<9. && abs(pos.z-78.)<10.)body=0.;
            `:""}
            finalColor=clamp(finalColor+balance*body,0.,1.);
            ${glass?`
            // A fine acoustic grille in a shallow, shaded recess. Keep its
            // color tied to the lit housing and fade the weave before aliasing.
            vec2 local=(pos.xz-mic.xy)/mic.z;
            float radius=length(local);
            float footprint=max(length(dFdx(local)),length(dFdy(local)));
            if(radius<1.92 && pos.y < -3.8){
              vec3 base=mix(housing(imageA,A),housing(imageB,B),k);
              float value=max(base.r,max(base.g,base.b));
              base=clamp(base+balance*smoothstep(.055,.20,value)*(1.-smoothstep(.84,1.,value)),0.,1.);
              float weave=cos(45.*local.x)*cos(45.*local.y)*(1.-smoothstep(.025,.065,footprint));
              float shade=.65-.10*local.y-.12*smoothstep(.57,1.,radius)+.055*weave;
              vec3 fabric=base*shade;
              vec3 recess=mix(fabric,base,smoothstep(.89,1.07,radius));
              finalColor=mix(recess,finalColor,smoothstep(1.50,1.92,radius));
            }`:""}
            ${matte?`
            // Preserve the etched sheen lost to plate denoising and compression.
            // Model-space coordinates keep the grain fixed as the camera moves.
            // Back faces sit 3.825–3.867 mm from the origin. The
            // polished inlay sits at 3.921 mm, outside the feather.
            float glass=1.-smoothstep(.027,.065,abs(pos.y+3.845));
            vec2 cell=pos.xz*4.5;
            vec2 f=fract(cell),ij=floor(cell);
            vec4 seed=dot(ij,vec2(37.37,17.71))+vec4(0.,37.37,17.71,55.08);
            vec4 n=fract(sin(seed)*4251.72)-.5;
            float frost=mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y);
            finalColor+=glass*frost*.065;
            `:""}
          }
          if(yz.y < -.01795) {
            vec2 uv=gl_FragCoord.xy/2048.;
            vec3 clean=mix(texture(emptyA,uv).rgb,texture(emptyB,uv).rgb,u);
            float fade=max(smoothstep(.06,.105,yz.x),1.-smoothstep(.0,.04,wa+wb));
            finalColor=mix(finalColor,clean,fade);
          }`}
          Color=vec4(finalColor,1.0);
        }`);
      const loc=(p,name)=>g.getUniformLocation(p,name);
      const set=(p,name,i)=>g.uniformMatrix4fv(loc(p,name),false,matrices[i]);
      g.useProgram(view);
      if(glass)g.uniform3fv(loc(view,"mic"),mic);
      if(optics)g.uniform3fv(loc(view,"optics[0]"),optics.flat());
      if(data)g.uniform3fv(loc(view,"tint"),data.color);
      else if(balance)g.uniform3fv(loc(view,"balance"),balance);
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
        let empty=null;
        if(!data){
        const bg=new Image();bg.src="/empty"+i;
        await bg.decode();
        empty=tex(g.LINEAR);
        g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,bg);
        }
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
        // The shelf shader still needs the previous lighting sample at
        // the final pose. Binding frame 191 twice flashes the lens white.
        const l=shelf && i===191 ? 150 : keys.findLast(k=>k<=i);
        const r=keys.find(k=>k>=i);
        for (const [k,s] of cache)if(k!==l && k!==r){
          g.deleteTexture(s.empty);g.deleteTexture(s.depth);g.deleteTexture(s.color);cache.delete(k);
        }
        const a=await sample(l),b=await sample(r);
        const u=l===r?0:(i-l)/(r-l);
        g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
        g.disable(g.DEPTH_TEST);
        g.useProgram(setPlate);
        if(data)g.uniform1f(loc(setPlate,"intensity"),i>=112?1:.5);
        [a.empty,b.empty].forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);});
        g.uniform1i(loc(setPlate,"a"),0);g.uniform1i(loc(setPlate,"b"),1);
        g.uniform1f(loc(setPlate,"u"),u);
        g.drawArrays(g.TRIANGLES,0,3);
        g.enable(g.DEPTH_TEST);
        g.useProgram(view);
        if(data)g.uniform1f(loc(view,"intensity"),1);
        [a.color,b.color,a.depth,b.depth,a.empty,b.empty].forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);});
        set(view,"A",l);set(view,"B",r);g.uniformMatrix4fv(loc(view,"C"),false,views[i]);
        g.uniform1f(loc(view,"u"),u);
        g.uniform1f(loc(view,"settle"),i>150?1:0);
        g.drawArrays(g.TRIANGLES,0,count(i));
        if(g.getError()!==g.NO_ERROR)throw Error("Failed to draw frame "+i);
      }
      const save=async (name,blob)=>{
        const data=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(",")[1]);r.readAsDataURL(blob);});
        await window.save(name,data);
      };
      let err;
      function encoder(name,bitrate,edge=size) {
        const M=window.Mp4Muxer;
        const mux=new M.Muxer({target:new M.ArrayBufferTarget(),video:{codec:"avc",width:edge,height:edge,frameRate:24},fastStart:"in-memory"});
        const enc=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error:e=>{err=e;}});
        enc.configure({codec:"avc1.640034",width:edge,height:edge,framerate:24,bitrate,latencyMode:"quality"});
        return {async push(canvas,i){
          while(enc.encodeQueueSize>5 && !err)await new Promise(r=>setTimeout(r,5));
          if(err)throw err;
          const f=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/24),duration:41667});
          enc.encode(f,{keyFrame:name==="turn"?i%4===0:[0,24,48,64,80,96,112,136,160,184].includes(i)});f.close();
        },async finish(){
          await enc.flush();enc.close();mux.finalize();
          await save(name+".mp4",new Blob([mux.target.buffer]));
        }};
      }
      const small=canvas();
      small.width=small.height=720;
      const mini=small.getContext("2d",{alpha:false});
      if(glass)mini.imageSmoothingQuality="high";
      if(data){
        const orbit=canvas();
        orbit.width=orbit.height=data.turnSize;
        const source=await lighting.turn({g,program,loc,data,pitch:data.pitch,
          enc:encoder("turn",6400000,data.turnSize),mini:orbit.getContext("2d",{alpha:false})});
        g.useProgram(view);
        g.activeTexture(g.TEXTURE6);
        g.bindTexture(g.TEXTURE_2D,source);
        g.uniform1i(loc(view,"desktop"),6);
        const [x,,z,w,,h]=data.screen;
        g.uniform4f(loc(view,"displayBounds"),x,z,w,h);
        g.viewport(0,0,size,size);
      }
      const preview=(data||standard||cleanOnly)?encoder("preview",glass?3200000:2550000,720):null;
      const first=encoder("clean",glass?12700000:9300000),second=cleanOnly?null:encoder("spot",16000000);
      for(let i=0;i<192;i++){
        await render(i);
        if(second)blackTie(ctx,c,i,words);
        if(preview){
          mini.drawImage(c,0,0,720,720);
          await preview.push(small,i);
        }
        if((data?[26,62,96,150]:[6,26,55,62,96,118,150]).includes(i))
          await save(i+".jpg",await new Promise(r=>c.toBlob(r,"image/jpeg",.97)));
        await first.push(c,i);await second?.push(spot,i);
      }
      await first.finish();await second?.finish();await preview?.finish();
    },{keys,matrices,words,data,cleanOnly,views,shelf,id,balance,glass,mic,optics,matte:isFifteen(byId[id]?.model),standard:isStandard(id)});
    await page.close();
    if(cleanOnly){
      renameSync(join(out,"preview.mp4"),join(out,"small.mp4"));
      writeFileSync(join(out,"done"),id);
      continue;
    }
    ff(["-i",join(out,"spot.mp4"),"-i",music,"-c:v","copy","-c:a","aac","-b:a","224k","-movflags","+faststart",join(out,id+".mp4")]);
    ff(["-ss","6.25","-i",join(out,id+".mp4"),"-frames:v","1","-q:v","1",join(out,id+".jpg")]);
    if(data||isStandard(id)) {
      renameSync(join(out,"preview.mp4"),join(out,"small.mp4"));
      ff(["-i",join(out,"small.mp4"),"-i",music,"-c:v","copy","-c:a","aac","-b:a","160k","-movflags","+faststart",join(out,"preview.mp4")]);
    }else ff(["-i",join(out,"clean.mp4"),"-i",music,"-vf","scale=720:720:flags=lanczos","-c:v","libx264","-threads","2","-crf","17","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-movflags","+faststart",join(out,"preview.mp4")]);
    writeFileSync(join(out,"done"),id);
    console.log(new Date().toISOString(),"Encoded",id);
  }
}finally{await browser.close();server.close();}
