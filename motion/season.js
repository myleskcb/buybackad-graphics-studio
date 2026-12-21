// A treatment travels with the design. Only the iPhones LA release calendar uses a
// wall clock. A project reopened next month still draws and plays the same scene.
export const NEW_YEAR = [
  // name, house colours, fireworks, hero, arrangement, winter crossover
  ["Midnight dial", "navy_gold", "willow", "clock", "orchestra"],
  ["Silver orbit", "midnight_cyan", "ring", "orbit", "club"],
  ["Champagne toast", "black_gold", "fountain", "bubbles", "soul"],
  ["Violet skyline", "purple_gold", "peony", "rays", "club"],
  ["Blue hour", "navy_orange", "comet", "halo", "soul"],
  ["Deco premiere", "black_gold", "fan", "deco", "orchestra"],
  ["Rose confetti", "white_on_pink", "ring", "streamers", "disco"],
  ["Emerald countdown", "green_gold", "fan", "clock", "disco"],
  ["Sapphire rain", "midnight_cyan", "willow", "rays", "orchestra"],
  ["Neon rush", "purple_gold", "comet", "orbit", "club"],
  ["Copper sparks", "teal_orange", "fountain", "halo", "disco"],
  ["Gold cascade", "navy_gold", "peony", "streamers", "soul"],
  ["Evergreen lights", "green_gold", "ring", "lights", "soul", true],
  ["Gift at midnight", "red_yellow", "peony", "bow", "disco", true],
  ["Frosted silver", "midnight_cyan", "fan", "ice", "club", true],
  ["Snowfall at twelve", "navy_gold", "willow", "clock", "orchestra", true],
].map(([name, palette, burst, hero, music, winter = false], i) =>
  ({ id: "ny" + String(i + 1).padStart(2, "0"), name, palette, burst, hero, music, winter }));

export function seasonOf(st) {
  if (["christmas", "new_year", "halloween"].includes(st.season)) return st.season;
  if (st.season === "off") return "off";
  const words = [st.headline, st.tag, st.feed_line, st.feed_claim, st.hook_text, st.feed_burst].join(" ");
  if (/\b(new year|año nuevo|bonne année)/i.test(words)) return "new_year";
  if (/\bhalloween\b/i.test(words)) return "halloween";
  if (st.audience === "holiday" || st.vibe === "holiday_gift" || /\b(holidays?|christmas|xmas|navidad|navideñ[oa]s?)\b/i.test(words)) return "christmas";
  return "none";
}

export function treatment(st) {
  const i = st.seed >>> 0;
  if (st.season === "new_year") return NEW_YEAR.find(v => v.id === st.festive) || NEW_YEAR[i % NEW_YEAR.length];
  if (st.season === "christmas") return { hero: ["bow", "lights", "ice"][i % 3], winter: true,
    music: ["orchestra", "soul", "disco"][i % 3], palette: ["red_yellow", "green_gold", "navy_gold"][i % 3] };
  return null;
}

// Shared by the music editor, visual effects and the offline mix. Bursts alternate
// across the stereo field and fall on beats after the copy has landed.
export function bursts(ad) {
  const { st, tl } = ad, look = treatment(st);
  if (!look?.burst) return [];
  if (ad.cues?.fire) return ad.cues.fire.map((t, i) => ({
    t, pan: i % 2 ? .58 : -.58, x: i % 2 ? .87 : .13, y: [.17, .3, .19, .24][i], kind: look.burst
  }));
  const b = 60 / st.bpm, end = ad.tOutro ?? st.duration, events = [];
  for (let i = 0, t = tl.hit + 4 * b; t < end - .65; i++, t += 4 * b) {
    const left = (i + (st.seed >>> 0)) % 2 === 0;
    events.push({ t, pan: left ? -.58 : .58, x: left ? .12 : .88, y: [.32, .17, .53, .24][i % 4], kind: look.burst });
  }
  return events;
}

const TAU = 2 * Math.PI;
const unit = n => { const v = Math.sin(n * 72.319 + 9.3) * 4973.13; return v - Math.floor(v); };
function dot(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
function line(c, x, y, u, v) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke();
}
function glint(c, x, y, r, col) {
  c.beginPath(); c.moveTo(x, y - r);
  for (let i = 1; i <= 4; i++) c.quadraticCurveTo(x, y, x + Math.sin(i * TAU / 4) * r, y - Math.cos(i * TAU / 4) * r);
  c.fillStyle = col; c.fill();
}
function snowflake(c, x, y, r, phase) {
  c.save(); c.translate(x, y); c.rotate(phase); c.lineWidth = r * .105;
  for (let j = 0; j < 6; j++) {
    c.rotate(TAU / 6); line(c, 0, 0, 0, r);
    for (const side of [-1, 1]) line(c, 0, .57*r, side*.24*r, .79*r);
  }
  c.restore();
}

export function fireworks(c, e, t, w, h, u, col) {
  const age = t - e.t;
  if (age < -.45 || age > 1.58) return;
  const fountain = e.kind === "fountain", fan = e.kind === "fan" || fountain;
  c.save(); c.translate(w * e.x, h * (fountain ? .78 : e.y));
  c.strokeStyle = col; c.lineCap = "round";
  if (age < 0) {
    const y = u * .38 * (-age / .45) ** 1.4;
    c.globalAlpha = .72; c.lineWidth = u * .0024; line(c, 0, y, 0, y + u * .045);
    glint(c, 0, y, u * .012, "#fff"); c.restore(); return;
  }
  // A small bloom at the ignition point. Keep it behind the copy.
  const radius = u * (.043 + .128 * Math.min(1, age*3.8));
  const glow = c.createRadialGradient(0,0,0,0,0,radius);
  glow.addColorStop(0, "#fff"); glow.addColorStop(.23,col); glow.addColorStop(1,"transparent");
  c.globalAlpha = .58 * Math.exp(-age*5);
  c.fillStyle = glow; c.fillRect(-radius,-radius,2*radius,2*radius);
  const count = e.kind === "comet" ? 18 : 48;
  for (let j = 0; j < count; j++) {
    const s = unit(j + e.x), a = fan ? -Math.PI / 2 + (s - .5) * (fountain ? .9 : 2.3) : TAU * (j + .24 * s) / count;
    const life = age - (fountain ? .62 * unit(j + 30) : 0);
    if (life < 0) continue;
    const speed = (e.kind === "ring" ? .96 : .45 + .7 * unit(j + 43)) * (fan ? .31 : .19) * u;
    const point = q => {
      const d = speed * (1 - Math.exp(-q * 3.1));
      return [d * Math.cos(a), d * Math.sin(a) + u * q * q * (e.kind === "willow" ? .18 : .088)];
    };
    const [x, y] = point(life), [ax, ay] = point(Math.max(0, life - (e.kind === "comet" ? .32 : .12)));
    c.globalAlpha = Math.min(1, .12 + life * 9) * Math.max(0, 1 - life / (1 + .52 * s));
    c.strokeStyle = j % 4 ? col : "#ffffff"; c.lineWidth = u * (.0021 + .0026 * s);
    if (e.kind !== "ring") line(c, ax, ay, x, y);
    dot(c, x, y, u * (.002 + .0026*s), j % 3 ? "#fff" : col);
  }
  c.restore();
}

// On the ground, under both the cutouts and all the copy. No white frame flashes.
export function holidayGround(c, ad, t) {
  const look = treatment(ad.st);
  if (!look) return;
  const { W: w, H: h } = ad, u = Math.min(w, h), col = ad.p.accent;
  c.save(); c.beginPath(); c.rect(.023*u,.023*u,w-.046*u,h-.046*u); c.clip();
  c.save(); c.strokeStyle = "#fff";
  const n = look.winter ? 156 : 48;
  for (let i = 0; i < n; i++) {
    const s = unit(i), x = w * unit(i + 222) + u * .019 * Math.sin(i + t * .82);
    const y = ((unit(i + 444) + (.028 + .064*s) * t) % 1.06 - .03) * h;
    const edge = Math.abs(x/w - .5) > .36 || y/h < .08;
    c.globalAlpha = (.3 + s * .64) * (edge ? 1 : .46);
    if (look.winter) {
      if (i % 5 === 0 && edge) snowflake(c, x, y, u * (.008 + s*.016), t*.34 + i);
      else dot(c, x, y, u * (.0013 + s*s*.0038), "#fff");
    } else if (["streamers", "bubbles", "deco"].includes(look.hero)) {
      c.save(); c.translate(x, y); c.rotate(t*1.3 + i); c.fillStyle = i%3 ? col : "#fff";
      if (look.hero === "bubbles") { c.lineWidth = u*.0012; c.beginPath(); c.arc(0,0,u*(.002+s*.007),0,TAU); c.stroke(); }
      else c.fillRect(0,0,u*.005*Math.cos(i+t*3),u*.012);
      c.restore();
    } else glint(c, x, y, u*(.002 + s*.006), i%2 ? col : "#fff");
  }
  c.restore();
  for (const e of bursts(ad)) fireworks(c, e, t, w, h, u, col);
  c.restore();
}

// The two passes share the product's transform, including its entrance and turn.
// Keep the face, cameras and logos clear. The front pass only trims the edges.
export function heroTrim(c, st, p, pose, t, front, accent) {
  const look = treatment(st);
  if (!look) return;
  const [x, y, scale, deg, flip, , alpha] = pose, w = p.w * scale * Math.abs(Math.cos(flip)), h = p.h * scale;
  if (!(w > 0 && h > 0) || w < h * .16) return;
  const u = Math.min(w,h), col = look.winter && look.hero !== "ice" ? "#ffdb83" : accent;
  const a = look.hero, r = .57 * Math.max(w,h);
  c.save(); c.translate(x,y); c.rotate(-deg * Math.PI / 180);
  c.globalAlpha *= Math.min(1, Math.max(0, alpha)); c.lineCap = "round"; c.strokeStyle = col; c.lineWidth = .011*u;
  if (!front) {
    const glow = c.createRadialGradient(0,0,r*.38,0,0,r*1.16);
    glow.addColorStop(0,"#fffcf2"); glow.addColorStop(.43,col); glow.addColorStop(1,"transparent");
    c.save(); c.globalAlpha *= .47; c.fillStyle = glow; c.fillRect(-r*1.2,-r*1.2,r*2.4,r*2.4); c.restore();
    if (a === "clock" || a === "rays") {
      c.save(); c.globalAlpha *= .83; c.rotate(a === "clock" ? 0 : t*.09);
      for (let i=0; i<60; i++) {
        c.rotate(TAU/60); c.lineWidth = u*(i%5 ? .006 : .017);
        line(c,0,r*(a === "clock" ? i%5 ? .95 : .88 : .6),0,r*(a === "clock" ? 1 : .86+.28*unit(i)));
      }
      if (a === "clock") {
        c.lineWidth = .006*u; c.beginPath(); c.arc(0,0,r*1.05,0,TAU); c.stroke();
        c.rotate(t * TAU / 60); line(c,0,0,0,-r);
      }
      c.restore();
    } else if (a === "deco") {
      for(let i=1;i<=3;i++) {
        const k = i*.054*u; c.strokeRect(-w/2-k,-h/2-k,w+2*k,h+2*k);
      }
    } else if (a === "halo" || a === "ice") {
      for (let i=0;i<3;i++) {
        c.beginPath(); c.arc(0,0,r*(.86+i*.086),t*.54+i*2,t*.54+i*2+4.5); c.stroke();
      }
    }
  }
  if (a === "orbit" || a === "streamers") {
    c.rotate(a === "orbit" ? -.35 : .32);
    for (let i=0;i<2;i++) {
      const b = front ? 0 : Math.PI, rx = .83*u+i*.08*u, ry = u*(.2+i*.065);
      c.strokeStyle = i ? "#fff" : col; c.lineWidth = u*(i ? .007 : .019);
      c.beginPath(); c.ellipse(0, h*.17, rx, ry, 0, b, b+Math.PI); c.stroke();
      const f = (t*1.9 + i*2.5)%TAU;
      if ((f < Math.PI) === front) glint(c,rx*Math.cos(f),h*.17+ry*Math.sin(f),.06*u,"#fff");
    }
  }
  if (front) {
    if (a === "bow") {
      c.translate(w*.28, -h*.43); c.rotate(.48); c.scale(u,u);
      for(const side of [-1,1]){
        c.save(); c.scale(side,1);
        const foil = c.createLinearGradient(0,-.16,0,.15);
        ["#a16418","#fff3c7","#ffc653","#b16b12"].forEach((v,i)=>foil.addColorStop(i/3,v));
        c.fillStyle=foil; c.beginPath(); c.moveTo(0,0); c.lineTo(.17,.21); c.lineTo(.09,.2); c.lineTo(.055,.26); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(.31,-.31,.33,.18,0,.018); c.fill(); c.restore();
      }
      dot(c,0,0,.055,"#ffd676");
    } else if (a === "lights") {
      for(let j=0;j<14;j++){
        const f=j/13, v=(f-.5)*w*1.07, yy = (.3+.09*Math.sin(f*Math.PI))*h;
        c.save(); c.globalAlpha *= .32+.16*Math.sin(t*4+j);
        dot(c,v,yy,u*.063,col); c.restore();
        dot(c,v,yy,u*.028,j%2 ? col : "#fff");
      }
    } else if (a === "ice") {
      c.strokeStyle="#fff"; snowflake(c,w*.38,h*.4,u*.14,-t*.25);
    } else if (a === "bubbles") {
      for(let j=0;j<12;j++) dot(c,(j%2?1:-1)*w*(.48+.22*unit(j)), h*(.5-(t*.34+unit(j+22))%1),u*(.01+.026*unit(j+3)),col);
    }
    if (a !== "bow") glint(c,w*.46,-h*.4,u*(.05+.025*Math.cos(t*3)),"#fff");
  }
  c.restore();
}
