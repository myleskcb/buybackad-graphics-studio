// Only the finished views travel to the maker. Dimensions are in millimetres.
export const android = {
  "pixel-11-pro":{name:"Pixel 11 Pro",family:"pixel",prefix:"pix-11-pro",dims:[71.9,152.7,8.4,68.6,149.4,10.8,9.15],
    colors:{canyon:"#ec765d",olive:"#707257",fog:"#d5e1da",obsidian:"#242628"}},
  "galaxy-s26-ultra":{name:"Galaxy S26 Ultra",family:"galaxy",prefix:"sam-s26-ultra",dims:[78.1,163.6,7.9,74.8,160.3,6.65,5],
    colors:{"cobalt-violet":"#605f88","sky-blue":"#c1d1e4",black:"#22232a",white:"#e6e7eb","silver-shadow":"#949698","pink-gold":"#e7cebf"}}
};
export const androidModel = id=>Object.keys(android).find(k=>id===k||(typeof id==="string" && id.startsWith(k+"-")));
export const androidIds = Object.entries(android).flatMap(([key,m])=>Object.keys(m.colors).map(c=>key+"-"+c));
export const androidPhotos = {};
for(const [key,m] of Object.entries(android)){
  for(const c in m.colors)androidPhotos[m.prefix+"-back-"+c]=key+"-"+c;
  androidPhotos[m.prefix+"-front"]=key+"-"+Object.keys(m.colors)[0];
}
// These saved picture slots predate the retail color names.
export const legacyPhotos={
  "pix-11-pro-back-moonstone":"pix-11-pro-back-fog",
  "pix-11-pro-back-porcelain":"pix-11-pro-back-fog",
  "sam-s26-ultra-back-violet":"sam-s26-ultra-back-cobalt-violet",
  "sam-s26-ultra-back-titanium":"sam-s26-ultra-back-silver-shadow"
};
export function androidForPicture(file){
  if(typeof file!=="string")return;
  const slug=file.replace(/^sub-/,"").split("@")[0];
  return androidPhotos[legacyPhotos[slug]||slug];
}
export const angleURL=(id,index)=>new URL("./angles/"+id+"/"+String(index).padStart(3,"0")+".webp",import.meta.url).href;

// Original studio artwork. Use the same panel for the 3D texture, custom
// screen logos and the front closing shot. These are not OS screenshots.
export function drawAndroidPanel(ctx,id){
  const key=androidModel(id),tint=android[key].colors[id.slice(key.length+1)];
  const {width,height}=ctx.canvas;
  ctx.save();ctx.scale(width/1000,height/2100);
  function ramp(x,y,u,v,colors){
    const g=ctx.createLinearGradient(x,y,u,v);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  }
  const pixel=key==="pixel-11-pro";
  const deep=pixel?"#170e25":"#080b28",sky=pixel?"#723749":"#353585";
  ctx.fillStyle=ramp(0,50,930,2010,[deep,tint,sky,deep]);ctx.fillRect(0,0,1000,2100);
  for(let i=0;i<5;i++){
    ctx.save();ctx.beginPath();
    if(pixel){
      ctx.translate(525+Math.sin(i*1.95)*240,210+i*454);
      ctx.rotate(-.75+i*.38);
      ctx.ellipse(0,0,906,497,0,0,Math.PI*2);
    }else{
      ctx.translate(620,605+i*357);ctx.rotate(-.6);
      ctx.moveTo(-1800,125);ctx.bezierCurveTo(35,-705,190,-70,1570,-238);ctx.lineTo(1500,1450);ctx.lineTo(-1800,1450);ctx.closePath();
    }
    ctx.fillStyle=ramp(-285,pixel?-456:-281,330,490,
      i%2?[tint,"#ffeef9",tint,sky,deep]:["#f6eaff",tint,sky,deep,tint]);
    ctx.shadowBlur=width*.08;ctx.shadowColor="#05031588";ctx.fill();ctx.restore();
  }
  ctx.restore();
}

// The normal maker uses a short arc around the requested face. The 360°
// inspector reads single views on demand. Never decode a full turn per ad.
const arcs=new Map();
export async function loadAndroidArc(slug){
  const id=androidForPicture(slug);
  if(!id)return;
  const front=slug.split("@")[0].endsWith("-front");
  const key=id+(front?":front":":back");
  if(arcs.has(key)){
    const entry=arcs.get(key);
    arcs.delete(key);arcs.set(key,entry);
    return entry.ready;
  }
  while(arcs.size>=3)arcs.delete(arcs.keys().next().value);
  const entry={};
  arcs.set(key,entry);
  entry.ready=Promise.all(Array.from({length:16},async (_,j)=>{
    const img=new Image();
    img.src=angleURL(id,((front?0:60)+j-13+120)%120);
    await img.decode();
    return img;
  })).then(frames=>{entry.frames=frames;}).catch(()=>{
    // A cached high-resolution product view still works offline.
    if(arcs.get(key)===entry)arcs.delete(key);
  });
  return entry.ready;
}

export function drawAndroid(ctx,q,t,h){
  const slug=q.meta?.id,id=androidForPicture(slug);
  if(!id)return false;
  const front=slug.split("@")[0].endsWith("-front");
  const views=arcs.get(id+(front?":front":":back"))?.frames;
  if(!views)return false;
  const angle=-10-14*Math.cos(1.82*t)-15*Math.max(0,1-t/1.15)**2;
  const n=13+angle/3,j=Math.floor(n),k=n-j;
  const H=h*1.068,W=H*624/1152;
  // Interpolate the projected width between adjacent 3° views to keep
  // the silhouette moving smoothly even near the edge of the arc.
  const m=android[androidModel(id)],scale=m.dims[2]/m.dims[0];
  const span=deg=>Math.cos(deg*Math.PI/180)+scale*Math.abs(Math.sin(deg*Math.PI/180));
  const paint=i=>{
    const w=W*span(angle)/span((i-13)*3);
    ctx.drawImage(views[i],-w/2,-H/2,w,H);
  };
  ctx.save();
  ctx.imageSmoothingQuality="high";
  paint(j);
  if(k>.001){
    ctx.shadowColor="transparent";
    ctx.globalAlpha*=k;
    paint(j+1);
  }
  ctx.restore();
  return true;
}
