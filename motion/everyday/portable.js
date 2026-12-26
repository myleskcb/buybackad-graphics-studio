// Use the studio's actual 3° Cinema views. A catalog photo with no exact
// model + finish match keeps the normal tabletop camera.
import { orbit, byId } from "../cinema/models.js";
export const devices = {
  pro: ["mac", "qs-macbook-pro-16-m5", "book-pro-16", "silver"],
  air: ["mac", "qs-macbook-air-15-m5", "book-air-15", "sky-blue"],
  gold: ["mac", "qs-macbook-air-15-m5", "book-air-15", "starlight"],
  tablet: ["ipad", "qs-ipad-air-13-m4", "tab-air-13", "blue"],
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
  v.src = new URL("../cinema/" + orbit(name), import.meta.url).href;
  await loaded;
  // Dissolve only the empty border of the Cinema plate. A hard edge on
  // the source square would show through arches and wide landscape sets.
  const matte = document.createElement("canvas");
  matte.width = matte.height = 480;
  const ctx = matte.getContext("2d");
  const masks = [ctx.createLinearGradient(0, 0, 480, 0), ctx.createLinearGradient(0, 0, 0, 480)];
  masks.forEach((g, i) => {
    const margin = i ? 0.104 : 0.05;
    g.addColorStop(0, "transparent");
    g.addColorStop(margin, "black");
    g.addColorStop(1 - margin, "black");
    g.addColorStop(1, "transparent");
  });
  const frames = [];
  for (let i = 0; i < 120; i++) {
    const seek = wait("seeked");
    v.currentTime = (i + 0.25) / 24;
    await seek;
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(v, 0, 0, 480, 480);
    ctx.globalCompositeOperation = "destination-in";
    for (const g of masks) {
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 480, 480);
    }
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
