// Use the studio's actual 3° Cinema views. A catalog photo with no exact
// model + finish match keeps the normal tabletop camera.
import { orbit, byId } from "../cinema/models.js";
export const devices = {
  pro: ["mac", "qs-macbook-pro-16-m5", "book-pro-16", "silver"],
  air: ["mac", "qs-macbook-air-15-m5", "book-air-15", "sky-blue"],
  gold: ["mac", "qs-macbook-air-15-m5", "book-air-15", "starlight"],
  tablet: ["ipad", "qs-ipad-air-13-m4", "tab-air-13", "blue"],
  basePad: ["ipad", "qs-ipad-11-a16", "tab-a16", "blue"],
  proPad: ["ipad", "qs-ipad-pro-13-m5", "tab-pro-13", "silver"],
  mini: ["ipad", "qs-ipad-mini-7-a17-pro", "tab-mini", "purple"],
};
function model(st) {
  if (st.phones?.length !== 1) return;
  const id = st.phones[0];
  for (const [subject, file, key] of Object.values(devices)) {
    const prefix = "sub-" + file + "--";
    if (subject !== st.subject || !id.startsWith(prefix)) continue;
    const name = key + "-" + id.slice(prefix.length);
    if (Object.hasOwn(byId, name)) return name;
  }
}

let last;
export function turnFor(st) {
  return last && model(st) === last.name ? last.frames : null;
}
export function prepareTurn(st) {
  const name = model(st);
  if (!name) return;
  if (last?.name === name) return last.ready;
  const entry = (last = { name });
  entry.ready = load(name)
    .then((frames) => (entry.frames = frames))
    .catch((e) => {
      if (last === entry) last = null;
      throw e;
    });
  return entry.ready;
}
async function load(name) {
  // Without byte ranges a seek can "succeed" at frame zero. Decode the
  // five-second turn from a local Blob so all 120 poses are seekable.
  const response = await fetch(new URL("../cinema/" + orbit(name), import.meta.url));
  if (!response.ok) throw Error("Missing Cinema turn for " + name);
  const src = URL.createObjectURL(await response.blob());
  try {
    return await decodeTurn(name, src);
  } finally {
    URL.revokeObjectURL(src);
  }
}
async function decodeTurn(name, src) {
  const v = document.createElement("video");
  const wait = (event) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error("Cinema preview timed out")), 12000);
      v["on" + event] = () => {
        clearTimeout(timer);
        resolve();
      };
      v.onerror = () => {
        clearTimeout(timer);
        reject(Error("Missing Cinema turn for " + name));
      };
    });
  const loaded = wait("loadeddata");
  v.muted = true;
  v.preload = "auto";
  v.src = src;
  await loaded;
  const { orbitOutline } = await import("../cinema/displays.js");
  const matte = document.createElement("canvas");
  matte.width = matte.height = 480;
  const ctx = matte.getContext("2d");
  const frames = [];
  for (let i = 0; i < 120; i++) {
    const seek = wait("seeked");
    v.currentTime = (i + 0.25) / 24;
    await seek;
    if (Math.floor(v.currentTime * 24) !== i) throw Error("Unseekable Cinema turn for " + name);
    // Clip to the actual display and deck, not a feathered video rectangle.
    ctx.clearRect(0,0,480,480);
    ctx.save();
    ctx.beginPath();
    for (const polygon of orbitOutline(name,i)) {
      polygon.forEach(([u,v],j) => j ? ctx.lineTo(u*480,v*480) : ctx.moveTo(u*480,v*480));
      ctx.closePath();
    }
    ctx.clip();
    ctx.drawImage(v, 0, 0, 480, 480);
    ctx.restore();
    frames.push(await createImageBitmap(matte));
  }
  v.removeAttribute("src");
  v.load();
  return frames;
}
export function paintTurn(c, stage, p, pos, k) {
  const index = ((((pos.yaw * 60) / Math.PI) % 120) + 120) % 120;
  const x = 500 + pos.x,
    y = 282 + pos.y,
    size = 439 * pos.scale;
  c.save();
  c.translate(x, y);

  const draw = (i) => c.drawImage(stage.turn[i % 120], -size / 2, -size / 2, size, size);
  draw(Math.floor(index));
  c.globalAlpha = index % 1;
  draw(Math.ceil(index));
  c.restore();
  p.home = [k * x, k * y];
  p.size = (k * size) / p.w;
  return [x - size / 2, y - size / 2, x + size / 2, y + size / 2].map((n) => n * k);
}
