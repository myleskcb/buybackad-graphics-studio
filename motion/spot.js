// A short product shot before the complete offer. The same models, ink, grade
// and moving plate run through the cut. No image swaps, type drawn over lenses,
// or changes to a saved ad's buying terms.
import { mixPicture } from "./device-mix.js";
import { ornament } from "./seasonal-art.js";
import { drawPhone, fontCss, clamp, contrastOf } from "./engine.js";
import { holidayGround, heroTrim } from "./season.js";

export const shots = ["Lens pullback", "Two finishes", "Profile turn", "Countdown", "Spotlight", "Slide exchange", "Ribbon lift", "Contact sheet"];
export function planSpot(ad) {
  const { st, tl, phones } = ad;
  if (!st.spot || !phones.length || st.duration < 6 || !st.headline || st.hook !== "none") return;
  const b = 60/(st.bpm || 112);
  const end = tl.hit + Math.ceil((Math.max(tl.number+.28, 1.6)-tl.hit)/b)*b;
  if (end > (ad.tOutro ?? st.duration)-2.2) return;
  ad.spot = { end, shot: (st.shot ?? st.seed) % shots.length, b };
  ad.cues.cut = end;
  if (ad.perks) {
    ad.perks.t0 = end + .06;
    ad.perks.step = Math.min(.36, b/2);
    ad.cues.points = ad.perks.sp.rows.map((_,i)=>ad.perks.t0 + i*ad.perks.step + .19);
  }
}

export function opening(ctx, ad, t) {
  if (!ad.spot || ad._still || t >= ad.spot.end) return;
  const { end, shot } = ad.spot, { st, p, W, H, phones } = ad;
  const u = Math.min(W,H), q = clamp(t/end), ease = 1-(1-q)**3;
  const ink = p.ink, hot = contrastOf(p.accent,p.ground) > 3.4 ? p.accent : ink;
  ctx.save();
  // Reveal the offer with a moving edge, leaving the whole card intact.
  const k = clamp((end-t)/.36), r = k*k*(3-2*k);
  if (k < 1) {
    ctx.beginPath();
    if (shot%3===0) ctx.rect(0,0,W,H*r);
    else if (shot%3===1) ctx.rect(W*(1-r),0,W*r,H);
    else ctx.rect(0,0,W*r,H);
    ctx.clip();
  }
  ctx.drawImage(ad.bg,0,0);
  if (ad.liveGround) ad._drawLiveGround(ctx,t);
  ctx.save(); ctx.globalAlpha = .39; ctx.fillStyle=p.ground; ctx.fillRect(0,0,W,H); ctx.restore();
  holidayGround(ctx,ad,t);
  const product = (i,x,y,h,deg,turn) => {
    const a=phones[i%phones.length], sz=u*h/Math.max(a.h,a.w*.95);
    const pose=[W*x,H*y,sz,deg,Math.PI+turn,.26,1];
    heroTrim(ctx,st,a,pose,t,false,hot);
    if (a.meta?.flat) {
      ctx.save(); ctx.translate(W*x,H*y); ctx.rotate(-deg*Math.PI/180);
      ctx.drawImage(a.img,-a.w*sz/2,-a.h*sz/2,a.w*sz,a.h*sz); ctx.restore();
    } else drawPhone(ctx,a,...pose,W);
    heroTrim(ctx,st,a,pose,t,true,hot);
  };
  const line = (text,x,y,width,size,col,align="center") => {
    ctx.save(); ctx.font=fontCss(st.font,size*u); ctx.textAlign=align; ctx.textBaseline="middle";
    ctx.translate(W*x,H*y); const scale=Math.min(1,width*W/Math.max(1,ctx.measureText(text).width));
    ctx.scale(scale,scale);ctx.fillStyle=col;ctx.fillText(text,0,0);ctx.restore();
  };
  const stacked = W/H < .9, cy = stacked ? .40 : .49, right = stacked ? .5 : .73;
  const words = (st.spot_copy || st.headline).toUpperCase().split("|");
  const side = !stacked && [0,2,4,6].includes(shot), start = side ? .06 : .5, y = side ? .42 : .77;
  const labels = () => {
    words.slice(0,2).forEach((s,i)=> {
      const f=clamp((t-i*.18)/.36);
      ctx.save(); ctx.globalAlpha=i ? f : 1;
      line(s,start,y+(i*.123+.046*(1-f)**3)*u/H,side ? .43 : .89,.138,i ? hot : ink,side?"left":"center");
      ctx.restore();
    });
  };
  const spin = Math.sin(q*Math.PI);
  if (st.device_mix) {
    // Keep every device under a shared headline, including during the opening shot.
    const group = ad.spot.group ||= mixPicture(st.device_mix);
    const scale = Math.min(W * (side ? .40 : .84) / group.width, H * (side ? .76 : .56) / group.height) * (.88 + .12 * ease);
    const w = group.width * scale, h = group.height * scale;
    ctx.drawImage(group, W * (side ? .75 : .5) - w / 2, H * (side ? cy : .39) - h / 2, w, h);
  } else switch (shot) {
    case 0: product(0,right,cy+.41*(1-ease),.76+.83*(1-ease),-19+13*ease,-.38+.54*q); break;
    case 1: for(const d of [-1,1]) product(d===1?1:0,.5+d*(.14+.23*(1-ease)),.369,.50+q*.065,-d*(17-8*q),d*.34*(1-q));break;
    case 2: product(0,right,cy,.76,5-11*q,-1.38+1.64*ease);break;
    case 3: {
      const digit=3-Math.min(2,Math.floor(t/((end-.36)/3)));
      line(String(digit),.50,.37,.65,.70,hot);
      product(0,.24-.07*q,.42,.48,14-12*q,-.32);
      product(1,.76+.07*q,.42,.48,-14+12*q,.32);
      break;
    }
    case 4: {
      ctx.save(); const x=W*right,y=H*cy;ctx.translate(x,y);
      const g=ctx.createRadialGradient(0,0,0,0,0,u*.46);g.addColorStop(0,hot);g.addColorStop(1,"transparent");
      ctx.fillStyle=g;ctx.fillRect(-u/2,-u/2,u,u);ctx.restore();
      product(0,right,cy+.06*Math.cos(q*Math.PI),.61+.13*q,10-20*q,.57*Math.cos(Math.PI*q));break;
    }
    case 5: for(const i of [1,0]) {const e=clamp((q-.25)/.36), s=e*e*(3-2*e);
      product(i,.5+(i-s)*.87,.385,.56,15-26*q,.5*(i-s));}break;
    case 6: for(const i of [1,0]) { const d=i===1?1:-1;
      product(i,right+d*.069,cy+(1-clamp(q*2-i*.3))**3*.7,.56,-d*13*ease,.29*d); }break;
    case 7: {
      const n=Math.min(3,phones.length);
      for(const i of (n===3 ? [0,2,1] : n===2 ? [0,1] : [0])) {
        const d=i-(n-1)/2, lead=i===Math.floor(n/2);
        product(i,.5+d*(.28+.08*(1-ease))-(n===2 ? .08*spin : 0),.38,lead ? .49+.15*spin : .43,-d*18,-d*.68*spin);
      }
      break;
    }
  }
  if (side) {
    ctx.save(); const grad=ctx.createLinearGradient(0,0,W*.57,0);
    grad.addColorStop(0,p.ground);grad.addColorStop(.74,p.ground);grad.addColorStop(1,"transparent");
    ctx.fillStyle=grad;ctx.fillRect(0,0,W*.57,H);ctx.restore();
  }
  if (side && st.season_icon && !st.feed_burst && W/H>=.9 && W/H<1.3) {
    // Keep the art above the type and clear of the moving product.
    const r=u*.102, x=W*.155, y=H*.199;
    ornament(ctx,st.season_icon,x,y,r,t);

  }
  labels();
  if (k<1) {
    ctx.fillStyle=hot;
    if (shot%3===0) ctx.fillRect(0,H*r-u*.012,W,u*.012);
    else ctx.fillRect(shot%3===1?W*(1-r):W*r-u*.012,0,u*.012,H);
  }
  ctx.restore();
}
