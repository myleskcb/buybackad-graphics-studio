// The cached meshes have one normal per vertex. A vertex on a cutout also
// belongs to its wall. Split the lighting there, never the physical surface.
export function prepareMesh(mesh,data) {
  let front=Infinity,back=-Infinity;
  for(let i=0;i<data.count*7;i+=21) {
    const kind=mesh[i+6];
    if (kind===1 && data.mac && mesh[i+2]<.017) {
      front=Math.min(front,mesh[i+1]);
      back=Math.max(back,mesh[i+1]);
    }
    if(kind!==1 && kind!==2 && kind!==4)continue;
    const a=mesh[i+7]-mesh[i],b=mesh[i+8]-mesh[i+1],c=mesh[i+9]-mesh[i+2];
    const x=mesh[i+14]-mesh[i],y=mesh[i+15]-mesh[i+1],z=mesh[i+16]-mesh[i+2];
    let nx=b*z-c*y,ny=c*x-a*z,nz=a*y-b*x;
    const len=Math.hypot(nx,ny,nz);
    if(len<1e-15)continue;
    nx/=len;ny/=len;nz/=len;
    // Large coplanar triangles are the deck, rails, lid or camera surround.
    // Retain smooth normals on curved bevels and corner radii.
    const planar=Math.max(Math.abs(nx),Math.abs(ny),Math.abs(nz))>.99997 ||
      (data.mac && Math.abs(nx)<.0003 && Math.abs(Math.abs(ny)-.94)<.0015);
    for(let j=i+3;j<=i+17;j+=7){
      const u=mesh[j],v=mesh[j+1],w=mesh[j+2],d=Math.hypot(u,v,w);
      const dot=nx*u+ny*v+nz*w;
      if(planar || Math.abs(dot)<.94*d || d<1e-7){
        const sign=dot<0?-1:1;
        mesh[j]=nx*sign;mesh[j+1]=ny*sign;mesh[j+2]=nz*sign;
      }else {mesh[j]/=d;mesh[j+1]/=d;mesh[j+2]/=d;}
    }
  }
  data.foot=data.mac?[front*1000,back*1000]:[-3,3];
}

// Two scales of object-space grain. The footprint attenuates subpixel
// detail at grazing angles. Never use the frame number as a noise seed.
export const finishGLSL=`
  float grain3(vec3 p){
    vec3 q=fract(floor(p)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z)-.5;
  }
  float satin(vec3 mm){
    float px=max(length(dFdx(mm)),length(dFdy(mm)));
    return .074*grain3(mm*6.5)*(1.-smoothstep(.06,.32,px))
      + .039*grain3(mm*2.8)*(1.-smoothstep(.25,.9,px));
  }
  vec3 shoulder(vec3 c){
    vec3 x=max(c-.78,0.);
    return min(c,vec3(.78))+.19*(1.-exp(-x/.19));
  }
`;

// Bake the private mesh into a seekable orbit. Keep full models off the web.
export async function turn({g,program,loc,data,enc,mini,pitch}) {
  const {mac,width,height,screen:[x,,z,w,,h]}=data;
  const scale=mac?1330/width:1750/height;
  // Reverse the same camera projection onto the ground plane. A tight
  // contact shadow and soft penumbra rotate with the actual footprint.
  const floor=program(`
    out vec2 uv;
    void main(){
      uv=vec2(float(gl_VertexID==1)*2.,float(gl_VertexID==2)*2.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`,`
    in vec2 uv;
    uniform float yaw,elevation,scale,center;
    uniform vec3 base;
    out vec4 Color;
    void main(){
      vec2 d=(uv-vec2(.32,.53))*vec2(2.75,3.5);
      vec3 bg=vec3(.033,.024,.019)+vec3(.41,.26,.13)*exp(-dot(d,d));
      vec2 p=(uv*2.-1.)/scale;
      p.y=(p.y+center*cos(elevation))/sin(elevation);
      vec2 q=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p;
      vec2 gap=abs(q-vec2(0.,base.z))-base.xy+6.;
      float dist=max(0.,length(max(gap,0.))+min(max(gap.x,gap.y),0.)-6.);
      float pool=exp(-dot(p,p)*.000029);
      float occlusion=.58*exp(-dist*.28)+.34*exp(-dist*.04);
      Color=vec4((bg+vec3(.083,.071,.062)*pool)*(1.-occlusion),1.);
    }`);
  const spin=program(`
    layout(location=0) in vec3 xyz;
    layout(location=1) in vec3 normal;
    layout(location=2) in float material;
    uniform float yaw,elevation,scale,center;
    uniform vec4 screen;
    flat out float kind;
    out vec2 uv;
    out vec3 n,mm,pos;
    vec3 rotate(vec3 v){
      vec2 q=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*v.xy;
      float c=cos(elevation),s=sin(elevation);
      return vec3(q.x,v.z*c+q.y*s,q.y*c-v.z*s);
    }
    void main(){
      mm=xyz*1000.;
      uv=(mm.xz-screen.xy)/screen.zw+.5;
      kind=material;
      n=rotate(normal);
      pos=rotate(xyz-vec3(0,0,center))*scale;
      gl_Position=vec4(pos*vec3(1.,1.,.60),1.);
    }`,`
    in vec3 n,mm,pos;
    in vec2 uv;
    flat in float kind;
    uniform vec3 tint;
    uniform vec2 lens;
    uniform vec4 keyboard;
    uniform sampler2D panel;
    out vec4 Color;
    ${finishGLSL}
    float boxLight(float x){return exp(-x*x);}
    void main(){
      vec3 N=normalize(n);
      if(N.z>0.)N=-N;
      vec3 R=reflect(vec3(0.,0.,1.),N);
      float edge=pow(clamp(1.+N.z,0.,1.),3.);
      float incidence=max(0.,dot(N,normalize(vec3(-.48,.85,-.86))));
      float strip=boxLight((R.x+.41-.25*R.y+.46*pos.x+.22*pos.y)*2.2);
      float fill=boxLight((R.x-.63+.16*R.y+.36*pos.x-.39*pos.y)*2.6);
      vec3 light=vec3(1.,.931,.856)*strip+vec3(.78,.87,1.)*fill;
      float fresnel=.038+.115*edge;
      float grain=satin(mm);
      vec3 col=vec3(.027+.035*incidence)+.04*light;
      if(kind==1.||kind==2.){
        // Fill the back of the open lid, which faces away from the key.
        float fillLevel=${mac?".15":".045"};
        float level=.55+fillLevel*(1.-incidence*.55)+.32*incidence+.079*pos.y-.076*pos.x;
        vec3 metal=tint*(level+.082*strip+.058*fill)+light*fresnel+.047*edge;
        if(kind==2.)metal=metal*.881+.011;
        ${mac?`
        if(mm.z<30.){
          float hinge=smoothstep(keyboard.y+keyboard.w*.30,keyboard.y+keyboard.w*.73,mm.y);
          vec2 gap=abs(mm.xy-keyboard.xy)-keyboard.zw*.5;
          float seat=1.-smoothstep(1.,4.,max(gap.x,gap.y));
          metal*=1.-(.17*hinge+.14*seat)*(1.-smoothstep(11.,30.,mm.z));
        }`:`
        if(mm.y<0.){
          float r=length(mm.xz-lens-vec2(1.,-.8));
          metal*=1.-.17*boxLight((r-5.8)*.75);
        }`}
        col=shoulder(metal)+grain;
      }
      else if(kind==3.) {
        // Polished, housing-tinted inlay under two narrow studio strips.
        float card=boxLight((R.x-.30*R.y+.42*pos.x-.16)*5.6);
        col=shoulder(tint*(.12+.62*card)+.22*light+.03);
      }
      else if(kind==9.) col=tint*(.43+.30*incidence)+.04*light;
      else if(kind==10.) col=shoulder(tint*.61+.36*light+.14*edge);
      else if(kind==4.)col=${data.neo?"mix(tint,vec3(1.),.30)":"vec3(.131,.136,.148)"}*(.53+.47*incidence)+.038*light+.025*edge;
      else if(kind==5.)col=vec3(${data.neo?".08":mac?".89":".79"})+.07*light;
      else if(kind==6.)col=${data.panel?"texture(panel,vec2(uv.y,uv.x)).rgb":"texture(panel,uv).rgb"}*(.56+.44*abs(N.z))+.035*light;
      else if(kind==7.)col=.29+.28*light;
      else if(kind==8.)col=vec3(.045,.097,.164)+.12*light;
      ${mac?"":`
      if(mm.y<0. && kind==0.){
        vec2 q=mm.xz-lens;
        float r=length(q);
        if(r<5.1){
          col=vec3(.038,.044,.059)+.018*light+.14*boxLight((r-4.8)*6.);
          col+=vec3(.014,.046,.086)*boxLight((r-2.3)*2.4);
          col+=vec3(.11,.15,.21)*boxLight(length(q-vec2(-1.3,1.6)+R.xy)*1.6);
        }
      }`}
      Color=vec4(col,1.);
    }`);
  g.useProgram(spin);
  const texture=g.createTexture();
  {
    let image;
    if(data.panel){
      image=new Image();image.src="/panel";await image.decode();
    }else{
      const {wallpaper}=await import("/wallpaper.js");
      image=document.createElement("canvas");image.width=2048;image.height=Math.round(2048*h/w);
      wallpaper(image.getContext("2d"),data.cool);
    }
    g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,texture);
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,image);
    g.generateMipmap(g.TEXTURE_2D);
    g.uniform1i(loc(spin,"panel"),0);
  }
  g.uniform4f(loc(spin,"screen"),x,z,w,h);
  g.uniform3fv(loc(spin,"tint"),data.color);
  g.uniform2f(loc(spin,"lens"),data.lens[0],data.lens[2]);
  if(mac){
    const [kx,ky,,kw,kd]=data.keyboard;
    g.uniform4f(loc(spin,"keyboard"),kx,ky,kw,kd);
  }
  const [near,far]=data.foot;
  g.useProgram(floor);
  g.uniform3f(loc(floor,"base"),width/2-3,(far-near)/2,(near+far)/2);
  for(const p of [floor,spin]){
    g.useProgram(p);
    g.uniform1f(loc(p,"scale"),scale/(p===floor?1000:1));
    g.uniform1f(loc(p,"center"),height*(p===floor?.5:.0005));
    g.uniform1f(loc(p,"elevation"),pitch);
  }
  const s=g.canvas.width;
  g.viewport(0,0,s,s);
  mini.imageSmoothingQuality="high";
  for(let i=0;i<120;i++){
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.disable(g.DEPTH_TEST);
    g.useProgram(floor);
    g.uniform1f(loc(floor,"yaw"),Math.PI*i/60);
    g.drawArrays(g.TRIANGLES,0,3);
    g.enable(g.DEPTH_TEST);
    g.useProgram(spin);
    g.uniform1f(loc(spin,"yaw"),Math.PI*i/60);
    g.drawArrays(g.TRIANGLES,0,data.count);
    mini.drawImage(g.canvas,0,0,mini.canvas.width,mini.canvas.height);
    await enc.push(mini.canvas,i);
  }
  await enc.finish();
  return texture;
}
