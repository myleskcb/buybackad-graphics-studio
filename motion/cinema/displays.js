import {android,androidModel,drawAndroidPanel} from "./android.js";
import {framing} from "./framing.js";
import {wallpaper} from "./wallpaper.js";
import {elevation,shelfPose} from "./orbit.js";
// Crops are active display areas in our own complete on-device renders.
// No source models, standalone Apple wallpaper downloads or shop details.
import {isThirteen, isFourteen, isFifteen, captured, catalogId, byId, family, swatch, finishTitle, models} from "./models.js";

const faces = {
  ...Object.fromEntries(Object.entries(android).map(([key,m])=>[key,m.dims])),
  // Enclosure W, H, D, lit W, H, corner radius and screen radius (mm).
  "tab-air-11":[178.52,247.64,6.123,158.44,227.56,12,4.6],
  "tab-pro-11":[177.5,249.7,5.3,160.13,232.38,11.9,5.8],
  "tab-air-13":[214.93,281.38,6.1,196.55,262.94,12,5.5],
  "tab-pro-13":[215.45,281.2,5.1,198.07,263.46,12,6.5],
  "tab-mini":[134.61,195.72,6.3,115.94,176.64,11,5],
  "tab-a16":[179.39,248.78,7,157.34,226.34,12,5],
  "11":[75.7,150.9,8.3,65.384,140.576,12.5,7.5],
  "12-mini":[64.2,131.5,7.4,57.6,124.9,10,7.5],
  "12":[71.5,146.7,7.4,64.5,139.7,11,8.4],
  "12-pro":[71.5,146.7,7.4,64.5,139.7,11,8.4],
  "12-pro-max":[78.1,160.8,7.4,71,153.7,12,9],
  "13-mini":[64.2,131.5,7.65,57.66,124.96,10,7.5],
  "13":[71.5,146.7,7.65,64.56,139.76,11,8.4],
  "13-pro":[71.5,146.7,7.65,64.5,139.7,11,8.4],
  "13-pro-max":[78.1,160.8,7.65,71,153.7,12,9],
  "14":[71.5,146.7,7.8,64.55,139.76,11,8.4],
  "14-plus":[78.1,160.8,7.8,71.15,153.83,12,9],
  "14-pro":[71.5,147.5,7.85,64.9,140.9,11,8.4],
  "15":[71.6,147.6,7.8,65.04,141.06,12.35,9.6],
  "15-plus":[77.8,160.9,7.8,71.26,154.36,13.35,10.25],
  "16e":[71.5,146.7,7.8,64.5,139.7,11,8.4],
  "17e":[71.5,146.7,7.8,64.5,139.7,11,8.4],
  "18-pro":[71.9,150,8.75,66.62,144.72,12.5,9.9],
  "18-pro-max":[78,163.4,8.75,72.72,158.12,12.5,9.9],
  "14-pro-max":[77.6,160.7,7.85,71.4,154.6,12,10],
  "15-pro":[70.6,146.6,8.25,65,141,11.8,9.1],
  "15-pro-max":[76.7,159.9,8.25,71.2,154.4,12.8,10.2],
  "iphone-16":[71.6,147.6,7.8,65.05,141.05,12.35,9.6],
  "iphone-16-plus":[77.8,160.9,7.8,71.25,154.35,13.35,10.25],
  "16-pro":[71.5,149.6,8.25,66.8,144.9,12.45,10.1],
  "16-pro-max":[77.6,163,8.25,72.8,158.2,13,10.6],
  "iphone-17":[71.5,149.6,7.95,66.62,144.72,12.4,10],
  "iphone-air":[74.7,156.2,5.64,69.54,151.04,12.5,10],
  "17-pro":[71.9,150,8.75,66.62,144.72,12.5,9.9],
  "17-pro-max":[78,163.4,8.75,72.72,158.12,12.5,9.9]
};
// Each open lid has a different rise and depth. The deck bounds below
// include the hinge. These are measured on the meshes in portable.py.
const lids={
  "book-neo":[296.82,196.20,121.113,105.588,278.20,163.726,59.823,123.228,101.739],
  "book-air-13":[303.6,204.96,121.36,109.82,289.81,177.48,64.63,123.77,106.44],
  "book-air-15":[341.23,226.05,136.05,120.43,327.39,198.46,72.16,138.54,117.11],
  "book-pro-14":[312.03,212.21,126.9,115,301.05,184.26,67.15,129.49,110.63],
  "book-pro-16":[356.07,237.87,144.69,128.12,345.04,209.35,76.09,147.5,123.67]
};

// Front edge, hinge, deck height, keyboard Y and Z, notch depth (mm).
const decks={
  "book-neo":[-123.72,83.26,10.5,13.734,9.729,0],
  "book-air-13":[-132.59,82.4,11,12.73,8.677,7.18],
  "book-air-15":[-143.56,94.1,11,14.318,8.823,7.17],
  "book-pro-14":[-135.85,85.35,15,11.594,12.232,6.01],
  "book-pro-16":[-148.85,99.95,16,16.87,13.267,7.91]
};

export const macWalls=[
  ["mac-tahoe","Tahoe · Lake"],["mac-sonoma","Sonoma"],
  ...["sky-blue","midnight","starlight","silver"].map(c=>["book-air-13-"+c,"Air · "+finishTitle(c,"book-air-13")]),
  ["book-pro-16-space-black","Pro · Black"],["book-pro-14-space-black","Pro · Light bars"],
  ...["blush","indigo","silver","citrus"].map(c=>["book-neo-"+c,"Neo · "+finishTitle(c,"book-neo")]),
  ["mac-imac-blue","iMac · Blue"],["mac-imac-orange","iMac · Orange"]
];
const wideSource=key=>key.startsWith("book-")||key.startsWith("mac-");
export const choices=[
  ["From the device",[["native","Match this device"]]],
  ["Studio screens",Object.entries(android).flatMap(([model,m])=>
    Object.keys(m.colors).map(c=>[model+"-"+c,m.name+" · "+finishTitle(c,model)]))],
  ["iPadOS",[
    ...["blue","purple","starlight","space-gray"].map(c=>["tab-air-11-"+c,"Air · "+finishTitle(c,"tab-air-11")]),
    ["tab-pro-11-space-black","Pro · Spectrum"],["tab-mini-purple","mini · Purple"],
    ...["blue","pink","yellow","silver"].map(c=>["tab-a16-"+c,"iPad · "+finishTitle(c,"tab-a16")])
  ]],
  ["iOS",[
    ...models["11"].map(c=>["11-"+c,"11 · "+finishTitle(c,"11")]),
    ...models["13"].map(c=>["13-"+c,"13 · "+finishTitle(c,"13")]),
    ...models["14"].map(c=>["14-"+c,"14 · "+finishTitle(c,"14")]),
    ...models["15"].map(c=>["15-"+c,"15 · "+finishTitle(c,"15")]),
    ...models["iphone-16"].map(c=>["iphone-16-"+c,"16 · "+finishTitle(c,"iphone-16")]),
    ...models["iphone-17"].map(c=>["iphone-17-"+c,"17 · "+finishTitle(c,"iphone-17")]),
    ...models["iphone-air"].map(c=>["iphone-air-"+c,"Air · "+finishTitle(c,"iphone-air")]),
    ...["cosmic-orange","deep-blue","silver"].map(c=>["17-pro-"+c,"17 Pro · "+finishTitle(c,"17-pro")]),
    ...["black","natural","blue","white"].map(c=>["15-pro-"+c,"15 Pro · "+finishTitle(c).split(" ")[0]]),
    ...["black","natural","desert","white"].map(c=>["16-pro-"+c,"16 Pro · "+finishTitle(c).split(" ")[0]]),
    ["14-pro-max-gold","14 Pro Max · Gold"]
  ]],
  ["macOS",macWalls],
  ["Studio",[["ribbons","Solstice · Dusk"],["eclipse","Solstice · Glacier"],["off","Display off"]]]
];
export const sets=[["amber","Black tie"],["ice","Moonlight"],["rose","Rose"],["graphite","Graphite"]];
export function matching(id){
  const {model,color}=byId[id];
  if(model.startsWith("17-pro"))return "17-pro-"+color;
  if(model.startsWith("book-pro"))return id==="book-pro-14-space-black"?id:"book-pro-16-space-black";
  if(id==="book-air-15-sky-blue")return "book-air-13-sky-blue";
  if(model.startsWith("tab-pro"))return "tab-pro-11-space-black";
  if(model.startsWith("tab-air"))return "tab-air-11-"+color;
  if(model==="tab-mini")return "tab-mini-purple";
  return id;
}
export function sourceURL(key){
  return wideSource(key)||byId[key]?.model==="11"||isThirteen(byId[key]?.model)||isFourteen(byId[key]?.model)||isFifteen(byId[key]?.model)||key.startsWith("tab-")||key.startsWith("iphone-")||key.startsWith("17-pro-")?"faces/"+key+".webp":"../turn3d/"+key+"/000.webp";
}
export function loadImage(src){
  const im=new Image();
  im.src=src;
  return im.decode().then(()=>im);
}
const getDefault=key=>loadImage(new URL(key==="onyx"?"faces/onyx.webp":sourceURL(key),import.meta.url).href);
function drawScreen(ctx,key,image,logo){
  const {width:w,height:h}=ctx.canvas;
  if(key!=="overlay"){ctx.fillStyle="#040509";ctx.fillRect(0,0,w,h);}
  if(androidModel(key))drawAndroidPanel(ctx,key);
  else if(image && wideSource(key)){
    // Full computer photographed normal to the glass in mac_faces.py.
    // Crop to cover, so landscape art can also travel to a portrait device.
    const ratio=278.202/Math.hypot(163.726,59.823);
    const width=image.width*.88*.994;
    const sw=Math.min(width,width/ratio*w/h),sh=sw*h/w;
    ctx.drawImage(image,(image.width-sw)/2,image.height*.38-sh/2,sw,sh,0,0,w,h);
  }else if(image){
    const v=faces[byId[key].model];
    const tablet=key.startsWith("tab-");
    // The 2021 and 2022 USDZ files include invisible bounds and an offset origin.
    // These are the measured body heights and centres of the 2560px plates.
    const model=byId[key].model, blue=byId[key].color==="blue";
    const green=byId[key].color==="green";
    const [size,cy]=model==="11"?[.8,.5]:model==="13"?[green?.8910:.8902,.50293]:
      model==="13-mini"?[green?.8875:.88633,green?.50469:.50488]:
      model==="14"?[blue?.8965:.8941,.5029]:
      model==="14-plus"?[blue?.9035:.9004,.5014]:
      [tablet?.97:isFifteen(model)?.962:(framing[key]?.fill??.962),.5];
    const dx=tablet?size*v[3]/v[0]:size*v[3]/v[1]*image.height/image.width;
    const dy=size*v[4]/v[1];
    // Map the two dimensional panel onto the display. Phone designs
    // need an extra crop when they travel to the wider tablet.
    let sw=image.width*dx*.992,sh=image.height*dy*.992;
    const ratio=v[3]/v[4];
    if(ratio<w/h*.82)sh*=ratio*h/w;
    if(ratio>w/h*1.22)sw*=w/h/ratio;
    ctx.drawImage(image,(image.width-sw)/2,image.height*cy-sh/2,sw,sh,0,0,w,h);
  }else if(key!=="off"&&key!=="overlay"){
    wallpaper(ctx,key==="eclipse");
  }
  if(logo){
    const scale=Math.min(w*.57/logo.width,h*.35/logo.height);
    const x=logo.width*scale,y=logo.height*scale;
    ctx.save();ctx.shadowColor="#06050488";ctx.shadowBlur=w*.018;
    ctx.drawImage(logo,(w-x)*.5,(h-y)*.5,x,y);ctx.restore();
  }
}

export async function prepareLook(id,opts={},loader=getDefault){
  const {model,color}=byId[id],lid=lids[model];
  const dims=faces[model] || [lid[0],lid[1],5,lid[4],lid[5],8,5];
  const native=matching(id);
  const key=opts.wall==="native"||!opts.wall?native:opts.wall;
  const device=family(id);
  // Keep the baked studio wallpaper under a custom mark.
  const overlay=!!lid&&key==="ribbons"&&!!opts.logo;
  const replace=!!opts.logo||(lid?key!=="ribbons":key!==native);
  // Native phone turns and the new iPad turns already include the panel.
  const needPanel=replace || opts.front;
  const [image,onyx]=await Promise.all([
    needPanel && !androidModel(key) && (byId[key]||wideSource(key))?loader(key):null,opts.front&&!lid?loader("onyx"):null
  ]);
  const panel=document.createElement("canvas");
  const ratio=dims[3]/(lid?Math.hypot(lid[5],lid[6]):dims[4]);
  panel.width=needPanel?Math.round(1700*Math.min(1,ratio)):1;
  panel.height=needPanel?Math.round(1700*Math.min(1,1/ratio)):1;
  if(needPanel) drawScreen(panel.getContext("2d",{alpha:overlay}),overlay?"overlay":key,image,opts.logo);
  const tint=swatch(model,color).slice(1).match(/../g).map(n=>parseInt(n,16)/255);
  // Keep the original iPhone inlay even when an older saved look requests a bare back.
  return {id,model,device:android[model]?"iphone":device,dims,lid,tint,panel,onyx,front:!lid&&opts.front,hide:!android[model]&&device!=="iphone"&&!!opts.hide,
    overlay,replace,set:Math.max(0,sets.findIndex(([k])=>k===opts.set))};
}

// Match the studio camera in portable.py and titanium.py. A surface carries
// local millimetres through a perspective divide, including the sloped lid.
function camera(look,i,angle,aspect){
  const {device,dims:[w,h,d],lid,model}=look;
  const phone=device==="iphone",mac=!!lid,orbit=angle!=null;
  const t=(i-112)/(phone?80:79),u=1-(1-t)**(phone?3:2);
  const gold=model==="14-pro-max";
  let yaw=phone?(gold?-36+17*u+3*t:-34+15*u+3*t):(mac?-23:-26)+12*u+3*t;
  let pitch=mac?17:6,dist=phone?585:mac?1140:948;
  let width=phone?(gold?286+24*u:289+22*u):mac?w*(1.7+.14*u):h*(1.91+.12*u);
  let c=[0,0,gold?61:h*(phone?.379:mac?.505:.44)],roll=0;
  if(!orbit && captured(look.id) && (!look.front||i<112)){
    const j=i-112,fill=1240-112*(1-(1-j/79)**3);
    yaw=(Math.min(j,52)-52)*3;
    pitch=0;dist=h*.59/Math.tan(7*Math.PI/180);
    width=h*2048/fill;
    c=[0,0,h*(396/fill)];
    if(i<112){
      const u=(i-80)/31;
      yaw=(i-111)*3;roll=8.02*(1-u);
      width=h*2048/(2000-480*u);
      c=[0,0,h*.5-width*199/2048];
    }
  }
  if(!orbit && i>=112 && model.startsWith("17-pro")) ({yaw,pitch}=shelfPose(i));
  if(orbit) {
    yaw=android[model]||model==="11"?angle-180:phone?180-angle:angle;
    pitch=phone?0:elevation(mac)*180/Math.PI;
    // SceneKit phone turns use a 14° field of view. The tablet and
    // laptop turns from turn.js are orthographic.
    if(phone) dist=h*.59/Math.tan(7*Math.PI/180);
    width=phone?(h+d*.5*h/dist)/(framing[catalogId(look.id)]?.fill??.963):mac?2*w/1.33:2*h/1.75;
    // iPhone 11 uses an orthographic Cycles turn with 10% headroom.
    if(model==="11"){dist=Infinity;width=h/.8;}
    if(android[model]){dist=h*4.86;width=h*1.08;}
    c=[0,0,h*.5];
  } else if(i<112 && !captured(look.id)) {
    const q=(i-80)/31;
    if(mac && i<48){
      const s=i/47,[,,,ky,kz]=decks[model];
      c=[106+15*s,ky+108.5*.29,kz];
      yaw=-32+12*s;pitch=39+6*s;roll=15;dist=225;width=104-18*s;
    }else if(mac && i<80){
      const s=(i-48)/31;
      c=[-w*.5,(model==="book-neo"?45:model.includes("air")?26:29)+15*s,7];
      yaw=-75-6*s;pitch=14-6*s;roll=-20;dist=200;width=88-9*s;
    }else if(mac){
      c=[9.75-16*q,lid[7],lid[8]-6];
      yaw=151+13*q;pitch=5+6*q;roll=15-7*q;dist=294;width=120-16*q;
    }else if(model.startsWith("iphone-") && i>=48){
      // The low side cameras can see a sliver of the rear inlay.
      const up={"iphone-16":99.38,"iphone-16-plus":112.66,"iphone-air":107.96,"iphone-17":101.37};
      const camera={"iphone-16":51.39,"iphone-16-plus":51.41};
      if(i<80){
        const s=(i-48)/32;
        c=[w/2,0,up[model]+7-7*s];
        yaw=72+17*s;pitch=10-9*s;roll=61+8*s;dist=145;width=54-7*s;
      }else{
        const s=(i-80)/32;
        c=[-w/2,0,(camera[model]??51.41)-4+8*s];
        yaw=-76-11*s;pitch=-8+8*s;roll=-58-6*s;dist=130;width=31+6*s;
      }
    }else if(phone){
      const s=(i-80)/32;
      if(gold){
        c=[-11,-5,128-7*s];
        yaw=-51+22*s;pitch=-8+8*s;roll=19-17*s;dist=225;width=81+22*s;
      }else{
        c=[-w/2+11,-3,(model==="15-pro"?90.44:103.72)+10+5*s];
        yaw=-58+18*s;pitch=-9+12*s;roll=-14+10*s;dist=211;width=67+25*s;
      }
    }else{
      c=[-8+15*q,0,1.7];
      yaw=-13+20*q;pitch=-64-6*q;roll=20;dist=133;width=66-7*q;
    }
  }
  const rad=Math.PI/180,ca=Math.cos(yaw*rad),sa=Math.sin(yaw*rad);
  const cp=Math.cos(pitch*rad),sp=Math.sin(pitch*rad),cr=Math.cos(roll*rad),sr=Math.sin(roll*rad);
  function point(x,y,z){
    x-=c[0];y-=c[1];z-=c[2];
    const a=x*ca+y*sa,b=-x*sa+y*ca,l=b*sp+z*cp;
    const depth=orbit&&!phone?1:1+(b*cp-z*sp)/dist;
    return [depth*.5+(a*cr+l*sr)/(width*aspect),depth*.5-(l*cr-a*sr)/width,depth];
  }
  function plane(y,z,slope=0,flip=1,rise=1){
    const o=point(0,y,z);
    const offset=p=>p.map((v,j)=>v-o[j]);
    return [...offset(point(flip,y,z)),...offset(point(0,y+slope,z+rise)),...o];
  }
  const slope=mac?lid[6]/lid[5]:0;
  const center=h/2;
  // On a tilted display, the glass stays visible past a quarter turn.
  const facing=mac?(ca*cp+slope*sp)/Math.hypot(1,slope):ca;
  const show=orbit?(mac?facing>0:ca<0):mac?(i<80||i>=112):i>=112&&look.front;
  // On the 17 Pro and Pro Max the inlay moved down into the lower shield.
  const offsetZ=model.startsWith("17-pro")?-20.30:(
    {"iphone-16":1.63,"iphone-16-plus":1.73,"iphone-air":.90,"iphone-17":1.64}[model] ?? (phone?0:2.7));
  const rear=mac?plane(lid[7],lid[8],slope):plane(phone?-d/2:-d/2+.38,center+offsetZ);
  const screen=mac?plane(lid[2],lid[3],slope):plane(orbit?d/2:-d/2,center,0,orbit?-1:1);
  const edge=plane(d/2,center);
  const view={rear,screen,edge,show,ca:facing,orbit,point};
  if(mac){
    const [near,far,top]=decks[model];
    view.deck=plane((near+far)*.5,top,1,1,0);
    view.base=plane((near+far)*.5,0,1,1,0);
  }
  return view;
}

// Project the two notebook solids separately. A single convex hull would
// fill in the space between the lid and deck in profile. Coordinates are
// relative to the same orthographic Cinema camera as turn.js.
export function orbitOutline(id, frame) {
  const model = byId[id].model, lid = lids[model];
  const dims = lid ? [lid[0],lid[1],5] : faces[model];
  const view = camera({device:family(id),dims,lid,model,id},0,frame*3,1);
  const [w,h,d] = dims;
  function silhouette(width, height, radius, transform) {
    const corners = [];
    for(const side of [-1,1]) {
      for(let j=0;j<4;j++) {
        const u=(j===1||j===2?-1:1)*(width/2-radius);
        const v=(j<2?1:-1)*(height/2-radius);
        for(let k=0;k<=8;k++) {
          const theta=(j+k/8)*Math.PI/2;
          corners.push(view.point(...transform(u+radius*Math.cos(theta),v+radius*Math.sin(theta),side)));
        }
      }
    }
    const half = points => {
      const edge=[];
      for(const p of points) {
        while(edge.length>1) {
          const a=edge.at(-2), b=edge.at(-1);
          if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0])) break;
          edge.pop();
        }
        edge.push(p);
      }
      return edge.slice(0,-1);
    };
    corners.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    return [...half(corners),...half(corners.reverse())];
  }
  if (!lid) return [silhouette(w,h,dims[5],(x,z,s)=>[x,1+s*d/2,h/2+z])];
  const [near,far,top]=decks[model];
  const slope=lid[6]/lid[5];
  return [
    silhouette(w,far-near,11,(x,y,s)=>[x,y+(near+far)/2,s>0?top:0]),
    silhouette(w,h-top+7,10,(x,z,s)=>{
      const height=z+(h+top-7)/2;
      return [x,lid[2]+(height-lid[3])*slope+(s+1)*2.45,height];
    }),
  ];
}

const shader=`
  in vec2 uv;
  out vec4 outColor;
  uniform sampler2D plate,panel,onyx;
  uniform mat3 rear,screen,edge,deck,basePlane;
  uniform float halfDepth,notch;
  uniform vec2 lidZ;
  uniform vec3 body,metal;
  uniform vec4 glass;
  uniform float facing,spinScale;
  uniform int stage;
  uniform bool turn,front,hide,phone,mac,swap,macro,overlay,iphone11;
  float roundBox(vec2 p,vec2 b,float r){
    vec2 q=abs(p)-b+r;
    return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
  }
  vec2 xy(mat3 m,vec2 at){
    vec3 p=inverse(m)*vec3(at,1.);
    return p.xy/p.z;
  }
  vec2 toUV(mat3 m,vec2 at){
    vec3 p=m*vec3(at,1.);
    return p.xy/p.z;
  }
  vec3 grade(vec3 c){
    if(stage==0)return c;
    float y=dot(c,vec3(.32,.56,.12));
    if(stage==1)return y*vec3(.56,.93,1.42);
    if(stage==2)return y*vec3(1.35,.73,.84);
    return vec3(y*.75);
  }
  vec3 finish(vec2 p,vec3 original){
    vec2 st=p/glass.xy*vec2(1.,-1.)+.5;
    // Keep the distant display soft in the keyboard and port close-ups.
    vec4 sampleColor=mac&&macro?textureLod(panel,clamp(st,0.,1.),2.6):texture(panel,clamp(st,0.,1.));
    // A desktop, custom overlay and traveling light must all stop at the camera.
    if(mac&&notch>0. && roundBox(p-vec2(0.,glass.y*.5),vec2(17.3,notch),2.1)<0.)return vec3(0.);
    if(overlay)return mix(original,sampleColor.rgb,sampleColor.a);
    vec3 col=sampleColor.rgb;
    if(phone && notch<0. && length(p-vec2(0.,glass.y*.5-4.42))<2.04)col=vec3(.009,.011,.016);
    if(iphone11){
      // The original 2019 notch is wider at the top. Keep the mesh
      // speaker and front lens inside the black glass on wallpaper swaps.
      vec2 q=p-vec2(0.,glass.y*.5);
      float lip=1.24*(1.-smoothstep(0.,1.4,abs(q.y)));
      float aa=body.y*spinScale;
      float cut=roundBox(q,vec2(notch+lip,5.23),2.83);
      float slot=roundBox(q-vec2(-.6,-1.50),vec2(3.82,.57),.55);
      vec3 detail=mix(vec3(.05,.055,.065),vec3(.009),smoothstep(-aa,aa,slot));
      detail+=vec3(.035,.05,.092)*exp(-2.*length(q-vec2(7.22,-1.5)));
      col=mix(detail,col,smoothstep(-aa,aa,cut));
    }else if(phone && notch>0. && roundBox(p-vec2(0.,glass.y*.5),vec2(notch,5.5),2.4)<0.)col=vec3(.008);
    if(phone && notch==0. && roundBox(p-vec2(0.,glass.y*.5-5.5),vec2(10.1,2.87),2.87)<0.){
      col=vec3(.008)+vec3(.04,.055,.10)*exp(-2.*length(p-vec2(7.,glass.y*.5-5.5)));
    }
    float stripe=st.x+.28*st.y-1.8*(1.-abs(facing));
    return col*.975+.13*exp(-abs(stripe)*7.)+.032*pow(st.y,2.);
  }
  vec3 cleanMetal(vec2 p,vec3 original){
    // Reconstruct the underlying metal from both sides of the inlay. The
    // samples move with the surface, including during the oblique USB shot.
    float r=phone?13.2:mac?24.:17.1;
    vec2 a=abs(p)/vec2(r,r*1.30);
    if(max(a.x,a.y)>=1.)return original;
    vec3 l=texture(plate,toUV(rear,vec2(-r,p.y))).rgb;
    vec3 h=texture(plate,toUV(rear,vec2(r,p.y))).rgb;
    vec3 fill=mix(l,h,.5+.5*p.x/r);
    if(macro&&!phone&&!mac){
      // At grazing angles the brushed finish changes faster across the
      // tablet than along it. Blend along the short projected axis.
      vec3 lo=texture(plate,toUV(rear,vec2(p.x,-r*1.45))).rgb;
      vec3 hi=texture(plate,toUV(rear,vec2(p.x, r*1.45))).rgb;
      fill=mix(lo,hi,.5+.5*p.y/(r*1.45));
    }
    return mix(fill,original,smoothstep(.78,1.,max(a.x,a.y)));
  }
  void main(){
    vec4 base=texture(plate,uv);
    vec3 col=base.rgb;
    vec2 p=xy(screen,uv),q=xy(rear,uv);
    float border=roundBox(p,glass.xy*.5,mac && p.y<0.?0.:glass.w);
    float aa=body.y*spinScale;
    bool hero=front&&!turn&&!mac;
    if(hero){
      // Separate front, rail and rear planes. The native display remains
      // fixed in the housing while the camera and strip reflection move.
      vec2 side=xy(edge,uv);
      float f=roundBox(p,body.xy*.5,glass.z);
      float b=roundBox(side,body.xy*.5,glass.z);
      float rim=min(f,b);
      vec2 foot=toUV(screen,vec2(0.,-body.y*.5));
      col=grade(texture(onyx,uv).rgb);
      float shadow=length((uv-foot)*vec2(phone?6.:4.,58.));
      col*=1.-.81*exp(-2.4*shadow*shadow);
      if(iphone11 && p.y < -body.y*.5){
        // The reflection starts at the glass, inside the curved bezel.
        vec2 ref=vec2(p.x,-body.y-p.y);
        float edgeDist=roundBox(ref,glass.xy*.5,glass.w);
        col+=.18*finish(ref,col)*exp(-.074*(ref.y+body.y*.5))*(1.-smoothstep(-2.,2.,edgeDist));
      }else if(!iphone11 && uv.y>foot.y){
        vec2 ref=xy(screen,vec2(uv.x,2.*foot.y-uv.y));
        if(abs(ref.x)<body.x*.5)
          col+=.18*finish(ref,col)*exp(-32.*(uv.y-foot.y));
      }
      if(rim<aa){
        float bar=.5+.5*cos(.048*p.y+8.*facing);
        vec3 rail=metal*(.43+.55*bar)+.21*pow(bar,5.);
        // The iPhone 11 has a rolled aluminum edge around a wider bezel.
        if(iphone11){
          float t=clamp((-body.x*.5-p.x)/max(.001,side.x-p.x),0.,1.);
          float z=mix(p.y,side.y,t)+body.y*.5;
          float arc=.5+.5*cos(5.2*t-.75+.014*z);
          rail=metal*(.38+.49*arc)+.21*pow(arc,8.);
          if(t>0. && p.x<0.){
            // Intersect the left edge with the scanned switch and key spans.
            float depth=body.z*(t-.5)+.128;
            float key=roundBox(vec2(depth,min(abs(z-114.81),abs(z-101.70))),vec2(1.24,5.32),1.22);
            float mute=roundBox(vec2(depth+.28,z-127.51),vec2(1.12,3.34),.94);
            float seam=min(key,mute);
            rail*=1.-.68*exp(-abs(seam)*3.7);
            rail+=.16*(1.-smoothstep(-.4,.04,seam))*smoothstep(-.4,.9,depth);
          }
        }
        float inset=iphone11?1.45:phone?.66:1.12;
        vec3 device=mix(vec3(.017,.018,.023),rail,smoothstep(-inset-aa,-inset+aa,f));
        device+=.34*exp(-abs(f+.32)*4.);
        device+=.29*exp(-abs(b+.08)*5.)*step(0.,f);
        if(border<aa)device=mix(finish(p,device),device,smoothstep(-aa,aa,border));
        if(!phone&&length(p-vec2(body.x*.5-4.5,0.))<1.6)device=vec3(.043,.071,.107);
        col=mix(device,col,smoothstep(-aa,aa,rim));
      }
      base.a=1.;
    }else{
      if(stage!=0 && mac){
        // Project the deck at both heights. A single bounding rectangle
        // also tints the trackpad and the outer edges of the display.
        vec2 a=xy(deck,uv),b=xy(basePlane,uv);
        float dist=1e4;
        for(int k=0;k<=6;k++){
          vec2 t=mix(a,b,float(k)/6.);
          dist=min(dist,roundBox(t,vec2(.5*body.x,halfDepth),11.));
        }
        vec2 halfLid=vec2(.5*body.x,.5*body.y-5.);
        dist=min(dist,roundBox(p-vec2(0.,body.y*.5+5.-lidZ.x),halfLid,9.));
        dist=min(dist,roundBox(q-vec2(0.,body.y*.5+5.-lidZ.y),halfLid,9.));
        col=mix(col,grade(col),smoothstep(.3,2.3,dist));
      }else if(stage!=0 && !(turn && phone)){
        vec2 v=front?p:q;
        float ext=roundBox(v,body.xy*.5+vec2(1.+body.z*abs(sin(acos(clamp(facing,-1.,1.)))),.5),glass.z);
        col=mix(col,grade(col),smoothstep(0.,2.,ext));
      }
      if(front && swap && abs(facing)>(mac?.015:.085) && border<aa){
        col=mix(finish(p,col),col,smoothstep(-aa,aa,border));
      }
      if(!phone && !front && hide && abs(facing)>.085)col=cleanMetal(q,col);
    }
    outColor=vec4(col,base.a);
  }`;

function renderer(){
  const canvas=document.createElement("canvas");
  const gl=canvas.getContext("webgl2",{preserveDrawingBuffer:true,premultipliedAlpha:false,antialias:false});
  if(!gl)throw Error("Use a browser with WebGL 2 for the screen effects.");
  const p=gl.createProgram();
  function compile(type,body){
    const s=gl.createShader(type);
    gl.shaderSource(s,"#version 300 es\nprecision highp float;\n"+body);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(p,s);gl.deleteShader(s);
  }
  compile(gl.VERTEX_SHADER,`
    out vec2 uv;
    void main(){
      vec2 q=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(q*2.-1.,0.,1.);
      uv=vec2(q.x,1.-q.y);
    }`);
  compile(gl.FRAGMENT_SHADER,shader);
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const locations=new Map();
  const loc=name=>{
    if(!locations.has(name))locations.set(name,gl.getUniformLocation(p,name));
    return locations.get(name);
  };
  const textures=["plate","panel","onyx"].map((name,i)=>{
    const t=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i===1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.uniform1i(loc(name),i);
    return t;
  });
  let previous;
  function upload(index,img){
    gl.activeTexture(gl.TEXTURE0+index);
    gl.bindTexture(gl.TEXTURE_2D,textures[index]);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    if(index===1)gl.generateMipmap(gl.TEXTURE_2D);
  }
  canvas.addEventListener("webglcontextlost",()=>{draw=null;});
  return (src,i,look,angle)=>{
    const w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;
    if(!w||!h)return src;
    const view=camera(look,i,angle,w/h);
    if(w!==canvas.width||h!==canvas.height){
      canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
    }
    upload(0,src);
    if(previous!==look){
      upload(1,look.panel);upload(2,look.onyx||look.panel);
      previous=look;
    }
    for(const key of ["rear","screen","edge"])gl.uniformMatrix3fv(loc(key),false,view[key]);
    const [W,H,D,sw,sh,r,sr]=look.dims;
    gl.uniform3f(loc("body"),W,H,D);
    gl.uniform4f(loc("glass"),sw,sh,r,sr);
    gl.uniform3fv(loc("metal"),look.tint);
    const oldNotch=/^(12|13|14$|14-plus|16e|17e)/.test(look.model);
    gl.uniform1f(loc("notch"),android[look.model]?-1:look.model==="11"?17.6:oldNotch?(look.model.startsWith("12")?17.4:13.3):0);
    if(look.lid){
      const [near,far,,,,notch]=decks[look.model];
      gl.uniformMatrix3fv(loc("deck"),false,view.deck);
      gl.uniformMatrix3fv(loc("basePlane"),false,view.base);
      gl.uniform1f(loc("halfDepth"),(far-near)/2);
      gl.uniform1f(loc("notch"),notch);
      gl.uniform2f(loc("lidZ"),look.lid[3],look.lid[8]);
    }
    gl.uniform1f(loc("facing"),view.ca);
    gl.uniform1f(loc("spinScale"),(view.orbit?.7:1.3)/h);
    const swap=look.replace;
    for(const [key,value] of Object.entries({stage:i>=112?look.set:0,turn:view.orbit,front:view.show,iphone11:look.model==="11",
      macro:i<112,overlay:look.overlay,hide:look.hide,phone:look.device==="iphone",mac:!!look.lid,swap}))
      gl.uniform1i(loc(key),Number(value));
    gl.drawArrays(gl.TRIANGLES,0,3);
    return canvas;
  };
}
let draw;
export function applyLook(plate,i,look,angle=null){
  if(!look)return plate;
  const orbit=angle!==null;
  if(!orbit && i<112){
    if(look.model.startsWith("iphone-")){
      if(i<48||!look.hide)return plate;
    }else if(i<80 ? !(look.lid&&look.replace) : !look.hide || /^1[67]-/.test(look.model))return plate;
  }
  if(!look.front && !look.hide && !look.set && !(look.lid&&look.replace) &&
      !(orbit&&look.replace))return plate;
  return (draw ||= renderer())(plate,i,look,angle);
}
