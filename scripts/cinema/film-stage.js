// Offline extension of Cinema/project. Left-handed artboard coordinates
// convert to the actual right-handed product stage at the group boundary.
import * as T from "three";
import { RoundedBoxGeometry } from "/rounded.js";
import { boxes } from "/motion/box-catalog.js";
const rad = Math.PI / 180,
  clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x, a, b) => {
  let u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const bell = (t, c, d) => Math.exp(-(((t - c) / d) ** 2));
const rgb = (s) => new T.Color(s).convertLinearToSRGB();
const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const image = async (url) => {
  let im = new Image();
  im.src = url;
  await im.decode();
  return im;
};
function map(c) {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const ob = new T.Mesh(geo, mat);
  parent.add(ob);
  ob.position.set(x, y, z);
  return ob;
}
const plane = (p, x, y, z, w, h, texture) =>
  mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
const clock = { value: 0 };
function solids(color, style = 0) {
  return new T.ShaderMaterial({
    uniforms: { t: clock, c: { value: rgb(color) }, style: { value: style } },
    vertexShader: `
 varying vec3 n;varying vec3 v;varying vec3 wp;
 void main(){vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;n=normalize(normalMatrix*normal);
 v=-(viewMatrix*q).xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `
 varying vec3 n;varying vec3 v;varying vec3 wp;uniform float t;uniform vec3 c;uniform float style;
 void main(){vec3 N=normalize(n); vec3 R=reflect(-normalize(v),N);
 float sh=.5+.5*dot(N,normalize(vec3(-.45,.74,.61)));
 float w=.5+.5*sin(.006*wp.x+.003*wp.y+t);
 float l=pow(max(0.,1.-abs(R.x+.25*R.y-.57*sin(t*.8))),12.);
 float rim=pow(1.-abs(dot(N,normalize(v))),3.);
 vec3 col=c*(.23+sh*.51+w*.23)+vec3(.022*sh+.12*rim+.05*l);
 if(style==1.)col=c*(.28+.46*sh)+(.06+.2*l+.21*rim)*vec3(.88,.95,1.);
 if(style==2.)col=c*(.94+.06*w)+.06;
 if(style==3.)col=c*(.71+sh*.26)+.026*w;
 // Matte carton stock stays neutral under the coloured moving set lights.
 if(style==4.)col=c*(.74+.23*sh+.048*N.y-.025*N.x+.035*clamp(wp.x/400.,-1.,1.));
 gl_FragColor=vec4(col,1.);}`,
  });
}
function block(p, x, y, z, w, h, d, m, r = 0) {
  const geo = r
    ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2))
    : new T.BoxGeometry(w, h, d);
  return mesh(p, geo, m, x, y, z);
}
function shadow(p, x, y, z, w, h, alpha, flat = false) {
  const c = canvas(256, 128),
    ctx = c.getContext("2d");
  ctx.scale(2, 1);
  let g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0," + alpha + ")");
  g.addColorStop(0.42, "rgba(0,0,0," + alpha * 0.59 + ")");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const m = plane(p, x, y, z, w, h, map(c));
  if (flat) m.rotation.x = -Math.PI / 2;
  return m;
}
function alloy(repaint) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { t: clock, paint: { value: rgb(repaint || "#000000") } },
    vertexShader: `attribute vec4 coat;varying vec4 material;varying vec3 n;varying vec3 v;varying vec3 q;
 void main(){material=coat;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;q=position;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 n;varying vec3 v;varying vec3 q;varying vec4 material;uniform float t;uniform vec3 paint;
 void main(){
 vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;
 vec3 R=reflect(-V,N);
 float rim=pow(1.-max(0.,dot(N,V)),2.5);
 float u=R.x*.87-R.y*.47+q.x*.0024+q.y*.0019;
 float k=exp(-pow(abs(u-.62*sin(t*.89)-.41)*2.6,2.));
 float stripe=pow(max(0.,1.-abs(R.x-.3*R.y+.6)),9.);
 float d=dot(N,normalize(vec3(-.44,.79,.6)));
 float wash=clamp(.43+.58*d+.085*k+q.y*.00064,0.,1.12);
 vec3 base=material.rgb;
 float type=material.w;
 if(paint.r>0.){
    if(type>2.5)base=paint*(type<3.5?.94:1.);
    else if(type<1.5 && base.r>base.g*1.18)base=paint*.39;
 }
 vec3 col=base*wash*.964+vec3(.8,.91,1.)*(rim*.26+.063*k+.07*stripe);
 if(type>2.5&&type<3.5)col+=vec3(.92,.95,1.)*(.21*stripe+.14*rim+.036*k);
 if(type>.5&&type<1.5)col=base*.27+vec3(1.)*(.045+.53*pow(k,3.)+.23*stripe);
 if(type>1.5&&type<2.5)col=base*.6+vec3(.58,.73,1.)*(.04+.14*k+.32*stripe+.1*rim);
 gl_FragColor=vec4(col,1.);}`,
  });
}
function textureText(text, w, h, color, face = "Label", fill = null) {
  const c = canvas(Math.ceil(w * 2), Math.ceil(h * 2)),
    g = c.getContext("2d");
  g.scale(2, 2);
  if (fill) {
    const gradient = g.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, fill);
    gradient.addColorStop(1, fill);
    g.beginPath();
    g.roundRect(0, 0, w, h, Math.min(h * 0.15, 11));
    g.fillStyle = gradient;
    g.fill();
    const light = g.createLinearGradient(0, 0, 0, h);
    light.addColorStop(0, "#ffffff8a");
    light.addColorStop(0.46, "#ffffff0a");
    light.addColorStop(1, "#00000014");
    g.fillStyle = light;
    g.fill();
    g.strokeStyle = "#ffffff66";
    g.lineWidth = 1.5;
    g.stroke();
  }
  const num = /^\(/.test(text),
    title = face === "Display";
  const set = (s) => {
    g.font = s + "px " + face;
    g.letterSpacing = (title ? (num ? 0.009 : 0.023) : 0.029) * s + "px";
  };
  set(100);
  const mt = g.measureText(text),
    pad = fill ? (num ? 34 : 24) : 6;
  const size =
    100 *
    Math.min(
      (w - pad) / mt.width,
      (h * (fill ? 0.61 : 0.86)) / (mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent),
    );
  set(size);
  const m = g.measureText(text);
  g.fillStyle = color;
  g.textAlign = "center";
  g.fillText(text, w / 2, (h + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  return map(c);
}
// Cinema renders a staged desktop. The Finder strip and icon artwork are
// the maker's own drawings. Use no machine screenshots or personal data.
async function desktop(job, logo) {
  const art = await Promise.all(
    Array.from({ length: 13 }, (_, i) => i).map((f) => image("/desktop/" + f + ".png")),
  );
  const bg = MAC_WALLPAPERS.paint(job.wall, 1600, 1000);
  const c = canvas(1600, 1000),
    g = c.getContext("2d"),
    tex = map(c);
  tex.anisotropy = 2;
  const ctx = bg.getContext("2d");
  if (job.desktop === "brand") {
    ctx.fillStyle = "#06132b50";
    ctx.fillRect(0, 0, 1600, 1000);
    ctx.shadowBlur = 28;
    ctx.shadowColor = "#031129d0";
    ctx.drawImage(logo, 410, 318, 780, 302);
  }
  ctx.fillStyle = "#08142e";
  ctx.beginPath();
  ctx.roundRect(719, -14, 162, 51, 11);
  ctx.fill();
  // Reuse the exact desktop drawing on this finish, apart from its Dock.
  const ui = canvas(1600, 1000);
  MAC_WALLPAPERS.furniture(ui.getContext("2d"), 1600, 1000);
  ctx.drawImage(ui, 0, 0, 1600, 50, 0, 0, 1600, 50);
  ctx.shadowBlur = 0;
  ctx.font = "19px -apple-system";
  ctx.fillStyle = "white";
  ctx.fillText("", 20, 23);
  const [, lift, focus] = job.cues.times;
  return {
    tex,
    draw(t) {
      g.drawImage(bg, 0, 0);
      const a = ease(t, 0.18, lift),
        b = ease(t, lift, focus),
        f = ease(t, focus, 6.6);
      const x = 454 + a * 240 + b * 301 + f * 194,
        y = 473 + a * 433 + Math.sin(b * Math.PI) * 18 - f * 321;
      g.save();
      g.beginPath();
      g.roundRect(287, 892, 1026, 92, 32);
      g.clip();
      g.filter = "blur(13px)";
      g.drawImage(bg, 0, 0);
      g.filter = "none";
      g.fillStyle = "#deebff6b";
      g.fill();
      g.restore();
      g.lineWidth = 1.8;
      g.strokeStyle = "#ffffffb0";
      g.stroke();
      const hover = Math.exp(-(((y - 925) / 67) ** 2));
      for (let i = 0; i < 13; i++) {
        const cx = 334 + i * 77.5,
          falloff = (cx - x) / 92,
          hit = hover * Math.exp(-falloff * falloff);
        const w = 84 + hit * 33;
        g.drawImage(art[i], cx - w / 2 + falloff * hit * 26, 978 - w, w, w);
        if (i === 0 || i === 1) {
          g.fillStyle = "#222634";
          g.beginPath();
          g.arc(cx, 976, 3, 0, Math.PI * 2);
          g.fill();
        }
      }
      // NSCursor can be an empty server-side image in headless sessions.
      g.save();
      g.translate(x, y);
      g.shadowColor = "#0000009c";
      g.shadowBlur = 4;
      const cursor = new Path2D("M 0 0 V 36 L 9.6 26.7 L 16.5 41 L 23.5 37.5 L 16.7 23.4 L 30 23.4 Z");
      g.strokeStyle = "#ffffff";
      g.lineWidth = 3;
      g.lineJoin = "round";
      g.stroke(cursor);
      g.fillStyle = "#07090b";
      g.fill(cursor);
      g.restore();
      tex.needsUpdate = true;
    },
  };
}
async function carton(p, id) {
  const {
    size: [w, d, h],
    ink,
    art,
    front,
    spine,
    end,
    side,
  } = boxes[id];
  // The tray peeks out below the lid. Follow the 1.67 mm seam in box-view.
  const seam = 1.67, cover = h - seam;
  const lid = group(p, 0, 0, 25);
  block(lid, 0, -cover / 2, 0, w, cover, d, solids("#fafafa", 4), 1.25);
  block(lid, 0, -h + seam / 2, 0, w - 0.8, seam, d - 0.8, solids("#d5d6d8", 4), 0.35);
  async function print(file, tint) {
    const im = await image("/motion/boxes/" + file + ".webp"),
      c = canvas(im.width, im.height),
      g = c.getContext("2d");
    g.drawImage(im, 0, 0);
    if (tint) {
      g.globalCompositeOperation = "source-in";
      g.fillStyle = ink;
      g.fillRect(0, 0, c.width, c.height);
    }
    return map(c);
  }
  const top = plane(lid, 0, 0.09, 0, ...art, await print(id, false));
  top.rotation.x = -Math.PI / 2;
  plane(lid, 0, -cover / 2, d / 2 + 0.18, ...front, await print(end, true));
  for (let dir of [-1, 1])
    plane(lid, dir * (w / 2 + 0.18), -cover / 2, 0, ...spine, await print(side, true)).rotation.y =
      (dir * Math.PI) / 2;
  shadow(lid, 0, 0.18, 0, w * 1.16, d * 1.3, 0.94, true);
}
async function model(p, job, id, logo) {
  const recolor = id === "18-pro-max-glacier" ? "#aab8cc" : id === "18-pro-max-silver" ? "#dcdddc" : null;
  const key = recolor ? "18-pro-max-burgundy" : id;
  const [{ sizes, lo, hi }, data] = await Promise.all(
    ["json", "bin"].map(async (ext) => {
      const r = await fetch("/mesh/" + key + "." + ext);
      if (!r.ok) throw Error(key);
      return ext === "json" ? r.json() : r.arrayBuffer();
    }),
  );
  const root = group(p),
    mac = id.startsWith("book"),
    hinge = group(root, 0, 12, -100);
  const surface = alloy(recolor),
    panel = mac ? await desktop(job, logo) : null;
  let start = 0;
  for (const [k, count] of sizes.entries()) {
    if (!count) continue;
    const g = new T.BufferGeometry(),
      arr = new Float32Array(data, start * 40, count * 10);
    start += count;
    const buf = new T.InterleavedBuffer(arr, 10);
    g.setAttribute("position", new T.InterleavedBufferAttribute(buf, 3, 0));
    g.setAttribute("normal", new T.InterleavedBufferAttribute(buf, 3, 3));
    g.setAttribute("coat", new T.InterleavedBufferAttribute(buf, 4, 6));
    let mat = surface;
    if (k === 2) {
      g.computeBoundingBox();
      const { min, max } = g.boundingBox,
        uv = [];
      for (let i = 0; i < arr.length; i += 10)
        uv.push((arr[i] - min.x) / (max.x - min.x), (arr[i + 1] - min.y) / (max.y - min.y));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      mat = new T.MeshBasicMaterial({ map: panel.tex, side: T.DoubleSide });
    }
    const o = mesh(k ? hinge : root, g, mat);
    if (k) o.position.set(0, -12, 100);
  }
  if (job.box) await carton(root, job.box);
  return {
    root,
    hinge,
    panel,
    mac,
    height: hi[1] - lo[1],
    width: hi[0] - lo[0],
    add: job.box ? boxes[job.box].size[2] : 0,
  };
}
// Coordinates of the landing marks on the final negative. The camera starts
// on a detail of the actual product and comes out to this same physical set.
function signs(scene, j, logo, mats) {
  const [ground, hot, ink] = j.colours,
    { wall, steel, trim } = mats;
  const [one, two, items, call, num, , area] = j.texts,
    tax = /iPHONES|iPADS|MACBOOKS/.test(one);
  const [title, tag] = tax ? [one, two] : [two, one.toUpperCase()];
  const [lead, noun] = [title.slice(0, title.lastIndexOf(" ")), title.split(" ").pop()];
  const adjust = [-1, 0, 1][j.take],
    wide = j.models.length > 1,
    mac = !!j.wall,
    pad = j.models[0].startsWith("tab");
  const print = group(scene, -500, 500, 0),
    moving = [],
    marks = [];
  function plaque(x, y, w, h, z = -19, depth = 50) {
    const band = block(print, x, -y, z - depth / 2, w, h, depth, wall, Math.min(15, h * 0.1));
    block(print, x, -y - h / 2 + 4, z + 1, w - 20, 3, 2, trim);
    return band;
  }
  function line(str, x, y, w, h, face = "Label", color = ink, fill = false, slot = -1, z = 0) {
    const ob = group(print, x, -y, z);
    if (fill) block(ob, 0, -3, -12, w + 1, h + 3, 22, steel, 9);
    const tex = textureText(str, w, h, fill ? "#09101d" : color, face, fill ? hot : null);
    if (!fill && face === "Display") {
      const side = plane(ob, 1, -5, -4, w, h, tex);
      side.material.color.set("#303541");
      side.material.opacity = 0.74;
    }
    plane(ob, 0, 0, 0, w, h, tex);
    marks.push({ str, x, y, w, h, z });
    if (slot >= 0) moving.push([ob, slot, y]);
    return ob;
  }
  const brand = (x, y, w = 179) => {
    plane(print, x, -y, 0, w, (w * logo.height) / logo.width, map(logo));
    marks.push({ str: "logo", x, y, w, h: (w * logo.height) / logo.width, z: 0 });
  };
  function row(y, x = 500, width = 758) {
    let parts = items.toUpperCase().split(", "),
      sizes = parts.map((v) => v.length + 2.7),
      total = sizes.reduce((a, b) => a + b);
    let left = x - width / 2;
    parts.forEach((s, i) => {
      const w = ((width - 32) * sizes[i]) / total;
      line(s, left + w / 2, y, w, 65, "Label", ink, true, i);
      left += w + 16;
    });
  }
  function stack(x, y, w = 298) {
    items
      .toUpperCase()
      .split(", ")
      .forEach((s, i) => line(s, x, y + (i - 1) * 82, w, 66, "Label", ink, true, i));
  }
  const head = (x, y, w, h) => line(title, x, y, w, h, "Display");
  function duo(x, y, w, b, step = 102) {
    line(lead, x, y, w - 15, b, "Display");
    line(noun, x, y + step, w, b, "Display", hot);
  }
  const top = (rev = false) => {
    plaque(500, 18, 2050, 181);
    brand(rev ? 802 : 198, 57, 181);
    line(area, rev ? 210 : 790, 54, 213, 32);
  };
  const footer = (y = 865) => plaque(500, y + 104, 1950, 420, -13, 105);
  const tagline = (x, y, w) => line(tag, x, y, w, 48, "Label", hot);
  const cta = (mode, y) => {
    const z = 18;
    if (mode === 2) {
      line(call, 500, y - 74, 435, 46, "Label", ink, false, 3, z);
      line(num, 500, y + 17, 700, 115, "Display", ink, true, 3, z);
    } else {
      line(call, mode ? 801 : 199, y, 176, 64, "Display", ink, false, 3, z);
      line(num, mode ? 391 : 609, y, 600, 112, "Display", ink, true, 3, z);
    }
  };
  // Lower fascia remains behind printed plates. Each dimensioned wall
  // leaves the device its own open bay. No viewport masks.
  let x = 500,
    base = 680,
    h = 440,
    span = 640;
  switch (j.layout) {
    case "gallery":
      plaque(500, 50, 2100, 318);
      if (j.n === 46 || j.n === 22) {
        head(500, 72, 819, 98);
        brand(799, 158, 173);
        line(area, 218, 156, 236, 32);
      } else {
        brand(201, 53);
        line(area, 790, 55, 238, 32);
        head(500, 148, 818, 99);
      }
      footer(794);
      if (j.n === 46) {
        row(733);
        tagline(500, 809, 690);
      } else {
        tagline(500, 714, 700);
        row(784);
      }
      cta(j.n === 46 ? 1 : j.n % 2, 895);
      base = 675;
      h = 437;
      span = mac ? 829 : 691;
      break;
    case "marquee":
      plaque(500, 20, 2000, 338);
      head(500, 79, 811, 103);
      if (j.n >= 35) {
        brand(199, 154, 159);
        line(area, 798, 155, 208, 30);
      } else tagline(500, 157, 750);
      footer(806);
      row(749);
      cta([28, 41].includes(j.n) ? 1 : 0, 857);
      if (j.n >= 35) tagline(500, 947, 777);
      else {
        brand(190, 949, 154);
        line(area, 789, 948, 204, 30);
      }
      base = 674;
      h = 448;
      span = mac ? 799 : 697;
      break;
    case "wing":
      top(j.n >= 27);
      footer(850);
      x = 725;
      h = 554;
      base = 735;
      span = 372;
      plaque(257, 448, 492, 622);
      if (j.n >= 27) {
        stack(290, 292, 307);
        tagline(291, 459, 369);
        duo(291, 564, 380, 96);
      } else {
        duo(291, 232, 380, 95);
        tagline(291, 430, 369);
        stack(290, 594, 298);
      }
      cta(j.n >= 27 ? 1 : 0, 871);
      break;
    case "column":
      top(true);
      footer(847);
      x = 270;
      base = 739;
      h = 545;
      span = 367;
      plaque(735, 441, 487, 638);
      if (j.n >= 30) {
        stack(705, 284, 325);
        duo(703, 517, 387, 104, 111);
        tagline(704, 716, 369);
      } else {
        line(tag, 704, 204, 369, 45, "Label", hot);
        duo(703, 316, 387, 105, 114);
        stack(705, 627, 325);
      }
      cta(j.n >= 30 ? 0 : 1, 871);
      break;
    case "tower":
      plaque(500, 12, 2210, 212);
      brand(200, 62);
      line(tag, 725, 56, 351, 41, "Label", hot);
      footer(840);
      x = pad ? 302 : 273;
      base = 732;
      h = pad ? 480 : 561;
      span = pad ? 461 : 387;
      plaque(773, 448, 489, 614);
      if (j.n >= 32) {
        stack(721, 276, 315);
        duo(723, 497, 344, 91, 98);
      } else {
        duo(723, 227, 344, 91, 98);
        stack(721, 509, 315);
      }
      line(area, 722, 690, 290, 34);
      cta(j.n >= 32 ? 1 : 0, 871);
      break;
    case "index":
      plaque(500, 12, 2070, 247);
      head(500, 73, 819, 107);
      x = 697;
      base = 696;
      h = pad ? 433 : 482;
      span = pad ? 425 : 365;
      plaque(224, 421, 479, 488);
      if ([15, 47].includes(j.n)) {
        line(area, 266, 238, 262, 34);
        stack(267, 401, 302);
        brand(269, 596, 214);
      } else {
        brand(269, 248, 228);
        stack(267, 437, 302);
        line(area, 266, 596, 262, 34);
      }
      footer(826);
      tagline(500, 771, 765);
      cta(j.n >= 36 ? 0 : 1, 887);
      break;
    case "bay": {
      const side = j.n === 14 || j.n === 40;
      plaque(500, 5, 2050, 402);
      head(500, 79, 822, 111);
      tagline(500, 164, 701);
      x = side ? 696 : 306;
      const col = side ? 269 : 731;
      h = wide ? 375 : 446;
      base = 693;
      span = wide ? 486 : 395;
      plaque(col, 474, 354, 463);
      brand(col, 304, 192);
      stack(col, 466, 289);
      line(area, col, 633, 247, 30);
      footer(855);
      cta(j.n === 40 ? 1 : j.n === 24 ? 0 : 2, 866);
      break;
    }
    case "port":
      plaque(500, -25, 2100, 485);
      brand(198, 53);
      line(area, 793, 50, 218, 33);
      head(500, 145, 813, 100);
      x = 295;
      base = 728;
      h = 476;
      span = 389;
      plaque(740, 483, 430, 484);
      if (j.n === 17 || j.n === 45) {
        stack(704, 417, 308);
        tagline(702, 620, 381);
      } else {
        tagline(702, 334, 381);
        stack(704, 530, 308);
      }
      footer(863);
      cta(j.n === 45 ? 0 : 1, 877);
      break;
    case "shore":
      top(j.n % 2 === 0);
      plaque(500, 197, 1200, j.n >= 29 ? 227 : 181);
      head(500, 169, 814, 102);
      if (j.n >= 29) row(263);
      else line(tag, 500, 248, 759, 38, "Label", hot);
      base = 712;
      h = 398;
      span = mac ? 804 : 646;
      footer(845);
      if (j.n >= 29) tagline(500, 794, 736);
      else row(798);
      cta(j.n % 2, 903);
      break;
    case "stage":
      plaque(500, 0, 1600, 267);
      head(500, 72, 808, 101);
      footer(823);
      if (j.n === 26 || j.n === 37) {
        brand(196, 728, 158);
        line(area, 795, 728, 197, 30);
        line(tag, 500, 728, 353, 35, "Label", hot);
        row(815);
        cta(j.n === 26 ? 0 : 1, 915);
      } else {
        row(728);
        cta(j.n === 20 ? 0 : 1, 839);
        brand(196, 941, 158);
        line(area, 795, 941, 197, 30);
        line(tag, 500, 942, 353, 35, "Label", hot);
      }
      h = 465;
      base = 631;
      span = mac ? 824 : 721;
      break;
    case "fold":
      plaque(500, 26, 1920, 284);
      head(500, 69, 815, 102);
      line(area, 500, 137, 262, 28, "Label", hot);
      x = wide ? 317 : 292;
      h = wide ? 373 : 475;
      base = 689;
      span = wide ? 476 : 371;
      plaque(743, 449, 348, 487);
      brand(739, 279, 218);
      tagline(737, 368, 317);
      stack(738, 532, 273);
      footer(850);
      cta(j.n === 31 ? 0 : j.n === 21 ? 1 : 2, 866);
      break;
    case "parade":
      top();
      plaque(500, 152, 1670, 163);
      head(500, 167, 811, 98);
      footer(809);
      if (j.n >= 34) {
        tagline(500, 727, 770);
        row(804);
      } else {
        row(739);
        line(tag, 500, 821, 769, 48, "Label", hot);
      }
      cta(j.n === 48 || j.n === 23 ? 1 : 0, 911);
      h = 391;
      base = 648;
      span = 701;
      break;
    default:
      throw Error(j.layout);
  }
  const swapSide = [13, 16, 19, 24, 25, 32, 36, 38, 39].includes(j.n);
  if (swapSide) {
    for (const ob of print.children)
      if (ob.position.y < -119 && ob.position.y > -770) ob.position.x = 1000 - ob.position.x;
    for (const m of marks) if (m.y > 119 && m.y < 770) m.x = 1000 - m.x;
    x = 1000 - x;
  }
  return { x: x - 500, y: 500 - base, h: h + adjust * 7, span: span + adjust * 9, moving, marks };
}
function scenery(scene, j, land, stock) {
  const { wall, steel, trim, glow, edge } = stock;
  const { x, y, span } = land;
  block(scene, 0, 0, -1570, 5200, 4020, 150, wall);
  const bank = group(scene, x * 0.62, 0, j.wall ? -1140 : -846),
    tracks = [];
  function rig(i, X, Y, Z, angle = 0) {
    const g = group(bank, X, Y, Z);
    g.rotation.z = angle * rad;
    tracks.push({ g, i, X, Y, Z, angle });
    return g;
  }
  const type = j.family,
    dir = j.take === 1 ? -1 : 1;
  function rib(g, w, h, d, mat, index, mark = true) {
    block(g, 0, 0, 0, w, h, d, mat, Math.min(9, w * 0.1));
    if (mark) block(g, -w * 0.36, 0, d / 2, Math.max(2, w * 0.036), h - 10, 4, index % 3 ? trim : glow, 1);
  }
  for (let i = -13; i <= 13; i++) {
    const k = Math.abs(i),
      z = Math.sin(i * 0.69) * 58,
      h = 50 + (14 - k) * 36;
    let r;
    switch (type) {
      case 0: // scalloped velvet or Deco stair
        r = rig(i, i * 76, -360, 120 - k * 11);
        if (j.take === 2) {
          rib(r, 73, h * 1.96, 100, edge, i);
          block(r, 0, h * 0.98, 0, 73, 5, 102, glow);
        } else {
          rib(r, 73, 1870, 68, edge, i);
          r.rotation.y = dir * 0.41;
        }
        break;
      case 1:
        r = rig(i, 99 * i, 100, z, dir * (23 + 6 * j.take));
        rib(r, 96, 2600, 35, steel, i);
        r.rotation.y = 0.67;
        break;
      case 2:
        r = rig(i, 0, i * 63, -5 * i, dir * 9);
        rib(r, 3050, 58, 56, i % 2 ? wall : edge, i, false);
        r.rotation.x = 0.37;
        block(r, 0, 24, 29, 3000, 2, 2, trim);
        break;
      case 3:
        r = rig(i, 0, -240, -k * 5, 7 * i);
        rib(r, 37, 1990, 38, i % 3 ? wall : steel, i);
        break;
      case 4:
        r = rig(i, 104 * i, 0, 75 - k * 9, dir * 6);
        rib(r, 101, 1850, 18, edge, i, k % 4 === 0);
        r.rotation.y = 0.34 * dir;
        break;
      case 5:
        r = rig(i, 87 * i, 0, z, dir * 17);
        rib(r, 47, 2140, 109, steel, i);
        r.rotation.y = 0.6;
        break;
      case 6:
        r = rig(i, 0, i * 63, z, dir * -19);
        rib(r, 2200, 42, 35, edge, i, false);
        block(r, 111 * i, 0, 22, 194, 10, 6, glow, 2);
        break;
      case 7: {
        const a = 441 + Math.sin(i * 78 + 23) * 228;
        r = rig(i, i * 82, -415 + a * 0.5, z - 85);
        rib(r, 79, a, 110, edge, i, false);
        for (let l = 1; l < a / 27; l++)
          block(r, 0, l * 27 - a / 2, 57, 54, 3, 4, (l + 3 * k) % 7 ? steel : glow);
        break;
      }
      case 8:
        r = rig(i, i * 103, 0, 0, dir * 55);
        rib(r, 96, 3100, 46, k % 4 === 1 ? edge : wall, i, k % 4 === 0);
        break;
      case 9:
        r = rig(i, 890 * Math.sin(0.111 * i), 0, 470 * (1 - Math.cos(0.111 * i)) - 100);
        rib(r, 95, 2010, 65, edge, i);
        r.rotation.y = -i * 0.111;
        break;
      case 10:
        r = rig(i, i * 122, 28, z, dir * 12);
        rib(r, 152, 1940, 15, i % 2 ? edge : wall, i, false);
        r.rotation.y = (i % 2 ? 1 : -1) * 0.67;
        break;
      case 11:
        r = rig(i, i * 64, -306, z);
        rib(r, 48, 700, 51, edge, i, false);
        block(r, 0, 350, 0, 47, 12, 52, glow);
        break;
      case 12:
        r = rig(i, 0, -17, -k * 7, 6.85 * i);
        rib(r, 91, 2070, 15, i % 2 ? edge : wall, i, k % 4 === 1);
        break;
      case 13:
        r = rig(i, i * 111, 0, z, dir * 36);
        rib(r, 84, 2800, 44, i % 2 ? wall : edge, i, i % 2);
        block(r, 0, 0, 27, 43, 231, 5, trim);
        break;
      case 14:
        r = rig(i, i * 94, 0, 0, dir * 5);
        rib(r, 91, 1810, 40, edge, i, false);
        block(r, 0, 0, 22, 2, 1820, 4, trim);
        block(bank, 0, 94 * i, 33, 3000, 1, 6, trim);
        break;
      case 15:
        r = rig(i, 0, i * 82, z, 0);
        rib(r, 2600, 77, 95, edge, i, false);
        block(r, 0, 29, 47, 2400, 3, 3, i % 4 ? trim : glow);
        break;
    }
  }
  // Three-dimensional dais with a separate toe kick and edge light.
  const deck = group(scene, x, y, 0),
    depth = j.wall ? 644 : 303;
  const plinth = group(deck, 0, 0, -depth / 2 - 23);
  const baseMat = type === 1 || type === 5 || type === 14 ? steel : edge;
  const round = !j.wall && [3, 8, 9, 12].includes(type);
  function plinthBand(width, d, top, h, m) {
    if (!round) return block(plinth, 0, top - h / 2, 0, width, h, d, m, Math.min(10, h * 0.4));
    const o = mesh(plinth, new T.CylinderGeometry(width / 2, width / 2, h, 96), m, 0, top - h / 2, 0);
    o.scale.z = d / width;
    return o;
  }
  plinthBand(span * 0.9, depth * 0.94, -12, 174, wall);
  plinthBand(span, depth, 0, 22, baseMat);
  plinthBand(span, depth, -19, 4, glow);
  plinthBand(span * 0.95, depth * 0.96, -31, 5, trim);
  block(scene, 0, y - 131, -562, 4000, 105, 911, wall);
  return (t, incoming, reveal, action, flash) => {
    for (const { g, i, X, Y, Z, angle } of tracks) {
      const wave = Math.sin(i * 0.47 + dir * t * 0.87),
        lift = ease(reveal, Math.abs(i) * 0.022, 0.73 + Math.abs(i) * 0.02);
      if (type === 0 || type === 7 || type === 11)
        g.position.y = Y - (1 - lift) * 331 + wave * (type === 11 ? 128 : 18) + flash * 25;
      if ([1, 4, 5, 10, 14].includes(type))
        g.rotation.y = 0.32 * dir + wave * 0.19 + incoming * (1 - reveal) * 0.86;
      if ([2, 6, 15].includes(type)) {
        g.position.z = Z + wave * 65;
        g.position.x = X + dir * 135 * (reveal + action - 1);
      }
      if ([3, 8, 12].includes(type))
        g.rotation.z = (angle + dir * (16 * reveal + 10 * action + wave * 1.6)) * rad;
      if (type === 9) g.rotation.y = -i * 0.111 + wave * 0.26;
      if (type === 13) g.position.y = wave * 142;
    }
    bank.position.x = x * 0.62 + dir * (1 - reveal) * 135;
  };
}
function motion(j, i, t, steps) {
  const { reveal: r, first: a, action: b, pulse: c } = steps,
    sign = i ? 1 : -1;
  const f = 1 - r,
    u = Math.sin(Math.PI * r),
    v = Math.sin(Math.PI * b),
    p = 1 - a;
  // Product-local tracks in studio units. Turns are displaced around the
  // centre of mass. A resting unit pitches about the hinge rather than sliding.
  const moves = {
    curtain: [-97 * f, 41 * u, 67 * p, -10 * u],
    hinge: [0, 0, 0, 0],
    fan: [sign * 44 * f, 0, -63 * f, 0],
    track: [165 * f, 0, 40 * u, 0],
    focus: [-50 * u, 23 * v, 135 * p, -14 * u],
    split: [-sign * 61 * f, 21 * u, sign * 95 * f, -sign * 7 * v],
    sail: [-86 * f, 66 * u, 22 * v, 8 * u],
    crest: [73 * f, 58 * v, 105 * f, 7 * v],
    glide: [-160 * f, 0, 43 * f, -8 * u],
    answer: [sign * 30 * u, 41 * (i ? u : v), sign * 99 * u, sign * 14 * v],
    weave: [-sign * 248 * f, 19 * u, sign * 158 * u, sign * 16 * u],
    bow: [sign * 34 * v, 66 * u, 39 * u, 14 * v],
    page: [70 * f, 0, 86 * u, -19 * u],
    print: [-38 * f, 66 * p, 109 * f, 0],
    shelve: [72 * f, 79 * f, -70 * f, 5 * u],
    prism: [62 * u, 57 * v, 52 * u, 10 * v],
    sweep: [-96 * f, 24 * u, 75 * u, 11 * u],
    float: [0, 13 * u, 0, 0],
    latch: [91 * f, 22 * p, 0, -6 * v],
    dial: [37 * u, 74 * u, 66 * v, 17 * u],
    lock: [-33 * v, 128 * f, -119 * f, 0],
    pass: [sign * 57 * v, 28 * u, sign * 100 * v, sign * 5 * v],
    pan: [144 * f, 26 * v, 63 * f, 0],
    express: [-200 * f, 0, -89 * f, 0],
    silk: [23 * v, 22 * u, 87 * f, 6 * v],
    race: [sign * 81 * f, 0, sign * 136 * u, 0],
    curve: [113 * u, 29 * v, -73 * u, 6 * u],
    turn: [0, 0, 0, 0],
    expose: [sign * 22 * u, 40 * v, sign * 80 * f, sign * 9 * u],
    drawer: [0, 0, -144 * f, 0],
    crease: [-21 * u, 0, 80 * u, -16 * u],
    peel: [60 * f, 49 * v, 15 * u, 15 * v],
    press: [39 * f, 73 * f, 39 * v, 0],
    amp: [sign * 36 * v, 53 * u, sign * 112 * p, -10 * v],
    swap: [-sign * 286 * f, 44 * u, sign * 152 * u, sign * 13 * u],
    relay: [65 * u, 0, 44 * v, 13 * u],
    sunset: [0, 0, 0, 0],
    veil: [-29 * u, 86 * f, 29 * u, -13 * u],
    sun: [-42 * f, 41 * v, 56 * f, 9 * v],
    handoff: [-sign * 246 * f, 35 * u, sign * 143 * u, sign * 9 * v],
    lanes: [sign * 81 * f, 23 * u, sign * 75 * v, 0],
    escalate: [sign * 11 * v, (i ? 118 : 67) * f, -81 * f, sign * 12 * u],
    calibrate: [0, 31 * u, 87 * u, 4 * v],
    scan: [-58 * v, 0, 140 * f, 0],
    balance: [23 * v, 36 * u, -29 * v, 13 * v],
    desk: [0, 0, 0, 0],
    window: [138 * f, 0, 76 * f, 0],
    close: [sign * 99 * f, 19 * u, -60 * f, sign * 9 * u],
  };
  return moves[j.move];
}
export async function shoot(j, encode) {
  const lead = await image("/scripts/brands/iphones-la.png");
  for (const [family, file] of [
    ["Label", "lab/barlow-900"],
    ["Display", "barlow-condensed-700"],
    ["Satoshi", "satoshi-700"],
  ]) {
    document.fonts.add(
      await new FontFace(family, "url(/assets/fonts/" + file + ".woff2)", {
        weight: family === "Satoshi" ? "700" : "400",
      }).load(),
    );
  }
  const size = 1080,
    renderer = new T.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setSize(size, size);
  renderer.setClearColor("#0b1424");
  renderer.debug.onShaderError = (gl, program, v, f) => {
    throw Error(gl.getProgramInfoLog(program) + gl.getShaderInfoLog(v) + gl.getShaderInfoLog(f));
  };
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera((2 * Math.atan(500 / 2160)) / rad, 1, 8, 6600);
  const [base, hot] = j.colours;
  const tint = (a, b, f) => "#" + new T.Color(a).lerp(new T.Color(b), f).getHexString();
  const stock = {
    wall: solids(tint(base, "#03060c", 0.58), 3),
    edge: solids(tint(base, hot, 0.048)),
    trim: solids(tint(hot, base, 0.41)),
    steel: solids(tint(base, "#607187", 0.16), 1),
    glow: solids(hot, 2),
  };
  const signsScene = new T.Scene(),
    typeCam = cam.clone();
  renderer.autoClear = false;
  const land = signs(signsScene, j, lead, stock),
    animate = scenery(scene, j, land, stock);
  const { x, y, h, span, moving } = land;
  const twins = j.models.length === 2;
  const cast = await Promise.all(
    j.models.map(async (id, i) => {
      const rig = group(scene),
        dev = await model(rig, j, id, lead);
      const { mac, width, height, add, root } = dev;
      const sc = Math.min(
        (mac ? h * 1.055 : h) / (height + add),
        mac
          ? (span - 51) / (add ? boxes[j.box].size[0] : width)
          : twins
            ? (span * 0.419) / width
            : (span * 0.803) / width,
      );
      root.scale.setScalar(sc);
      root.position.set(0, ((-height + add) * sc) / 2, mac ? -25 * sc : 0);
      const offset = twins ? (i ? 1 : -1) * Math.min(h * 0.304, span * 0.246) : 0;
      const shade = shadow(
        scene,
        x + offset,
        y + 1,
        mac ? -288 : -128,
        sc * width * 1.91,
        mac ? 527 : 121,
        0.96,
        true,
      );
      const contact = shadow(
        scene,
        x + offset,
        y + 1.3,
        mac ? -288 : -128,
        sc * width * 1.27,
        mac ? 353 : 53,
        0.94,
        true,
      );
      return { ...dev, offset, sc, rig, shade, contact };
    }),
  );
  const out = canvas(size, size),
    ctx = out.getContext("2d", { alpha: false }),
    marks = canvas(size, size);
  const cg = marks.getContext("2d");
  window.PgfxMark.draw(cg, size, size);
  if (j.credit) {
    cg.font = "700 14px Satoshi";
    cg.textAlign = "center";
    cg.fillStyle = "#050710ef";
    cg.fillRect(0, 1058, 1080, 22);
    cg.fillStyle = "white";
    cg.fillText(j.credit, 540, 1074, 940);
  }
  const [first, reveal, accent, close] = j.cues.times;
  function paint(frame) {
    const t = frame / 30;
    const a = ease(t, 0, first),
      r = ease(t, first * 0.35, reveal + 0.23),
      b = ease(t, reveal - 0.14, accent + 0.14),
      c = ease(t, accent, close + 0.05);
    const flash = bell(t, close, 0.19),
      act = bell(t, accent, 0.29);
    clock.value = t * 0.83 + j.n * 0.45 + 0.23 * act;
    animate(t, a, r, b, flash);
    for (const [i, d] of cast.entries()) {
      const { rig, hinge, panel, mac, sc, height, add, offset, shade, contact } = d;
      const local = ease(t, first * (i ? 0.62 : 0.26), reveal + (i ? 0.22 : -0.02));
      const [dx, dy, dz, roll] = motion(j, i, t, { reveal: local, first: a, action: b, pulse: c });
      const dir = twins ? (i ? 1 : -1) : 1,
        sgn = Math.sign(j.turn),
        angle = mac ? 0 : (twins ? dir : -sgn) * 3.2;
      const zRot = (dir * j.bank * (1 - local) + roll + angle * c) * rad;
      const foot = mac ? 0 : Math.abs(Math.sin(zRot)) * sc * d.width * 0.5;
      rig.position.set(x + offset + dx, y + sc * (height + add) * 0.5 + dy + foot, (mac ? -297 : -123) + dz);
      const end = mac
        ? j.n === 18
          ? 9
          : j.n === 46
            ? -9
            : sgn * 4
        : twins
          ? -dir * (9 + j.take * 2)
          : sgn * (7 + j.take * 4);
      const start = dir * j.turn;
      const swing = (j.take + 1) * (mac ? 2.5 : 5) * dir * Math.sin(b * Math.PI);
      rig.rotation.order = "ZXY";
      rig.rotation.y = (start * (1 - local) + end * local + swing + sgn * (c - 1) * 6) * rad;
      rig.rotation.z = zRot;
      if (mac) {
        const open = ease(t, j.n === 2 ? 0.19 : 0.03, j.n === 28 ? first + 0.25 : reveal - 0.1);
        hinge.rotation.x = ((j.n === 2 ? 76 : j.n === 37 ? 24 : j.n === 46 ? 50 : 36) * (1 - open) + 5) * rad;
        panel.draw(t);
      }
      for (const m of [shade, contact]) {
        m.position.x = rig.position.x;
        m.material.opacity = 1 - dy / 186;
      }
    }
    for (const [ob, slot, vy] of moving) {
      const cue = slot === 3 ? close : j.cues.points[slot];
      const ring = bell(t, cue, 0.22);
      ob.position.y = -vy + ring * (slot === 3 ? 4 : 7);
      ob.position.z = (slot === 3 ? 18 : 0) + ring * 27;
      ob.rotation.x = ring * 0.108;
      if (slot < 3) {
        const travel = 1 - ease(t, first * 0.55 + slot * 0.09, reveal - 0.14 + slot * 0.09);
        ob.rotation.y = travel * (j.n % 2 ? -0.092 : 0.092);
        ob.position.z += travel * 17;
      }
    }
    const zoom = 1 - ease(t, first * 0.22, reveal + 0.17);
    const actor = cast[0],
      spot = actor.rig.position;
    const crop = j.focus > 0.68 ? -0.13 * actor.width * actor.sc : 0;
    const target = new T.Vector3(spot.x + crop, spot.y + (j.focus - 0.5) * h, spot.z).multiplyScalar(zoom);
    const arc =
      (j.yaw * rad * 0.71 + actor.rig.rotation.y * 0.41) * (1 - 0.61 * a) * zoom +
      Math.sin(b * Math.PI) * rad * (j.take - 1) * 1.45;
    const rise = (j.elevation * zoom * (1 - 0.5 * a) + 4.1) * rad;
    const dist = 2160 - (j.wall ? 1000 : 1295 + 46 * j.take) * zoom - 29 * act;
    cam.position.set(Math.sin(arc) * Math.cos(rise), Math.sin(rise), Math.cos(arc) * Math.cos(rise));
    cam.position.multiplyScalar(dist).add(target);
    cam.lookAt(target);
    // A separate camera pass on the same set keeps the CTA, typography and
    // plates in frame throughout the macro track. They retain physical depth.
    const anchor = zoom * (twins && Math.abs(x) < 60 ? 0 : x);
    cam.setViewOffset(size, size, -anchor * 1.08, (y + h * 0.5) * zoom * 1.08, size, size);
    renderer.clear();
    renderer.render(scene, cam);
    renderer.clearDepth();
    typeCam.position.set(j.yaw * 5.1 * zoom, 60 + 82 * zoom, 2160);
    typeCam.lookAt(0, 0, 0);
    renderer.render(signsScene, typeCam);
    ctx.drawImage(renderer.domElement, 0, 0);
    ctx.drawImage(marks, 0, 0);
  }
  const save = (dest, data) =>
    fetch("/save/" + dest, { method: "POST", body: data }).then((r) => {
      if (!r.ok) throw Error("save failed");
    });
  const poster = Math.min(226, Math.round(30 * (close + 0.44)));
  const still = async (i) => {
    paint(i);
    await save(j.id + "-" + i + ".jpg", await new Promise((r) => out.toBlob(r, "image/jpeg", 0.96)));
  };
  if (!encode) {
    for (const i of [9, 42, 118, poster]) await still(i);
  } else {
    const M = window.Mp4Muxer;
    const mux = new M.Muxer({
      target: new M.ArrayBufferTarget(),
      video: { codec: "avc", width: size, height: size, frameRate: 30 },
      fastStart: "in-memory",
    });
    let err;
    const enc = new VideoEncoder({
      output: (chunk, meta) => mux.addVideoChunk(chunk, meta),
      error: (e) => {
        err = e;
      },
    });
    enc.configure({
      codec: "avc1.640034",
      width: size,
      height: size,
      framerate: 30,
      bitrate: 5400000,
      latencyMode: "quality",
    });
    for (let i = 0; i < 240; i++) {
      while (enc.encodeQueueSize > 5 && !err) await new Promise((r) => setTimeout(r, 4));
      if (err) throw err;
      paint(i);
      const f = new VideoFrame(out, { timestamp: Math.round((i * 1e6) / 30), duration: 33333 });
      enc.encode(f, { keyFrame: i % 30 === 0 });
      f.close();
    }
    await enc.flush();
    enc.close();
    mux.finalize();
    await save(j.id + ".mp4", new Blob([mux.target.buffer]));
  }
  const gl = renderer.getContext(),
    info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
  renderer.dispose();
  return { gpu, poster, marks: land.marks };
}
