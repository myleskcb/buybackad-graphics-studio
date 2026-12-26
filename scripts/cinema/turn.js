// Bake the private mesh into a seekable orbit. Keep full models off the web.
export async function turn({g,program,loc,setPlate,data,enc,mini}) {
  const spin=program(`
    layout(location=0) in vec3 xyz;
    layout(location=1) in vec3 normal;
    layout(location=2) in float material;
    uniform float yaw,elevation,scale,center;
    uniform vec4 screen;
    flat out float kind;
    out vec2 uv;
    out vec3 n;
    vec3 rotate(vec3 v){
      vec2 q=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*v.xy;
      float c=cos(elevation),s=sin(elevation);
      return vec3(q.x,v.z*c+q.y*s,q.y*c-v.z*s);
    }
    void main(){
      uv=(xyz.xz*1000.-screen.xy)/screen.zw+.5;
      kind=material;
      n=rotate(normal);
      vec3 p=rotate(xyz-vec3(0,0,center));
      gl_Position=vec4(p*scale*vec3(1.,1.,.60),1.);
    }`,`
    in vec3 n;
    in vec2 uv;
    flat in float kind;
    uniform vec3 tint;
    uniform sampler2D panel;
    out vec4 Color;
    vec3 display(){
      vec3 col=vec3(.038,.019,.023);
      for(float i=0.;i<6.;i++){
        float d=uv.y-(.04+i*.148+.20*sin(uv.x*4.35-.3+i*.51)+.30*(uv.x-.5));
        float k=exp(-abs(d)*10.)*step(d,0.)*.31+exp(-abs(d)*46.)*.35+exp(-abs(d)*230.);
        col+=k*vec3(1.,.48+.049*i,.15+.055*i);
      }
      return col;
    }
    void main(){
      vec3 N=normalize(n);
      vec3 R=reflect(vec3(0.,0.,1.),N);
      float edge=pow(1.-abs(N.z),3.);
      float bright=.57+.46*max(0.,dot(N,normalize(vec3(-.5,1.,-.7))));
      float strip=exp(-abs(R.x+.38-.28*R.y)*11.);
      float rim=exp(-abs(R.x-.75+.16*R.y)*15.);
      vec3 light=strip*vec3(1.,.88,.76)+rim*vec3(.72,.84,1.);
      vec3 col=vec3(.025)+.05*bright+.14*light;
      if(kind==1.||kind==2.)col=tint*(bright+.03*uv.x)*(kind==2.?.91:1.)+.26*light+.18*edge;
      else if(kind==3.)col=.038+.35*light;
      else if(kind==4.)col=${data.neo?"mix(tint,vec3(1.),.31)":"vec3(.076)"}*bright+.10*edge;
      else if(kind==5.)col=vec3(${data.neo?".08":".88"});
      else if(kind==6.)col=${data.panel?"texture(panel,vec2(uv.y,uv.x)).rgb":"display()"}*(.56+.44*abs(N.z))+.09*light;
      else if(kind==7.)col=.43+.35*light;
      else if(kind==8.)col=vec3(.075,.13,.22)+.3*light;
      Color=vec4(col,1.);
    }`);
  const {mac,width,height,screen:[x,,z,w,,h]}=data;
  g.useProgram(spin);
  if(data.panel){
    const image=new Image();
    image.src="/panel";
    await image.decode();
    const texture=g.createTexture();
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D,texture);
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,image);
    g.generateMipmap(g.TEXTURE_2D);
    g.uniform1i(loc(spin,"panel"),0);
  }
  g.uniform1f(loc(spin,"scale"),mac?1330/width:1750/height);
  g.uniform1f(loc(spin,"center"),height*.0005);
  g.uniform1f(loc(spin,"elevation"),mac?.32:.085);
  g.uniform4f(loc(spin,"screen"),x,z,w,h);
  g.uniform3fv(loc(spin,"tint"),data.color);
  const s=mini.canvas.width;
  g.viewport(0,0,s,s);
  for(let i=0;i<120;i++){
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.disable(g.DEPTH_TEST);
    g.useProgram(setPlate);
    g.uniform1f(loc(setPlate,"intensity"),.74);
    g.drawArrays(g.TRIANGLES,0,3);
    g.enable(g.DEPTH_TEST);
    g.useProgram(spin);
    g.uniform1f(loc(spin,"yaw"),Math.PI*i/60);
    g.drawArrays(g.TRIANGLES,0,data.count);
    mini.drawImage(g.canvas,0,g.canvas.height-s,s,s,0,0,s,s);
    await enc.push(mini.canvas,i);
  }
  await enc.finish();
}
