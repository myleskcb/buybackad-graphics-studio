// Bake the same Blender meshes as Studio.html. The public clients get
// transparent renders, never a mesh, source artwork or a WebGL dependency.
import {chromium} from 'playwright';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
const root=resolve(process.argv[2]),work=join(root,"work");
const {build}=createRequire(join(work,"package.json"))("esbuild");
const data=JSON.parse(fs.readFileSync(join(work,"geometry.json")));
const lib=fs.readFileSync(new URL("review.mjs",import.meta.url),"utf8");
const code="import {drawAndroidPanel} from "+JSON.stringify(fileURLToPath(new URL("../../../motion/cinema/android.js",import.meta.url)))+";\n"+lib.slice(0,lib.indexOf('function look(view)'))+`
stand.visible=false;
bottomFill.visible=false;
renderer.setPixelRatio(1);
window.choose=async (key,shade)=>{
 current=key;
 group=await make(key);
 phone.clear();phone.add(group);
 tint(shade);
 for(const o of group.children){
   const m=o.material,n=o.userData.mat;
   if(n==='Sleeping OLED'){
     const tex=document.createElement('canvas');tex.width=1024;tex.height=2112;
     drawAndroidPanel(tex.getContext('2d'),key+'-'+shade);
     const [w,h]=models[key].size, v=o.geometry.attributes.position;
     const uv=new Float32Array(v.count*2);
     for(let j=0;j<v.count;j++){uv[2*j]=.5-v.getX(j)/(w-3.3);uv[2*j+1]=.5+v.getY(j)/(h-3.3)}
     o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
     m.emissiveMap?.dispose();m.emissiveMap=new T.CanvasTexture(tex);
     m.emissiveMap.colorSpace=T.SRGBColorSpace;m.emissive.set(0xffffff);m.toneMapped=false;m.needsUpdate=true;
   }
   if(n==='Blackened steel') {m.envMapIntensity=.88;m.metalness=.62;m.specularIntensity=.86}
   if(n==='Optical coating') {m.envMapIntensity=1.45;m.color.multiplyScalar(1.65)}
   if(n==='Lens cover'){m.opacity=.056}
   if(n==='Satin rear glass'){m.clearcoat=.042;}
 }
};
const dst=document.createElement('canvas'),ctx=dst.getContext('2d',{willReadFrequently:true});
window.bake=(index,large)=>{
 const h=large?2240:1152,w=large?1216:624;
 const superSample=large?1.25:1.5;
 if(canvas.width!==w*superSample)renderer.setSize(w*superSample,h*superSample,false);
 const length=models[current].size[1],d=length*4.86;
 camera.aspect=w/h;camera.fov=2*Math.atan(length*.54/d)*180/Math.PI;
 camera.updateProjectionMatrix();
 phone.rotation.y=(60-index)*Math.PI/60;
 camera.position.set(0,large&&index!==0?d*.036:0,d);
 camera.lookAt(0,0,0);
 renderer.render(scene,camera);
 dst.width=w;dst.height=h;ctx.imageSmoothingQuality='high';
 ctx.drawImage(canvas,0,0,w,h);
 if(large){
   const pixels=ctx.getImageData(0,0,w,h);
   let l=w,t=h,r=0,b=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels.data[(y*w+x)*4+3]>12){
     l=Math.min(x,l);t=Math.min(y,t);r=Math.max(r,x);b=Math.max(b,y);
   }
   if(Math.min(l,t,w-r,h-b)<4)throw Error('Clipped '+current);
   const img=ctx.getImageData(l-3,t-3,r-l+7,b-t+7);
   dst.width=img.width;dst.height=img.height;ctx.putImageData(img,0,0);
 }
 return dst.toDataURL("image/webp",large?.975:.92).split(',')[1];
};`;
const bundle=(await build({stdin:{contents:code,resolveDir:work},nodePaths:[join(work,'node_modules')],bundle:true,write:false})).outputFiles[0].text;
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']});
try{
 const p=await b.newPage();
 await p.setContent('<canvas id="viewer"></canvas><div id="finish"></div><img id="photo">');
 await p.evaluate(d=>{window.PRODUCTS=d;window.PHOTOS={}},data);
 await p.addScriptTag({content:bundle});
 for(const [key,model] of Object.entries(data))for(const shade of Object.keys(model.variants)){
   const id=key+'-'+shade,dir=join(root,'angles',id);
   fs.mkdirSync(dir,{recursive:true});
   await p.evaluate(async ([k,c])=>window.choose(k,c),[key,shade]);
   const save=async (idx,file,large)=> {
     if(fs.existsSync(file)&&!process.env.REDO)return;
     const base=await p.evaluate(([n,l])=>window.bake(n,l),[idx,large]);
     fs.writeFileSync(file,Buffer.from(base,'base64'));
   };
   await save(55,join(dir,'back.webp'),true);
   if(shade===Object.keys(model.variants)[0])await save(0,join(dir,'front.webp'),true);
   if(!process.argv.includes('--stills'))for(let i=0;i<120;i++)await save(i,join(dir,String(i).padStart(3,'0')+'.webp'),false);
   console.log(id,'ready');
 }
}finally{await b.close()}
