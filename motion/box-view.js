// A printed lid is a plane on the carton. The artwork and paper share one
// diffuse light. All measurements, including the folded edges, are in mm.
import { boxes } from "./box-catalog.js";

const radians = Math.PI / 180;
const bevel = ([w]) => w > 300 ? 1.38 : w > 135 ? 1.12 : .82;

// Project the inner carton plus the circular tangent at each of its eight
// corners. The midpoints of these extrema are the visible centre, even when
// the camera sees more of the left edge than the right. Keep the lens fixed.
export function projectBox(spec, yaw, tilt = spec.tilt) {
  const [w,h,d] = spec.size, r = bevel(spec.size), distance = Math.max(w,h) * 2.76;
  const s = Math.sin(yaw*radians), c = Math.cos(yaw*radians);
  const a = Math.sin(tilt*radians), b = Math.cos(tilt*radians);
  const axes = [c,0,s, s*a,b,-c*a, -s*b,a,c*b];
  let l=Infinity, t=Infinity, R=-Infinity, B=-Infinity;
  for (let mask=0; mask<8; mask++) {
    const x=(w/2-r)*(mask&1?1:-1), y=(h/2-r)*(mask&2?1:-1), z=(d/2-r)*(mask&4?1:-1);
    const X=c*x+s*z, Y=b*y-a*(c*z-s*x), D=distance-a*y-b*(c*z-s*x);
    const den=D*D-r*r, dx=r*Math.sqrt(den+X*X), dy=r*Math.sqrt(den+Y*Y);
    l=Math.min(l,(D*X-dx)/den); R=Math.max(R,(D*X+dx)/den);
    t=Math.min(t,(D*Y-dy)/den); B=Math.max(B,(D*Y+dy)/den);
  }
  return { axes, distance, x:(l+R)/2, y:(t+B)/2, w:R-l, h:B-t };
}

const vertex = `#version 300 es
out vec2 coord;
void main(){
  coord=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(coord,0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 coord;
out vec4 result;
uniform mat3 axes;
uniform vec4 camera;
uniform vec3 halfSize,ink;
uniform vec2 art,spine,endSize;
uniform float distanceToEye,radius;
uniform sampler2D lid,side,cap;
void main(){
  vec3 eye=axes[2]*distanceToEye;
  vec3 ray=axes*vec3(camera.xy+coord*camera.zw,-1.);
  vec3 inv=sign(ray+1e-10)/max(abs(ray),vec3(1e-8));
  vec3 lo=(-halfSize-eye)*inv, hi=(halfSize-eye)*inv;
  vec3 nearT=min(lo,hi),farT=max(lo,hi);
  float depth=max(nearT.x,max(nearT.y,nearT.z)), farEdge=min(farT.x,min(farT.y,farT.z));
  if(depth>=farEdge)discard;
  vec3 q,delta;
  for(int i=0;i<12;i++){
    q=eye+ray*depth;
    delta=max(abs(q)-halfSize+radius,0.)*sign(q);
    float len=length(delta),slope=-dot(delta,ray);
    if(len<radius+.001)break;
    if(slope<=0.)discard;
    depth+=(len-radius)*len/slope;
    if(depth>=farEdge)discard;
  }
  if(length(delta)>radius+.01)discard;
  vec3 n=normalize(delta), normal=n*axes;
  bool front=abs(n.z)>.707;
  vec2 uv;vec4 printColor;
  if(front){
    uv=q.xy/art;
    printColor=texture(lid,.5+uv*vec2(1.,-1.));
    if(q.z<0.)printColor.a=0.;
  }else if(abs(n.x)>abs(n.y)){
    uv=vec2(q.y*sign(n.x),q.z-.89)/spine;
    printColor=vec4(ink,texture(side,.5+uv*vec2(1.,-1.)).a);
  }else{
    uv=vec2(-q.x*sign(n.y),q.z-.89)/endSize;
    printColor=vec4(ink,texture(cap,.5+uv*vec2(1.,-1.)).a);
  }
  vec3 paper=vec3(247.,246.,244.)/255.;
  vec3 color=mix(paper,printColor.rgb,max(abs(uv.x),abs(uv.y))<=.5?printColor.a:0.);
  // Keep illumination in scene space while the model turns.
  float fill=normal.z*.972-normal.y*.235,up=normal.y*.972+normal.z*.235;
  float gain=.728+.219*max(0.,fill)+.194*max(0.,up)-.043*normal.x;
  gain+=.014*q.y/halfSize.y-.011*q.x/halfSize.x+.016*(.48*up-.32*normal.x);
  if(front){
    color=mix(color,paper,.032+.012*q.y/halfSize.y-.009*q.x/halfSize.x);
  }else{
    gain+=.035*q.z/halfSize.z;
    float seam=q.z+halfSize.z;
    gain*=.935+.065*smoothstep(1.42,2.3,seam)-.23*(1.-smoothstep(.05,.35+fwidth(seam),abs(seam-1.67)));
  }
  result=vec4(color*min(.995,gain)+(vec3(1.5,1.6,2.4)+vec3(-1.6,-.3,2.1)*normal.x)/255.,1.);
}`;

let renderer;
const loads = new Map();
function print(file) {
  if (!loads.has(file)) {
    const img = new Image();
    img.src = new URL("./boxes/"+file+".webp",import.meta.url).href;
    loads.set(file,img.decode().then(()=>img).catch(e=>{ loads.delete(file); throw e; }));
    if (loads.size > 20) loads.delete(loads.keys().next().value);
  }
  return loads.get(file);
}

// One context for the exporter and previews. No context or texture work on
// the photo maker, static groups or unrelated subjects.
export async function prepareCarton(asset, key) {
  const spec=boxes[key];
  if (!spec?.size || asset.carton) return;
  try {
    const maps=await Promise.all([key,spec.side,spec.end].map(print));
    const home=projectBox(spec,spec.angle);
    let width=home.w, height=home.h;
    for(let i=-10;i<=10;i++){
      const p=projectBox(spec,spec.angle+i);
      width=Math.max(p.w,width); height=Math.max(p.h,height);
    }
    asset.carton={spec,maps,width,height};
  } catch { /* The full-size cutout remains usable offline. */ }
}

function createRenderer(){
  const canvas=document.createElement("canvas");
  const gl=canvas.getContext("webgl2",{alpha:true,antialias:false,depth:false,premultipliedAlpha:false});
  if(!gl) return null;
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u=Object.fromEntries("axes camera halfSize ink art spine endSize distanceToEye radius lid side cap".split(" ").map(k=>[k,gl.getUniformLocation(program,k)]));
  const textures=new Map();
  function texture(img){
    if(!textures.has(img)){
      const tex=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
      textures.set(img,tex);
      if(textures.size>12){
        const first=textures.keys().next().value;
        gl.deleteTexture(textures.get(first));textures.delete(first);
      }
    }
    const tex=textures.get(img);
    textures.delete(img);textures.set(img,tex);
    return tex;
  }
  return function render({spec,maps},pose,w,h){
    if(gl.isContextLost())return null;
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    gl.viewport(0,0,w,h);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix3fv(u.axes,false,pose.axes);
    gl.uniform4f(u.camera,pose.x,pose.y,pose.w*.5*w/(w-4),pose.h*.5*h/(h-4));
    gl.uniform1f(u.radius,bevel(spec.size));gl.uniform1f(u.distanceToEye,pose.distance);
    gl.uniform3fv(u.halfSize,spec.size.map(v=>v/2));
    gl.uniform2fv(u.art,spec.art);gl.uniform2fv(u.spine,spec.spine);gl.uniform2fv(u.endSize,spec.front);
    gl.uniform3fv(u.ink,spec.ink.slice(1).match(/../g).map(v=>parseInt(v,16)/255));
    maps.forEach((img,i)=>{
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texture(img));
      gl.uniform1i([u.lid,u.side,u.cap][i],i);
    });
    gl.drawArrays(gl.TRIANGLES,0,3);
    return canvas;
  };
}

// Sample the same real pose during preview and export. The safe arc exposes
// the side print without turning an unprinted underside toward the customer.
export function boxPose(asset,time,w,h){
  const c=asset?.carton;
  if(!c||time==null||renderer===null)return null;
  const pose=projectBox(c.spec,c.spec.angle+10*Math.sin(time*Math.PI/4));
  const scale=Math.min(w/c.width,h/c.height);
  return { pose, width:pose.w*scale, height:pose.h*scale };
}

export function boxFrame(asset,time,w,h,view=boxPose(asset,time,w,h)){
  if (!view || renderer===null) return null;
  const {pose,width,height}=view, c=asset.carton;
  const density=Math.min(2048/Math.max(width,height),Math.max(1.4,380/Math.max(width,height)));
  try {
    renderer??=createRenderer();
    const image=renderer?.(c,pose,Math.max(16,Math.ceil(width*density)),Math.max(16,Math.ceil(height*density)));
    return image?{image,width,height}:null;
  } catch (error) {console.warn("Using the studio photo for this box",error);renderer=null;return null;}
}
