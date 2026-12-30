import * as T from "three";
import {RectAreaLightUniformsLib} from "three/addons/lights/RectAreaLightUniformsLib.js";
import {Reflector} from "three/addons/objects/Reflector.js";
const $=s=>document.getElementById(s), models=window.PRODUCTS;
const names=k=>k.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ');
const canvas=$('viewer'), stage=$('stage');
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.04;
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,28,1360);
const phone=new T.Group();scene.add(phone);
RectAreaLightUniformsLib.init();
const light=(x,y,z,w,h,n,c)=>{
  const o=new T.RectAreaLight(c,n,w,h);
  o.position.set(x,y,z);o.lookAt(0,10,0);scene.add(o);
};
light(-182,74,212,118,338,3.8,0xfff9f4);
light(194,68,160,83,415,2.3,0xddeaff);
light(-145,44,-120,56,293,6.2,0xffdca7);
light(149,78,-137,42,244,5.9,0xe3ecff);
light(0,215,41,228,64,2.3,0xffffff);
const bottomFill=new T.RectAreaLight(0xfff8f1,4.2,228,126);
bottomFill.position.set(13,-260,18);
bottomFill.lookAt(0,-78,0);
scene.add(bottomFill);
scene.add(new T.HemisphereLight(0xfffaf2,0x856444,.52));
// Studio cards for the curved polished edges, with no light painted onto a device.
const env=new T.Scene();env.background=new T.Color(.025,.021,.018);
for(const [x,y,z,w,h,n] of [[-165,30,75,40,260,2.6],[170,42,78,38,290,2.1],[0,175,-32,212,65,1.6],[-54,25,-197,24,340,3.2],[65,5,193,40,340,.37]]){
 const card=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(n,n*.97,n*.91)}));
 card.position.set(x,y,z);card.lookAt(0,0,0);env.add(card);
}
const pm=new T.PMREMGenerator(renderer);
scene.environment=pm.fromScene(env,.025,1,700).texture;
pm.dispose();
const stand=new T.Group();scene.add(stand);
for(const [r,y,h,color] of [[74,-9,17.9,0x141316],[74.04,-8,.62,0xc59760]]){
 const o=new T.Mesh(new T.CylinderGeometry(r,r,h,160),new T.MeshStandardMaterial({color,roughness:.19,metalness:.85}));o.position.y=y;stand.add(o);
}
const mirror=new Reflector(new T.CircleGeometry(73.9,160),{color:0x696765,textureWidth:768,textureHeight:768,clipBias:.003});
mirror.rotation.x=-Math.PI/2;stand.add(mirror);
const groupCache={};
async function make(key){
 if(groupCache[key])return groupCache[key];
 const item=models[key],g=new T.Group();
 const raw=Uint8Array.from(atob(item.mesh),c=>c.charCodeAt(0));
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'));
 const verts=new Int16Array(await new Response(stream).arrayBuffer());
 let idx=0;
 for(const [name,mat,count] of item.pieces){
  const geo=new T.BufferGeometry(),pos=new Float32Array(count*3),norm=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    for(let j=0;j<3;j++)pos[i*3+j]=verts[idx++]/380;
    for(let j=0;j<3;j++)norm[i*3+j]=verts[idx++]/32760;
  }
  geo.setAttribute("position",new T.BufferAttribute(pos,3));
  geo.setAttribute("normal",new T.BufferAttribute(norm,3));
  const m=new T.MeshPhysicalMaterial(), obj=new T.Mesh(geo,m);
  obj.name=name;obj.userData.mat=mat;
  if(mat==='Satin rear glass'){
   const colors=new Float32Array(count*3);geo.setAttribute("color",new T.BufferAttribute(colors,3));
   m.vertexColors=true;
  }
  g.add(obj);
 }
 if(idx!==verts.length)throw Error("Incomplete object");
 groupCache[key]=g;
 return g;
}
let current,group,drag=null,mode='Studio',spin=false,yaw=-.36,tilt=.09,zoom=1,renderNeeded=true;
let target=[0,-13,0],distance=495;
function tint(color){
 const choice=models[current].variants[color], [base,,,top]=choice.colors;
 const low=new T.Color('#'+base),high=new T.Color('#'+top);
 for(const obj of group.children){
  const n=obj.userData.mat,m=obj.material;
  const [c,r,metal]=choice.materials[n]||choice.materials['Satin aluminum'];
  m.color.setRGB(...c);m.metalness=metal;m.roughness=r;m.envMapIntensity=1;
  if(n==='Lens cover'){
    m.transparent=true;m.opacity=.086;m.roughness=.11;m.depthWrite=false;m.side=T.FrontSide;
  }else if(n==='Satin rear glass'){
    m.color.set(0xffffff);
    const {position,color}=obj.geometry.attributes;
    for(let j=0;j<position.count;j++){
      const c=low.clone().lerp(high,T.MathUtils.clamp(.5+position.getY(j)/models[current].size[1],0,1));
      color.setXYZ(j,c.r,c.g,c.b);
    }
    color.needsUpdate=true;m.clearcoat=.09;m.clearcoatRoughness=.34;
  }else if(n==='Metallic inlay'){
    m.side=T.DoubleSide;m.metalness=.32;
  }else if(n==='Blackened steel'||n==='Deep optical trap'||n==='Aperture'||n==='Bar ceramic'){
    m.specularIntensity=.16;m.envMapIntensity=.22;
  }
  m.needsUpdate=true;
 }
 $('finish').textContent=names(color);
 document.querySelectorAll('#finishes button').forEach(o=>o.setAttribute('aria-pressed',o.dataset.key===color));
 $('photo').src=window.PHOTOS[current+'-'+color];
 renderNeeded=true;
}
function look(view){
 mode=view;spin=false;$('spin').textContent='Auto turn';zoom=1;
 const p=current.startsWith('pixel'),size=models[current].size;
 [yaw,tilt,distance,target]=({
  'Studio':[-.36,.102,490,[0,-11,0]],'Camera':[p?-.19:-.34,.09,p?233:211,p?[0,51,7]:[-15,49,6]],
  'Ports':[.12,-1.31,216,[0,-size[1]/2+3,0]],
  'Buttons':[-1.30,.145,204,[-size[0]/2,p?13:24,0]],'Back':[0,.02,450,[0,-2,0]],'Front':[Math.PI,.045,450,[0,-2,0]]
 })[view]||[-.36,.102,490,[0,-11,0]];
 stand.visible=view!=='Ports';bottomFill.visible=view==='Ports';
 $('less').disabled=$('more').disabled=view==='Cycles';
 $('photo').hidden=view!=='Cycles';canvas.hidden=view==='Cycles';
 document.querySelectorAll('#views button').forEach(o=>o.setAttribute('aria-pressed',o.textContent===view));
 renderNeeded=true;
}
async function switchModel(key){
 const entry=models[key];group=await make(key);current=key;
 phone.clear();phone.add(group);
 stand.position.y=-entry.size[1]/2;
 $('title').textContent=entry.name;
 $('detail').textContent=entry.size.join(' × ')+' mm';
 document.querySelectorAll('#devices button').forEach(o=>o.setAttribute('aria-pressed',o.dataset.key===key));
 $('finishes').replaceChildren();
 for(const [k,v] of Object.entries(entry.variants)){
   const b=document.createElement('button');b.dataset.key=k;b.title=names(k);b.setAttribute('aria-label',names(k));
   b.style.setProperty('--paint','#'+v.colors[0]);b.onclick=()=>tint(k);$('finishes').append(b);
 }
 tint(Object.keys(entry.variants)[0]);look('Studio');
}
for(const [k,v] of Object.entries(models)){
 const b=document.createElement('button');b.textContent=v.name;b.dataset.key=k;b.onclick=()=>switchModel(k);$('devices').append(b);
}
for(const b of document.querySelectorAll('#views button'))b.onclick=()=>look(b.textContent);
$('spin').onclick=()=>{if(mode!=='Studio')look('Studio');spin=!spin;$('spin').textContent=spin?'Pause':'Auto turn';renderNeeded=true};
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,tilt];spin=false;$('spin').textContent='Auto turn';canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.012;tilt=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.005,mode==='Ports'?-1.52:-.68,1.14);renderNeeded=true};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
function closer(k){zoom=T.MathUtils.clamp(zoom*k,.7,2.55);renderNeeded=true}
$('more').onclick=()=>closer(1.18);$('less').onclick=()=>closer(1/1.18);
canvas.onwheel=e=>{e.preventDefault();closer(Math.exp(-e.deltaY*.0009))};
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight;
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderNeeded=true;
}
new ResizeObserver(resize).observe(stage);resize();
let prev=performance.now();
function paint(t){
 const dt=Math.min(.06,(t-prev)/1000);prev=t;requestAnimationFrame(paint);
 if(!group||mode==='Cycles'||(!renderNeeded&&!spin))return;
 if(spin)yaw-=dt*.52;
 const d=distance/(zoom*Math.min(1,Math.max(.77,camera.aspect)));
 camera.position.set(target[0]+d*Math.sin(yaw)*Math.cos(tilt),target[1]+d*Math.sin(tilt),target[2]+d*Math.cos(yaw)*Math.cos(tilt));
 camera.lookAt(...target);renderer.render(scene,camera);renderNeeded=false;
}
switchModel(Object.keys(models)[0]).then(()=>{paint(performance.now());document.body.dataset.ready='ok'});
