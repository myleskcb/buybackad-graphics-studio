// Loaded only by the local iPhones LA proof renderer. Never import this from
// the maker or put it in motion/. The customer's edition stays reproducible.
export const stableMinor = 0;
export const stable = "1." + stableMinor;
export const candidate = "1." + (stableMinor + 1);
export const privateDir = ".render/iphones-la-" + candidate;
export const publicDir = ".render/everyday";

// An edition selects actual geometry, not just a different name or seed.
// Eight shapes × six framings × four treatments. The same source edition
// always replays identically regardless of batch order and --resume.
const shapes = ["vault", "ribbon", "fins", "orbit", "prism", "tideline", "louvers", "lens"];
const framings = [
  [345, 209, -0.32], [605, 355, 0.36], [500, 281, -0.03],
  [696, 251, -0.71], [360, 360, 0.57], [510, 180, 0.91],
];
export function houseSet(id) {
  if (typeof id !== "string" || !/^e(0[1-9]|[1-3]\d|4[0-8])[a-d]$/.test(id)) throw Error("Unknown shop edition " + id);
  const i = Number(id.slice(1, 3)) - 1;
  const shape = shapes[i % shapes.length], framing = Math.floor(i / shapes.length);
  const treatment = "abcd".indexOf(id[3]);
  const [cx, cy, axis] = framings[framing];
  const x = cx + [-83, 0, 94, -55][treatment];
  const y = cy + [60, 0, -55, -86][treatment];
  const angle = axis + [-0.86, 0, 0.51, 1.16][treatment];
  const stride = 42 + treatment * 10;
  // Match the structure across colours, release numbers and motion phases.
  // Changing only pitch or rotation cannot buy a second slot.
  const geometry = [shape, Math.round(x / 50), Math.round(y / 50)].join("/");
  return { shape, x, y, angle, stride, treatment, geometry,
    key: ["ipla", candidate, shape, framing, treatment].join("-") };
}

function paintSet(c, ad, m, { grad, halo }) {
  const { dark, ink, hot, s } = ad.stage;
  const { shape, x, y, angle, stride, treatment } = s.houseSet;
  const shift = (m.p + m.q + m.r + m.z - 2) * 18;
  const phase = m.t * 0.45 + treatment * 0.8;
  // Light follows the four measured poses. The display, copy, and moving
  // product stay on their existing planes, and the stage measures this set.
  c.save();
  c.translate(x + shift, y + 12 * Math.sin(phase));
  c.rotate(angle + 0.04 * Math.sin(phase));
  halo(c, 0, 0, 410, hot + "36", 0.74);
  c.strokeStyle = grad(c, -350, -200, 380, 215, [hot + "18", ink + "95", hot + "55", ink + "1e"]);
  c.fillStyle = grad(c, -310, 0, 370, 60, [dark + "00", hot + "49", ink + "14", dark + "51"]);
  c.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    const r = 98 + i * stride, offset = (i - 3.5) * stride * 1.7;
    c.beginPath();
    switch (shape) {
      case "vault":
        c.arc(0, 0, r, Math.PI, 2 * Math.PI);
        c.lineTo(r, 780); c.moveTo(-r, 0); c.lineTo(-r, 780);
        break;
      case "ribbon":
        c.moveTo(-850, offset);
        c.bezierCurveTo(-25, offset - 590, -shift, offset + 510, 850, offset - 170);
        break;
      case "fins":
        c.moveTo(offset - 150, -690); c.lineTo(offset + 60, 65);
        c.lineTo(offset - 140, 615); c.lineTo(offset - 60, 30); c.closePath();
        c.fill();
        break;
      case "orbit":
        c.ellipse(0, 0, r * 1.6, r * 0.63, i * 0.19, 0, 2 * Math.PI);
        break;
      case "prism":
        c.moveTo(0, -r); c.lineTo(1.4 * r, r); c.lineTo(-1.4 * r, r); c.closePath();
        break;
      case "tideline":
        c.moveTo(-800, offset);
        for (let j = -800; j <= 800; j += 160) {
          c.quadraticCurveTo(j + 80, offset + 56 * Math.sin(phase + i + j / 52), j + 160, offset);
        }
        break;
      case "louvers":
        c.roundRect(offset, -710, stride, 1420, 9);
        c.fill();
        break;
      case "lens":
        c.arc(0, 0, r, 0, Math.PI * 2);
        halo(c, r * Math.cos(phase + i), r * Math.sin(phase + i), 18, ink + "94", 1);
        break;
    }
    c.stroke();
  }
  c.restore();

  // The portable turn has a near-black matte. Keep it continuous while
  // leaving the moving set in the wings of its window.
  if (ad.stage.turn && ad.stage.layout.window) {
    const vignette = c.createRadialGradient(500, 282, 116, 500, 282, 315);
    // The Starlight turn ends with a dark screen over the keyboard.
    vignette.addColorStop(0, s.layout === "e28" ? ink + "84" : "#1c1008");
    vignette.addColorStop(0.56, "#1b100aee");
    vignette.addColorStop(1, "#06050600");
    c.fillStyle = vignette;
    c.fillRect(0, 0, 1000, 650);
  }
  if (s.layout === "e07") {
    c.fillStyle = grad(c, 0, 390, 0, 530, [dark + "00", dark]);
    c.fillRect(0, 390, 1000, 280);
  }
}

export function dressShopAd(ad, recipe, mark) {
  if (!ad.stage) return ad;  // let the existing stage check explain a rejected layout
  if (recipe.houseSet) {
    const set = houseSet(recipe.id);
    if (recipe.houseSet !== set.key || recipe.release !== candidate || !ad.stage.s.everyday ||
        ad.stage.s.clip || ad.groundImg || ad.groundClip) throw Error("Unexpected shop scenery " + recipe.id);
    ad.stage.s = { ...ad.stage.s, houseSet: set, ownSet: true, setArt: paintSet };
  }
  if (typeof mark?.draw !== "function") throw Error("Missing WeBuy.AD maker credit");
  const frame = ad.frame.bind(ad);
  ad.frame = (ctx, ...args) => {
    frame(ctx, ...args);
    mark.draw(ctx, ad.W, ad.H);
  };
  return ad;
}
