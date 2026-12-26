// A single palette in two compositions. Long, layered horizons on the
// desktop and intersecting translucent arcs on a handheld display.
export function wallpaper(ctx, cool=false) {
  const {width:w,height:h}=ctx.canvas;
  const gradient=(g,colors)=>{
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  };
  const glow=(x,y,r,color,alpha=1)=>{
    ctx.save();ctx.globalAlpha=alpha;
    ctx.fillStyle=gradient(ctx.createRadialGradient(x*w,y*h,0,x*w,y*h,r*h),[color,color+"00"]);
    ctx.fillRect(0,0,w,h);ctx.restore();
  };
  const sky=cool?["#15319c","#446de2","#8ed8fb","#c1f7e6"]:["#392979","#9862c1","#ff9379","#ffdfb2"];
  const ink=cool?["#060f42","#203182","#2956c7","#56d1e9","#cffff4"]:["#140f45","#43256e","#9c458e","#fe8368","#fff3bd"];
  ctx.save();
  ctx.fillStyle=gradient(ctx.createLinearGradient(.3*w,0,.73*w,.7*h),sky);
  ctx.fillRect(0,0,w,h);
  glow(.07,.42,.79,ink[3],.68);glow(.76,.46,.46,ink[4],.83);
  if(w>h){
    const ridge=(y,points,x,colors,light)=>{
      const path=new Path2D();path.moveTo(-.04*w,y*h);
      for(const [a,b,c,d,e,f] of points)path.bezierCurveTo(a*w,b*h,c*w,d*h,e*w,f*h);
      path.lineTo(w,h*1.2);path.lineTo(-w*.1,h*1.2);path.closePath();
      ctx.save();
      ctx.fillStyle=gradient(ctx.createLinearGradient(x*w,h*.17,(x+.22)*w,h*1.04),colors);
      ctx.fill(path);ctx.clip(path);glow(light[0],light[1],.53,light[2],.83);
      ctx.lineWidth=h*.003;ctx.strokeStyle=ink[4]+"5a";ctx.stroke(path);ctx.restore();
    };
    ridge(.54,[[.24,.19,.33,.87,.65,.46],[.87,.18,.95,.34,1.04,.12]],.48,
      [sky[3],ink[3],ink[2],ink[1]],[.87,.25,ink[4]]);
    ridge(.19,[[.2,.13,.34,.79,.64,.59],[.84,.45,.9,.39,1.04,.48]],.05,
      [ink[3],ink[2],ink[1],ink[0]],[.24,.48,sky[1]]);
    ridge(.73,[[.21,.6,.22,.39,.47,.66],[.77,.98,.79,.32,1.04,.29]],.4,
      [ink[4],ink[3],ink[1],ink[0]],[.77,.79,ink[2]]);
    ridge(.48,[[.2,.81,.22,1.06,.63,.73],[.87,.54,.97,.91,1.04,.67]],.24,
      [ink[2],ink[3],ink[1],ink[0]],[.09,.75,ink[2]]);
  }else{
    // Each disk has a soft transmitted centre and a rolled glass edge.
    for(const [x,y,r,colors] of [
      [.07,.22,.38,[ink[1],sky[0],sky[1],ink[3],ink[4]]],
      [1.1,.51,.4,[sky[1],ink[2],ink[3],sky[2],ink[4]]],
      [-.23,.89,.43,[ink[0],ink[1],sky[1],ink[2],sky[3]]],
      [1.04,1.13,.47,[ink[0],ink[1],ink[2],ink[3],ink[4]]]
    ]){
      const g=ctx.createRadialGradient(x*w+.04*h,y*h-.09*h,0,x*w,y*h,r*h);
      [0,.58,.88,.978,1].forEach((v,i)=>g.addColorStop(v,colors[i]));
      ctx.save();ctx.beginPath();ctx.arc(x*w,y*h,r*h,0,Math.PI*2);
      ctx.globalAlpha=.90;ctx.fillStyle=g;ctx.fill();ctx.clip();
      glow(.18,.56,.37,ink[4],.62);ctx.restore();
    }
  }
  ctx.restore();
}
