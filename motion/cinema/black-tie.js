// All positions in a 2048-high camera space. The 9:16 edit reframes each lens
// and stages its own closing card inside the middle of the vertical feed.
export const cinemaFonts = [
  ["BT Display", "gloock-400"], ["BT Label", "satoshi-700"], ["BT Figures", "satoshi-900"]
];
export async function loadCinemaFonts() {
  await Promise.all(cinemaFonts.map(async ([family, file]) => {
    const url = new URL("../../assets/fonts/" + file + ".woff2", import.meta.url);
    document.fonts.add(await new FontFace(family, 'url("' + url + '")').load());
  }));
}
const clamp = t => Math.max(0, Math.min(1, t));
const ease = t => 1 - (1-clamp(t))**3;
const ivory = "#fff7e8", gold = "#ffe1aa", night = "#080604";
export function blackTie(ctx, plate, frame, {shop, city, number, product="iPhones"}, inspect) {
  const wide = product === "MacBooks";
  const portable = wide || product === "iPads";
  const portrait = ctx.canvas.height > ctx.canvas.width;
  const width = portrait ? 1152 : 2048, mid = width/2, hero = frame >= 112;
  ctx.save();
  ctx.scale(ctx.canvas.width/width,ctx.canvas.height/2048);
  ctx.fillStyle = night;
  ctx.fillRect(0,0,width,2048);
  const edge = portrait && hero ? 1400 : 2048;
  const offset = !portrait ? 0 : frame < 48 ? 120-120*frame/48 : frame < 80 ? -64 : frame < 112 ? 84 : -22;
  ctx.drawImage(plate,mid-edge/2+offset,hero && portrait ? 284 : 0,edge,edge);

  function shade(a,b,alpha=1) {
    const grad = ctx.createLinearGradient(0,a,0,b);
    grad.addColorStop(0,"rgba(8,6,4,0)");
    grad.addColorStop(1,"rgba(8,6,4,"+alpha+")");
    ctx.fillStyle = grad;
    ctx.fillRect(0, b>a ? a : 0,width, b>a ? 2048-a : a);
  }
  function words(text,x,y,size,face,color,max,spacing=0) {
    ctx.save();
    ctx.font = size+'px "BT '+face+'"';
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.letterSpacing = spacing+"px";
    const metrics = ctx.measureText(text);
    const w = Math.min(max,metrics.width);
    if (inspect) inspect({
      text,x,y,w,h:(metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent)*w/metrics.width,
      ink:typeof color==="string" ? color : "#f2c380", small:face==="Label" || text==="TEXT US"
    });
    const center = (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent)/2;
    ctx.fillStyle = color;
    ctx.translate(x,y);
    ctx.scale(w/metrics.width,w/metrics.width);
    ctx.fillText(text,spacing/2,center);
    ctx.restore();
    return w;
  }
  function foil(y) {
    const g=ctx.createLinearGradient(0,y-98,0,y+80);
    g.addColorStop(0,"#fff2cc");
    g.addColorStop(.34,"#fffaf1");
    g.addColorStop(1,"#f2c380");
    return g;
  }
  function star(x,y,r) {
    ctx.save();
    ctx.translate(x,y);
    ctx.fillStyle=gold;
    ctx.beginPath();
    ctx.moveTo(0,-r);
    for(let i=0;i<4;i++){
      ctx.quadraticCurveTo(0,0,r,0);
      ctx.rotate(Math.PI/2);
    }
    ctx.fill();
    ctx.restore();
  }
  function signature(y) {
    const x = portrait ? mid-32 : mid;
    const s = portrait ? 36 : 51;
    const gap = portrait ? 230 : 347;
    const max = gap*1.65;
    words(shop.toUpperCase(),x-gap,y,s,"Label",gold,max,6);
    star(x,y,s*.57);
    words(city.toUpperCase(),x+gap,y,s,"Label",gold,max,6);
  }
  function contact(y) {
    const x = portrait ? mid-36 : mid;
    if(portrait) {
      words("TEXT US",x,y-105,38,"Figures",gold,380,8);
      words(number,x,y,126,"Figures",foil(y),925,-3);
    } else {
      words("TEXT US",x-662,y+5,59,"Figures",gold,315,6);
      ctx.fillStyle="#bd9559";
      ctx.fillRect(x-447,y-61,3,122);
      words(number,x+235,y,177,"Figures",foil(y),1182,-2);
    }
  }
  if (!hero) {
    const start = frame < 48 ? 0 : frame < 80 ? 48 : 80;
    const rise = 29*(1-ease((frame-start)/12));
    if(portable) shade(840,portrait ? 1540 : 1770,.985);
    // Give the gold signature enough contrast even on a silver macro.
    else if (!portrait && !start) shade(1060,1860,.985);
    else shade(portrait ? 950 : 1060,portrait ? 1605 : 1960,.985);
    if (!start) {
      signature((portrait ? 1370 : 1617)+rise);
      words("We buy "+product,portrait ? mid-32 : mid,(portrait ? 1528 : 1821)+rise,
        portrait ? 143 : 198,"Display",ivory,portrait ? 924 : 1680,0);
    } else if (start === 48) {
      words("Used. Broken. Sealed.",portrait ? mid-32 : mid,(portrait ? 1528 : 1810)+rise,
        portrait ? 117 : 170,"Display",ivory,portrait ? 920 : 1810,0);
    } else {
      contact((portrait ? 1540 : 1810)+rise);
    }
  } else {
    const r = ease((frame-112)/20);
    shade(portrait ? 640 : portable ? 620 : 461,portrait ? 284 : portable ? 190 : -95,1);
    shade(portrait ? 1130 : 1380,portrait ? 1410 : 1770,1);
    const x = portrait ? mid-35 : mid;
    if (portrait) signature(276);
    else if(portable) signature(wide ? 344 : 322);
    words("We buy "+product,x,(portrait ? 392 : 154)+20*(1-r),
      portrait ? 138 : 183,"Display",ivory,portrait ? 930 : 1650,0);
    if(!portrait && !portable){
      // Sidelights echo the original Black tie's gold proscenium.
      for (const side of [-1,1]) {
        const k = mid+side*657;
        ctx.save();
        ctx.shadowColor="black";
        ctx.shadowBlur=24;
        words((side < 0 ? shop : city).toUpperCase(),k,873,57,"Label",ivory,529,6);
        ctx.restore();
        star(k,786,30);
        ctx.fillStyle="rgba(255,212,143,.85)";
        ctx.fillRect(k-100*r,949,200*r,2.5);
      }
    }
    words("USED   ·   BROKEN   ·   SEALED",x,portrait ? 1350 : 1673,
      portrait ? 44 : 61,"Label",ivory,portrait ? 934 : 1570,6);
    contact(portrait ? 1560 : 1878);
  }
  ctx.restore();
}
