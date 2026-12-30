import { boxes } from "./box-catalog.js";
import { sets, chooseBox, isCarton, isMacPair, macDevices, namedMacs } from "./box-selection.js";
import { boxFrame, boxPose, prepareCarton } from "./box-view.js";

// Studio catalogue and turn frames, plus Cycles renders of iPads and MacBooks.
// Each cut-out is an actual view. The small roll below is in addition to its camera angle.
const views = {
  air: ["ipad-air-11-blue-screen-26", "iPad Air 11″", "Blue"],
  airback: ["ipad-air-13-blue-back-31", "iPad Air 13″", "Blue"],
  airviolet: ["ipad-air-11-purple-screen-15", "iPad Air 11″", "Purple"],
  azure: ["ipad-a16-blue-screen-8", "iPad A16", "Blue"],
  berry: ["ipad-a16-pink-screen-26", "iPad A16", "Pink"],
  black: ["macbook-pro-16-space-black-screen-12", "MacBook Pro 16″", "Space Black"],
  blue: ["iphone-16-ultramarine-back", "iPhone 16", "Ultramarine"],
  bronze: ["iphone-16-pro-max-desert-screen-24-008", "iPhone 16 Pro Max", "Desert"],
  copper: ["iphone-17-pro-max-cosmic-orange-screen-27-111", "iPhone 17 Pro Max", "Cosmic Orange"],
  coral: ["ipad-a16-pink-back-24", "iPad A16", "Pink"],
  flame: ["iphone-17-pro-max-cosmic-orange-back-27-069", "iPhone 17 Pro Max", "Cosmic Orange"],
  glow: ["iphone-16-pro-max-white-screen-24-112", "iPhone 16 Pro Max", "White"],
  gold: ["iphone-16-pro-max-desert-back-21-053", "iPhone 16 Pro Max", "Desert"],
  ice: ["iphone-17-pro-max-silver-back", "iPhone 17 Pro Max", "Silver"],
  lemon: ["ipad-a16-yellow-screen-18", "iPad A16", "Yellow"],
  macback: ["macbook-pro-14-silver-back-33", "MacBook Pro 14″", "Silver"],
  mini: ["ipad-mini-purple-screen-30", "iPad mini", "Purple"],
  miniback: ["ipad-mini-purple-back-25", "iPad mini", "Purple"],
  navy: ["iphone-17-pro-deep-blue-back", "iPhone 17 Pro", "Deep Blue"],
  night: ["macbook-air-15-midnight-screen-32", "MacBook Air 15″", "Midnight"],
  pearl: ["iphone-15-pro-white-back-24-052", "iPhone 15 Pro", "White"],
  pink: ["iphone-16-pink-back", "iPhone 16", "Pink"],
  pro: ["ipad-pro-11-space-black-screen-18", "iPad Pro 11″", "Space Black"],
  proback: ["ipad-pro-13-silver-back-22", "iPad Pro 13″", "Silver"],
  prohead: ["ipad-pro-11-space-black-screen-4", "iPad Pro 11″", "Space Black"],
  side: ["macbook-air-15-starlight-screen-39", "MacBook Air 15″", "Starlight"],
  silver: ["macbook-pro-14-silver-screen-24", "MacBook Pro 14″", "Silver"],
  sky: ["macbook-air-13-sky-blue-screen-29", "MacBook Air 13″", "Sky Blue"],
  tangerine: ["iphone-17-pro-max-cosmic-orange-back-27-051", "iPhone 17 Pro Max", "Cosmic Orange"],
  teal: ["iphone-16-teal-back", "iPhone 16", "Teal"],
  white: ["iphone-16-pro-white-back-24-068", "iPhone 16 Pro", "White"],
};

// A gap in units of the tallest device, then [view, relative height, roll in degrees, layer].
// One composition key travels with the ad, including a product lock or a video handoff.
const groups = {
  "mix-berry-pro-ice-flame": [0.09, ["berry",0.93,-6,0], ["pro",1,-2,1], ["ice",0.87,2,3], ["flame",0.87,7,2]],
  "mix-teal-berry": [-0.114, ["teal",0.77,-6,1], ["berry",1,4,0]],
  "mix-tangerine-pro": [-0.115, ["tangerine",0.76,-5,1], ["pro",1,4,0]],
  "mix-air-ice": [-0.12, ["air",1,-6,0], ["ice",0.78,4,1]],
  "mix-ice-mini": [-0.14, ["ice",0.82,-5,2], ["mini",1,6,0]],
  "mix-pro-copper": [-0.115, ["pro",1,-3,0], ["copper",0.8,6,1]],
  "mix-blue-lemon": [-0.12, ["blue",0.76,-7,2], ["lemon",1,3,0]],
  "mix-mini-ice": [-0.12, ["mini",1,-5,0], ["ice",0.8,4,2]],
  "mix-ice-air": [-0.114, ["ice",0.77,-6,1], ["air",1,3,0]],
  "mix-navy-lemon-pearl": [-0.155, ["navy",0.79,-8,1], ["lemon",1,0,0], ["pearl",0.8,8,2]],
  "mix-teal-air": [-0.1, ["teal",0.79,-9,1], ["air",1,3,0]],
  "mix-prohead-flame": [-0.12, ["prohead",1,0,0], ["flame",0.75,6,1]],
  "mix-teal-airviolet-tangerine": [-0.07, ["teal",0.84,-6,2], ["airviolet",1,0,0], ["tangerine",0.84,6,1]],
  "mix-air-tangerine": [0.11, ["air",1,-4,1], ["tangerine",0.88,4,2]],
  "mix-pro-flame": [-0.135, ["pro",1,-4,0], ["flame",0.76,7,1]],
  "mix-teal-glow": [-0.055, ["teal",0.94,-6,2], ["glow",1,4,0]],
  "mix-gold-white": [-0.055, ["gold",1,-6,0], ["white",0.94,6,1]],
  "mix-navy-ice-pink": [-0.11, ["navy",0.91,-7,0], ["ice",1,0,2], ["pink",0.91,7,1]],
  "mix-ice-bronze": [-0.04, ["ice",1,-4,2], ["bronze",1,5,0]],
  "mix-glow-white": [-0.065, ["glow",1,-6,0], ["white",0.94,6,1]],
  "mix-tangerine-ice": [-0.075, ["tangerine",1,-4,0], ["ice",1,4,1]],
  "mix-teal-pink": [-0.065, ["teal",1,-5,0], ["pink",1,5,1]],
  "mix-pearl-flame": [-0.055, ["pearl",0.94,-4,0], ["flame",1,5,2]],
  "mix-blue-ice-pink": [-0.108, ["blue",0.94,-7,0], ["ice",1,0,2], ["pink",0.94,7,1]],
  "mix-pro-mini": [-0.167, ["pro",1,-5,0], ["mini",0.79,5,2]],
  "mix-proback-prohead-airback": [-0.13, ["proback",1,-4,0], ["prohead",0.91,2,1], ["airback",0.97,5,0]],
  "mix-air-mini": [-0.164, ["air",1,-4,0], ["mini",0.81,6,1]],
  "mix-miniback-lemon": [-0.172, ["miniback",0.82,-6,2], ["lemon",1,4,0]],
  "mix-berry-air": [-0.17, ["berry",0.91,-6,0], ["air",1,5,2]],
  "mix-pro-lemon": [-0.18, ["pro",1,-5,0], ["lemon",0.92,6,1]],
  "mix-mini-berry-airviolet": [0.065, ["mini",0.8,-4,0], ["berry",0.93,0,1], ["airviolet",1,5,2]],
  "mix-coral-azure": [-0.18, ["coral",0.92,-7,0], ["azure",1,4,1]],
  "mix-mini-pro-lemon": [0.063, ["mini",0.8,-5,0], ["pro",1,0,2], ["lemon",0.94,5,1]],
  "mix-macback-black": [-0.18, ["macback",0.89,0,0], ["black",1,0,1]],
  "mix-side-macback": [-0.12, ["side",1,0,0], ["macback",0.89,0,1]],
  "mix-sky-silver": [0.035, ["sky",0.87,0,0], ["silver",1,0,1]],
  "mix-black-night": [0.035, ["black",1,0,0], ["night",0.92,0,1]],
  "mix-sky-black-night": [0.072, ["sky",0.91,0,0], ["black",1,0,1], ["night",0.96,0,2]],
  "mix-sky-black": [-0.25, ["sky",0.94,0,1], ["black",1,0,0]],
  "mix-black-silver": [0.08, ["black",1,0,0], ["silverDesktop",0.9,0,1]],
};

for(const [id,box] of Object.entries(boxes)){
  views["carton-"+id]=[box.file,box.model,box.finish];
}
const macSolos = [];
for(const [key,[,,...ids]] of Object.entries(sets)){
  if (isMacPair(key)) {
    const [box,view] = ids;
    if (view.endsWith("Desktop")) {
      const [file,model,finish] = views[macDevices[box]];
      views[view] = [file+"-desktop",model,finish];
    }
    macSolos.push("mix-"+view);
    groups["mix-"+view] = [0,[view,1,0,0]];
    // Share a baseline. Only the box turns, leaving the screen legible.
    groups[key]=[.035,["carton-"+box,1,0,0],[view,.85,0,1]];
    continue;
  }
  const height=id=>boxes[id].size?.[1]||1;
  const max=Math.max(...ids.map(height));
  groups[key]=[.045,...ids.map((id,i)=>["carton-"+id,height(id)/max,0,i])];
}

// Empty slots keep the normal rotation of solo products, native 3D turns and other models.
const choices = {
  both: ["mix-berry-pro-ice-flame", "mix-teal-berry", "mix-tangerine-pro", "mix-air-ice", "mix-ice-mini", "mix-pro-copper", "mix-blue-lemon", "mix-mini-ice", "mix-ice-air", "mix-navy-lemon-pearl", "mix-teal-air", "mix-prohead-flame", "mix-teal-airviolet-tangerine", "mix-air-tangerine", "mix-pro-flame"],
  iphone: ["mix-teal-glow", null, "mix-gold-white", null, "mix-navy-ice-pink", "mix-ice-bronze", null, "mix-glow-white", "mix-tangerine-ice", null, "mix-teal-pink", "mix-pearl-flame", null, "mix-blue-ice-pink", null],
  ipad: ["mix-pro-mini", "mix-proback-prohead-airback", null, "mix-air-mini", "mix-miniback-lemon", "mix-berry-air", "mix-pro-lemon", null, "mix-mini-berry-airviolet", "mix-coral-azure", "mix-mini-pro-lemon", null],
  mac: ["mix-silver", "mix-sky-silver", null, "mix-side-macback", null, "mix-black-night", "mix-macback-black", "mix-sky-black", "mix-sky-black-night", null, "mix-black-silver"],
};

export function namesBoth(text) {
  return /\biphones?(?:\b|(?=\d))/i.test(text) && /\bipads?(?:\b|(?=\d))/i.test(text);
}

export const mixIds = key => Object.hasOwn(groups, key)
  ? groups[key].slice(1).map(([name]) => "sub-" + views[name][0]) : [];

export function productLine(st) {
  return namesBoth([st.headline, st.feed_line ?? st.tag].join(" ")) ? "both" : st.subject || "iphone";
}

/** Use the copy before any picture defaults. A single locked picture can't fulfil a two-product brief. */
export function deviceMix(st, seed, picked = false) {
  const text = [st.headline, st.feed_line ?? st.tag].join(" ");
  const line = productLine(st), both = line === "both";
  const held=st.art_lock_product && st.art_product;
  // Quick ad pins the actual products from the previous ad, including
  // cartons. Recover the group to keep its sizing and motion.
  if (!st.season_stage && (held || st.pin_phones?.length)) {
    const pin = st.pin_phones?.length && Object.keys(sets).find(k => sets[k][0]===line && mixIds(k).join()===st.pin_phones.join());
    const key = pin || held;
    if (isCarton(key) && sets[key][0]===line) {
      if (isMacPair(key) && st.box_view==="boxes") return "box-"+sets[key][2];
      if (isMacPair(key) && st.box_view==="device") return "mix-"+sets[key][3];
      if (st.box_view!=="device") return key;
    }
  }
  const carton=chooseBox(st,line,seed>>>0,picked);
  if(carton)return carton;
  if (!Object.hasOwn(choices, line)) return "";
  const list = choices[line];
  if (line === "mac" && !st.season_stage && st.box_view !== "boxes") {
    if (macSolos.includes(held)) return held;
    const pin = st.pin_phones?.length === 1 && macSolos.find(k => mixIds(k)[0] === st.pin_phones[0]);
    if (pin) return pin;
  }
  if (line === "iphone" && Array.isArray(st.pin_phones) && st.pin_phones.length && !st.season_stage) {
    const pin = list.find(k => k && mixIds(k).join() === st.pin_phones.join());
    if (pin) return pin;
  }
  if (st.art_lock_product && list.includes(st.art_product) && st.art_product) return st.art_product;
  const n = seed >>> 0;
  if (both) {
    // The holiday stages have exactly two marks on the table.
    const pool = st.season_stage ? list.filter(k => groups[k].length === 3) : list;
    return pool[n % pool.length];
  }
  // Keep manual picks, stock-specific ads, native portrait plates and the shop's staged films.
  const range = /\b(?:pro|air|mini)\b.*\b(?:pro|air|mini)\b/i.test(st.headline);
  if (picked || st.art_lock_product || st.season_stage || st.art === "portrait" || /\bneo\b/i.test(text)) return "";
  if (line === "mac") {
    if (st.pin_phones?.length || st.phones?.some(id => String(id).startsWith("upload-"))) return "";
    const named = namedMacs(st);
    if (named) {
      const available = named.filter(id => macDevices[id]);
      if (available.length && st.box_view !== "boxes") {
        const id = available[n % available.length];
        const color = id.startsWith("mbp") && Math.floor(n / available.length) % 4 === 2;
        return "mix-"+macDevices[id]+(color ? "Desktop" : "");
      }
      return named.length && !st.box_view ? "box-"+named[n%named.length] : "";
    }
  }
  if (!range && /\b(?:iphone\s*\d+|ipad\s+(?:air|pro|mini)|macbook\s+(?:pro|air))\b/i.test(st.headline)) return "";
  const choice = list[n % list.length];
  if (line === "iphone" && /\b(?:two|2|dos)\s+iphones\b/i.test(text)) {
    const pairs = list.filter(k => k && groups[k].length === 3);
    return pairs.includes(choice) ? choice : pairs[n % pairs.length];
  }
  return choice || "";
}

// Mixed compositions and individual pictures share the same 30-day cache.
// Bump with ASSET_REV in app.js whenever a cutout is replaced in place.
export const CUTOUT_REV = "20261229android";
const images = new Map();
export async function mixReady(key, phones) {
  if (!Object.hasOwn(groups, key)) return;
  await Promise.all(groups[key].slice(1).map(([name]) => {
    if (!images.has(name)) {
      const [file, model, finish] = views[name], img = new Image();
      img.src = new URL("../assets/cutouts/" + file + ".webp?v=" + CUTOUT_REV, import.meta.url).href;
      const item = { img, meta: { id: "sub-" + file, model, finish, flat: true, metal: "#888888" } };
      item.ready = img.decode().then(() => {
        item.meta.w = img.naturalWidth;
        item.meta.h = img.naturalHeight;
      }).catch(e => { images.delete(name); throw e; });
      images.set(name, item);
    }
    const asset = images.get(name);
    return asset.ready.then(async () => {
      if(phones)phones[asset.meta.id]=asset;
      if (name.startsWith("carton-") && location.pathname.includes("/motion/")) {
        await prepareCarton(asset,name.slice(7));
      }
    });
  }));
}

// Both painters measure the rotated silhouettes before fitting the group into the available space.
function layout(key) {
  const [gap, ...parts] = groups[key];
  let x = 0;
  const items = parts.map(([name, h, roll, layer]) => {
    const asset = images.get(name);
    if (!asset?.meta.w) throw new Error("Product view unavailable: " + name);
    const w = h * asset.meta.w / asset.meta.h, angle = roll * Math.PI / 180;
    const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
    const width = w * c + h * s, height = h * c + w * s;
    const cx = x + width / 2;
    x += width + gap;
    return { asset, cx, height, w, h, angle, roll, layer };
  });
  return { items, width: x - gap, height: Math.max(...items.map(it => it.height)) };
}

export function mixAssets(key, assets) {
  if (!Object.hasOwn(groups, key)) return assets;
  const ids = mixIds(key);
  if (ids.every(id => assets.phones?.[id])) return assets;
  const phones = { ...assets.phones };
  for (const { asset } of layout(key).items) phones[asset.meta.id] = asset;
  return { ...assets, phones };
}

export function placeMix(ad) {
  const { items } = layout(ad.st.device_mix);
  const order = [];
  for (const { asset, cx, height, h, roll, layer } of items) {
    const i = ad.phones.findIndex(p => p.meta.id === asset.meta.id);
    const q = ad.phones[i];
    q.angle = roll;
    q.size = h / q.h;
    q.home = [cx, -height / 2];
    order.push({ i, layer });
  }
  ad.drawOrder = order.sort((a, b) => a.layer - b.layer).map(o => o.i);
}

// A direction moves the whole group as one object. Only the individual views are cached.
export function mixPicture(key, time = null, reuse = null, edge = 2048) {
  const { items, width, height } = layout(key);
  const scale = isCarton(key) ? Math.min(2048,edge) / Math.max(width,height) : Math.min(1600 / width, 1080 / height);
  const c = reuse || document.createElement("canvas");
  const cw = Math.ceil(width * scale), ch = Math.ceil(height * scale);
  if (c.width !== cw) c.width = cw;
  if (c.height !== ch) c.height = ch;
  const ctx = c.getContext("2d");
  ctx.resetTransform();
  ctx.clearRect(0, 0, cw, ch);
  ctx.imageSmoothingQuality = "high";
  ctx.scale(scale, scale);
  // A wide carton and a narrow one have different foreshortening. Centre
  // the visible group each frame while keeping their centres fixed relative
  // to one another. No per-frame zoom or stretching of printed artwork.
  if (time != null && isCarton(key)) {
    let l = width, r = 0, top = height, bottom = 0;
    for (const p of items) {
      p.view = boxPose(p.asset, time, p.w * scale, p.h * scale);
      const hw = p.view ? p.view.width / scale / 2 : p.w / 2;
      const hh = p.view ? p.view.height / scale / 2 : p.h / 2;
      const cy = height - p.height / 2;
      l = Math.min(l, p.cx - hw);
      r = Math.max(r, p.cx + hw);
      top = Math.min(top, cy - hh);
      bottom = Math.max(bottom, cy + hh);
    }
    ctx.translate((cw / scale - l - r) / 2, (ch / scale - top - bottom) / 2);
  }
  for (const p of items.sort((a, b) => a.layer - b.layer)) {
    ctx.save();
    ctx.translate(p.cx, height - p.height / 2);
    ctx.rotate(p.angle);
    const frame = boxFrame(p.asset,time,p.w*scale,p.h*scale,p.view);
    const w=frame?frame.width/scale:p.w, h=frame?frame.height/scale:p.h;
    ctx.drawImage(frame?.image||p.asset.img,-w/2,-h/2,w,h);
    ctx.restore();
  }
  return c;
}
