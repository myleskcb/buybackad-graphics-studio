import {drawAndroid} from "./cinema/android.js";
// A short product shot before the complete offer. The same models, ink, grade
// and moving plate run through the cut. No image swaps, type drawn over lenses,
// or changes to a saved ad's buying terms.
import { mixPicture } from "./device-mix.js";
import { ornament } from "./seasonal-art.js";
import { drawPhone, fontCss, labelFont, clamp, contrastOf } from "./engine.js";
import { holidayGround, heroTrim } from "./season.js";

export const shots = ["Lens pullback", "Two finishes", "Profile turn", "Countdown", "Spotlight", "Slide exchange", "Ribbon lift", "Contact sheet"];
export function planSpot(ad) {
  const { st, tl, phones } = ad;
  if (!st.spot || !phones.length || st.duration < 6 || !st.headline || st.hook !== "none") return;
  const b = 60/(st.bpm || 112);
  const end = tl.hit + Math.ceil((Math.max(tl.number+.28, 1.6)-tl.hit)/b)*b;
  if (end > (ad.tOutro ?? st.duration)-2.2) return;
  ad.spot = { end, shot: (st.shot ?? st.seed) % shots.length, b };
  // Keep the countdown and custom holiday sequences on their own cues.
  ad.spot.offer = ad.spot.shot !== 3 && (!st.season || st.season === "none" || st.season === "off") && !st.season_icon;
  ad.cues.cut = end;
  if (ad.perks) {
    ad.perks.t0 = end + .06;
    ad.perks.step = Math.min(.36, b/2);
    ad.cues.points = ad.perks.sp.rows.map((_,i)=>ad.perks.t0 + i*ad.perks.step + .19);
  }
}

export function opening(ctx, ad, t) {
  if (!ad.spot || ad._still || t >= ad.spot.end) return;
  if (ad.spot.offer) return offerShot(ctx,ad,t);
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
      if(!drawAndroid(ctx,a,t,a.h*sz))ctx.drawImage(a.img,-a.w*sz/2,-a.h*sz/2,a.w*sz,a.h*sz);
      ctx.restore();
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

// Keep a complete offer on screen during the product move. Fit actual ink
// bounds once, including negative bearings and the descenders in custom copy.
function titleRows(ctx, text, face, n) {
  const explicit = text.split("|").map(s => s.trim()).filter(Boolean);
  if (explicit.length > 1) return explicit.slice(0,n-1).concat(explicit.slice(n-1).join(" ")).filter(Boolean);
  const words = text.trim().split(/\s+/);
  if (words.length <= n) return words;
  ctx.font = fontCss(face,100);
  const rows = [], remaining = [...words];
  for (let count=n; count>1; count--) {
    const width = ctx.measureText(remaining.join(" ")).width / count;
    let line = remaining.shift();
    while (remaining.length >= count) {
      const next = line+" "+remaining[0];
      if (ctx.measureText(next).width-width > width-ctx.measureText(line).width) break;
      line = next;
      remaining.shift();
    }
    rows.push(line);
  }
  return rows.concat(remaining.join(" "));
}

function offerType(ctx,ad,t,stacked) {
  const {W,H,st,p,spot} = ad, U = Math.min(W,H);
  const ink = p.ink, accent = contrastOf(p.accent,p.ground)>=4.5 ? p.accent : ink;
  const left = W*.063, width = W*(stacked?.874:.463);
  const label = labelFont(st);
  if (!spot.type) {
    const rows = titleRows(ctx,(st.spot_copy||st.headline).toUpperCase(),st.font,stacked?2:3);
    const fit = (text,font,maxW,maxH) => {
      ctx.font=fontCss(font,128);
      const m=ctx.measureText(text),h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
      const scale=Math.min(maxW/Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),maxH/Math.max(1,h));
      return {text,font:ctx.font,scale,x:m.actualBoundingBoxLeft,y:(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,
              w:(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)*scale};
    };
    const step = Math.min((stacked?.21:.44)*H/rows.length,U*.225);
    const lines = rows.map(text=>fit(text,st.font,width,step*.87));
    // Give long model lists their own second row on narrow displays.
    const tag = (st.feed_line||"").split(/\s+·\s+(?!.*·)/)
      .map(text=>fit(text,label,width,.041*U));
    const action = fit(st.number_label||"",label,width,.031*U);
    const number = fit(ad.num?.text||"", "oswald",width-.05*U,.079*U);
    spot.type={step,lines,tag,action,number};
  }
  const {step,lines,tag,action,number}=spot.type;
  const draw=(line,y,color,center=false,offset=0)=>{
    if(!line.text)return;
    ctx.save();
    ctx.translate(left+(center?(width-line.w)/2:0)+offset,y);
    ctx.scale(line.scale,line.scale);
    ctx.font=line.font;ctx.fillStyle=color;
    ctx.fillText(line.text,line.x,line.y);
    ctx.restore();
  };
  const travel=(i)=>U*.029*(1-clamp((t-i*.06)/.53))**3;
  const cy=stacked?.152:.321;
  lines.forEach((line,i)=>draw(line,H*cy+(i-(lines.length-1)/2)*step,
    i===1?accent:ink,stacked,travel(i)));
  tag.forEach((line,i)=>draw(line,H*cy+lines.length*step/2+U*(.046+i*.051),
    ink,stacked,travel(lines.length)));
  if(number.text) {
    const y=H*(stacked?.855:.809), h=U*.135;
    draw(action,y-h/2-U*.042,ink,true);
    ctx.fillStyle=ink;
    ctx.fillRect(left,y-h/2,width,h);
    draw(number,y,p.ground,true);
  }
}

// Flat cutouts have no side view. Track the camera across the actual
// silhouette, then match its position and size in the measured layout.
export function floatingPose(q,t,index) {
  const a=t*1.54+index*2.4, wave=Math.sin(a);
  const w=q.w*q.size,h=q.h*q.size;
  const angle=.052*wave*Math.min(w/h,h/w)*2;
  const scale=(.943+.054*Math.cos(a))/(1+Math.abs(angle)*Math.max(w/h,h/w));
  return [q.home[0]+w*.019*Math.sin(a*.71),q.home[1]+h*.024*wave,scale,angle];
}

function offerShot(ctx,ad,t) {
  const {W,H,p,st,phones,spot} = ad, {end,shot}=spot;
  const stacked=W/H<.9, U=Math.min(W,H), u=clamp(t/end);
  const ease=v=>v*v*(3-2*v);
  const land=ease(clamp((t-end+.48)/.48));
  const alpha=1-ease(clamp((land-.48)/.30));
  const mix=(a,b)=>a+(b-a)*land;
  ctx.save();ctx.textAlign="left";ctx.textBaseline="alphabetic";
  ctx.globalAlpha=alpha;
  ctx.fillStyle=p.ground;ctx.fillRect(0,0,W,H);
  const cx=W*(stacked?.5:.765),cy=H*(stacked?.545:.5);
  const light=ctx.createRadialGradient(cx+U*(.14-.27*u),cy-U*.11,0,cx,cy,U*.55);
  light.addColorStop(0,"rgba(255,255,255,.31)");light.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
  if(ad.liveGround){
    ctx.save();ctx.globalAlpha*=.14;ad._drawLiveGround(ctx,t);ctx.restore();
  }
  const pair=[1,5,6,7].includes(shot)&&phones.length>1;
  const group=st.device_mix ? (spot.group ||= mixPicture(st.device_mix)) : null;
  const many=group?1:pair?Math.min(shot===7?3:2,phones.length):1;
  const lead=phones[0], follow=many===1 && !group && phones.length===1 && lead.meta?.flat;
  for(let i=many-1;i>=0;i--){
    const q=phones[i], image=group||q.img, flat=group||q.meta?.flat;
    const w=group?group.width:q.w,h=group?group.height:q.h;
    const side=i-(many-1)/2, sign=shot%2?-1:1;
    const arc=Math.sin(Math.PI*u), push=1-(1-u)**3;
    const roll=(group?0:side*.19+sign*(-.17+.29*push-.13*arc))*(stacked?.7:1);
    const cos=Math.cos(roll), sin=Math.abs(Math.sin(roll));
    const bw=W*(stacked?.83:.414), bh=stacked?H*.54-U*.21:H*.84;
    const fit=Math.min(bw/((w*cos+h*sin)*(1+.61*(many-1))),bh/(h*cos+w*sin));
    const zoom=shot===0?1-.22*push:shot===4?.78+.18*push:.84+.12*arc;
    const [tx,ty,sc,angle]=follow?floatingPose(q,t,0):[cx,cy,1,0];
    const sz=follow?mix(fit*zoom,sc*q.size):fit*zoom;
    const x=mix(cx+side*w*sz*(.73+.13*arc)+bw*.035*sign*(1-2*u),tx);
    const y=mix(cy+bh*(.028*Math.cos(u*Math.PI)+(shot===6?.038*(1-push):0)),ty);
    ctx.save();ctx.globalAlpha=follow?1:alpha;
    if(flat){
      ctx.translate(x,y);ctx.rotate(mix(roll,angle));
      ctx.shadowColor="rgba(0,0,0,.27)";ctx.shadowBlur=U*.035*(1-land);
      ctx.shadowOffsetY=U*.028*(1-land);ctx.shadowOffsetX=-U*.009*(1-land);
      if(group||!drawAndroid(ctx,q,t,h*sz))ctx.drawImage(image,-w*sz/2,-h*sz/2,w*sz,h*sz);
    }else{
      const turn=(shot===2?-1.17+.98*push+.55*u:-.52+.69*push+.16*u)*sign+side*.42;
      drawPhone(ctx,q,x,y,sz,-roll*180/Math.PI,Math.PI+turn,.26,1,W);
    }
    ctx.restore();
  }
  ctx.globalAlpha=alpha;
  ctx.translate(stacked?0:-U*.038*land,stacked?-U*.033*land:0);
  offerType(ctx,ad,t,stacked);
  ctx.restore();
}
