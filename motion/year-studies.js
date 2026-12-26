// Hand-selected FullAd kit. The general shuffle and dated releases keep their own catalogues.
import { FILMS } from "./commercial.js";
import { TRACKS } from "./tracks.js";
import { SOUND_ALIASES } from "./catalog.js";

// Camera, title, second line, condition badges and action are in FullAd stage units.
const pane = (camera, window, title, line, perks, action, extras) => ({
  camera,
  window,
  title,
  line,
  perks,
  action,
  column: true,
  ...extras,
});
const band = (camera, title, line, perks, action, extras) => ({ camera, title, line, perks, action, ...extras });
const layouts = [
  "premiere",
  "spread",
  "classic",
  "ticket",
  "marquee",
  "medallion",
  "crest",
  pane([716, 328, 0.81], [503, 326, 452, 442, 65], [500, 193, 820, 103], [500, 286, 814, 44], [283, 545, 355, 244], 882, {
    name: "Right wing",
    split: false,
  }),
  band([500, 105, 0.785], [500, 695, 820, 100], [500, 793, 820, 45], [500, 580, 820, 66], 901, {
    name: "Ladder",
    reverse: true,
  }),
  pane([269, 89, 0.86], [40, 108, 456, 465, 210], [716, 241, 380, 197], [500, 635, 820, 46], [710, 459, 380, 196], 755, {
    name: "Moonrise",
    split: true,
    footer: true,
    reverse: true,
  }),
  band([500, 233, 0.83], [500, 98, 820, 106], [500, 698, 810, 45], [500, 201, 815, 64], 801, {
    name: "Proscenium",
    footer: true,
  }),
  pane([720, 238, 0.84], [491, 221, 462, 478, 24], [284, 321, 385, 194], [500, 154, 820, 46], [282, 569, 368, 204], 770, {
    name: "Newsstand",
    split: true,
    footer: true,
    brandY: -12,
  }),
  band([500, 166, 0.805], [500, 658, 820, 94], [500, 168, 804, 46], [500, 778, 820, 67], 892, {
    name: "Ice shelf",
    reverse: true,
  }),
  pane([300, 248, 0.796], [51, 275, 492, 385, 36], [500, 101, 820, 105], [500, 714, 813, 48], [738, 436, 333, 254], 875, {
    name: "Backstage",
    brandY: 142,
    foil: true,
  }),
  band([500, 332, 0.76], [500, 194, 820, 104], [500, 774, 820, 45], [500, 290, 820, 61], 894, {
    name: "Ribbon drop",
    reverse: true,
  }),
  pane([700, 116, 0.9], [468, 115, 487, 483, 185], [500, 687, 815, 100], [500, 786, 811, 44], [263, 344, 326, 255], 897, {
    name: "Finale wing",
    reverse: true,
  }),
];

// Each shot carries its own arrangement, optical landmarks, real turn and closing pose.
// A pose is yaw in degrees, roll, track, lift, scale, and separation on paired passes.
const treatments = [
  [
    "Midnight vault",
    "luxury",
    0,
    "black_gold",
    "gloock",
    "4",
    "Hello, 2027",
    "WE BUY iPHONES",
    "new_world",
    "air lens silk velvet",
    "ny06",
    "A gold edge opens under concentric vault rings. The light sweeps back across the cameras as the brass resolves.",
    [
      [-78, 8, 43, 0, 0.86],
      [-38, 4, 8, 0, 0.96],
      [16, -2, -25, 0, 1.04],
      [-33, 0, 0, -8, 1],
      [0, 0, 0, 0, 1.06],
    ],
  ],
  [
    "Night edition",
    "editorial",
    0,
    "white_on_black",
    "house",
    "9",
    "WE BUY iPHONES",
    "NEW YEAR CASH",
    "mozart40",
    "shutter page shutter stamp",
    "ny09",
    "A monochrome opening spread. A white phone dips into the left page and pivots to each shutter click.",
    [
      [42, 14, -15, -20, 0.8],
      [-4, -5, 9, 0, 1],
      [-56, -8, -12, 8, 0.97],
      [24, 6, 8, -5, 0.88],
      [0, -7, 0, 0, 1],
    ],
  ],
  [
    "The last three",
    "midnight",
    0,
    "navy_gold",
    "house",
    "23",
    "WE BUY iPHONES",
    "HAPPY NEW YEAR",
    "nye_sax",
    "tick tick tick shimmer",
    "ny01",
    "Two finishes open like clock hands. Three ticks give way to a gold star and willow fireworks over the skyline.",
    [
      [-61, 14, 0, 0, 0.96, 174],
      [-50, 10, 0, 0, 1, 187],
      [-20, 8, 0, 0, 1, 197],
      [0, 4, 0, 0, 1.02, 191],
      [4, 6, 0, 0, 1.07, 106],
    ],
  ],
  [
    "First class",
    "retail",
    2,
    "teal_orange",
    "house",
    "3",
    "WE BUY iPHONES",
    "YOUR 2027 UPGRADE",
    "sheridan_square",
    "rail snap slide dock",
    "ny05",
    "An admission ticket becomes a display window. The phone glides along lit rails and docks beside the condition list.",
    [
      [-71, -8, -84, 8, 0.84],
      [-24, -3, -54, 0, 0.94],
      [40, 6, 57, -10, 1],
      [0, 0, 8, 0, 1.03],
      [-12, 0, -5, 0, 1],
    ],
  ],
  [
    "Broadway lights",
    "kinetic",
    1,
    "purple_gold",
    "house",
    "42",
    "WE BUY iPHONES",
    "RING IN 2027",
    "small_note_boogaloo",
    "rim key stamp snap",
    "ny04",
    "The marquee lights race the rhythm section. Gold and copper tip apart on the two title accents.",
    [
      [68, 19, 0, 10, 0.76, 54],
      [12, 10, 0, 0, 0.99, 124],
      [-32, 3, 0, 0, 0.92, 99],
      [26, 12, 0, -8, 1.04, 143],
      [1, 7, 0, 0, 1, 110],
    ],
  ],
  [
    "Polar aperture",
    "spotlight",
    2,
    "midnight_cyan",
    "house",
    "7",
    "WE BUY iPHONES",
    "NEW YEAR CASH",
    "nye_piano",
    "switch iris lens glass",
    "ny02",
    "Spotlights meet inside a blue iris. A silver phone lifts into the circle and rolls back with a glass tap.",
    [
      [-63, 0, 0, 41, 0.76],
      [0, -6, 0, -22, 0.91],
      [47, 6, 0, 0, 0.98],
      [-17, 0, 0, 17, 0.86],
      [0, 0, 0, 0, 1.03],
    ],
  ],
  [
    "Peppermint gala",
    "gift",
    2,
    "red_yellow",
    "shrikhand",
    "9",
    "New year",
    "SELL YOUR OLD iPHONE",
    "king_swing",
    "brush open rustle sleigh",
    "ny14",
    "A candy spiral drives the twist of a glacier phone. The lid comes off with paper and bells before a red and gold finale.",
    [
      [58, 21, 0, 32, 0.77],
      [36, 17, 0, 27, 0.8],
      [-18, -11, 0, -21, 1.03],
      [26, 4, 0, 0, 0.93],
      [0, -5, 0, 0, 1],
    ],
  ],
  [
    "Comet sprint",
    "energy",
    1,
    "black_lime",
    "house",
    "2",
    "WE BUY iPHONES",
    "2027 STARTS HERE",
    "km_werq",
    "zip kick rail slam",
    "ny10",
    "A copper handset cuts twice across lime speed lines. A low hit brakes the last turn in the right window.",
    [
      [72, 14, 70, 10, 0.83],
      [-30, -11, -47, -2, 0.91],
      [54, 10, 40, -19, 0.95],
      [-21, -8, -22, 0, 1],
      [0, -6, 0, 0, 1.08],
    ],
  ],
  [
    "Two of a kind",
    "cascade",
    2,
    "white_on_violet",
    "house",
    "39",
    "WE BUY iPHONES",
    "NEW YEAR CASH FOR TWO",
    "sousa_funk",
    "drop tap roll rim",
    "ny07",
    "Two bright finishes unfold on staggered brass hits and swap height above the condition tabs.",
    [
      [70, 13, 0, -34, 0.77, 32],
      [24, 4, 0, -25, 0.87, 106],
      [6, 9, 0, 28, 1, 154],
      [-46, 15, 0, -24, 0.9, 137],
      [2, 6, 0, 0, 1.08, 106],
    ],
  ],
  [
    "Pacific midnight",
    "city",
    0,
    "black_cyan",
    "house",
    "a",
    "WE BUY iPHONES",
    "NEW YEAR IN LONG BEACH",
    "km_groove_grove",
    "pass wind rail lens",
    "ny15",
    "The skyline travels under a round midnight window. A silver phone banks against the passing city lights.",
    [
      [-66, 10, -55, 10, 0.79],
      [-36, 6, -31, -17, 0.9],
      [12, -6, 34, -10, 1.04],
      [49, -11, 40, 18, 0.91],
      [0, 4, 0, 0, 1],
    ],
  ],
  [
    "Champagne fountain",
    "retail",
    1,
    "black_white_orange",
    "gloock",
    "2",
    "Cheers, 2027",
    "CASH FOR YOUR iPHONE",
    "nye_flute",
    "glass lift tick shimmer",
    "ny03",
    "A copper turntable rotates from edge to edge as bubbles rise. A flute phrase cues two fountains of sparks.",
    [
      [75, -3, 0, 0, 0.95],
      [12, 0, 10, 0, 1],
      [-65, 4, 0, 0, 1.05],
      [59, -4, -10, 0, 0.96],
      [0, 0, 0, 0, 1.04],
    ],
  ],
  [
    "Red carpet",
    "editorial",
    2,
    "white_on_red",
    "house",
    "3",
    "WE BUY iPHONES",
    "NEW YEAR CASH OFFER",
    "km_funkorama",
    "page shutter slide key",
    "ny12",
    "A red cover frames a white titanium phone. A high three-quarter view drops into a cover pose with a shutter snap.",
    [
      [-39, -17, 0, -43, 0.75],
      [-5, -5, 0, 16, 0.98],
      [59, 14, 12, -8, 0.89],
      [-34, -10, -11, 0, 0.98],
      [0, 6, 0, 0, 1.04],
    ],
  ],
  [
    "Crystal ball",
    "winter",
    0,
    "white_on_navy",
    "gloock",
    "4",
    "Fresh start",
    "NEW YEAR CASH FOR iPHONES",
    "vivaldi_winter",
    "wind ice snow glass",
    "ny16",
    "A gold phone rocks like a pendulum inside the glass. Snow drifts past, with ice taps and a winter string flourish.",
    [
      [58, 8, 28, 0, 0.83],
      [12, 3, 9, -7, 0.91],
      [-46, -9, -37, 1, 0.9],
      [37, 7, 24, -6, 0.93],
      [0, 0, 0, 0, 0.96],
    ],
  ],
  [
    "The afterparty",
    "spotlight",
    0,
    "white_on_pink",
    "house",
    "a",
    "WE BUY iPHONES",
    "HELLO 2027",
    "aero_groove",
    "switch air snap velvet",
    "ny08",
    "Crossed stage beams find a silver edge. The phone rocks with the bass before the ribbon catches a final glint.",
    [
      [-76, -11, 50, 22, 0.74],
      [-25, -3, 17, 10, 0.84],
      [18, 7, -21, -19, 0.98],
      [-54, -8, -35, -14, 1.04],
      [4, -4, 0, 0, 1],
    ],
  ],
  [
    "One more gift",
    "gift",
    1,
    "green_gold",
    "house",
    "43",
    "WE BUY iPHONES",
    "HOLIDAYS INTO 2027",
    "tree_soul",
    "tug open sleigh rustle",
    "ny13",
    "A gift opens under hanging ornaments. Two phones rise in sequence and fan out over the tree lights.",
    [
      [67, 2, 0, 38, 0.67, 51],
      [43, 4, 0, 34, 0.73, 67],
      [14, 8, 0, 16, 0.87, 93],
      [-30, 13, 0, -17, 1, 139],
      [0, 5, 0, 0, 1.07, 101],
    ],
  ],
  [
    "Firework express",
    "energy",
    2,
    "electric_blue_white_orange",
    "house",
    "2",
    "WE BUY iPHONES",
    "NEW YEAR CASH",
    "william_tell",
    "roll zip kick stamp",
    "ny11",
    "A copper phone races a rising brass line. It rolls through the blue oval and stops square on the last drum hit.",
    [
      [-68, -18, -60, 14, 0.84],
      [17, 9, 17, -19, 0.98],
      [-51, -9, -21, 15, 0.87],
      [37, 13, 37, -8, 1.04],
      [0, 0, 0, 0, 1.06],
    ],
  ],
];
export const directors = treatments.map(
  ([name, kind, take, palette, font, hand, headline, line, source, fx, festive, idea, path], i) => {
    const id = "yr" + String(i + 1).padStart(2, "0"),
      layout = typeof layouts[i] === "string" ? layouts[i] : id;
    const house = font === "house",
      face = house ? "barlow-cond" : font;
    const base = FILMS.find((v) => v.kind === kind && v.take === take);
    return {
      ...base,
      setArt: yearSet,
      id,
      key: "film-" + id,
      name,
      kind,
      take,
      palette,
      house,
      face,
      hand,
      headline,
      line,
      source,
      // the song it plays, and the mix its picture was cut to (2026-12-26: the song changed, the picture did not)
      track: SOUND_ALIASES.track["studio_" + id],
      cue: "studio_" + id,
      sounds: fx.split(" "),
      season: "new_year",
      festive,
      idea,
      path,
      layout,
      clip: "",
      index: i,
    };
  },
);
export const yearLayouts = Object.fromEntries(
  directors.filter((s) => typeof layouts[s.index] !== "string").map((s) => [s.layout, layouts[s.index]]),
);
export const yearTracks = directors.map((film) => {
  const master = TRACKS.find((t) => t.id === film.source);
  if (!master) throw Error("Missing studio master " + film.source);
  return { ...master, id: film.cue, kind: "new_year", title: master.title + " · 2027 edit" };
});
export const yearFilm = (key) => directors.find((s) => s.key === key);
// The retired mixes, kept for their beats: nothing plays one (catalog.js SOUND_ALIASES).
export const yearTrack = (id) => yearTracks.find((t) => t.id === id);
/** The recording a scene's picture moves to: the one it was cut to, unless a song picked by hand times it. */
export const cueTrack = (scene, st) => st.cue_track || (scene?.cue && st.track === scene.track ? scene.cue : st.track);
// Draw inside the existing scene camera, below the product, crop and legibility pass.
function yearSet(c, ad, m, { halo, lens, grad, bubbles, garland }) {
  const { s, ink, hot, dark } = ad.stage,
    { t, q, r, strike, drift } = m;
  const i = s.index + 1,
    twopi = Math.PI * 2,
    beat = t / ad.spot.b;
  c.save();
  function radial(x, y, rad, count, sweep = twopi, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (let n = 0; n < count; n++) {
      const len = rad * (n % 4 === 0 ? 0.82 : 0.92);
      c.beginPath();
      c.moveTo(0, len);
      c.lineTo(0, rad);
      c.strokeStyle = n % 4 === 0 ? ink + "c2" : hot + "ac";
      c.lineWidth = n % 4 === 0 ? 4 : 2;
      c.stroke();
      c.rotate(sweep / count);
    }
    c.restore();
  }
  function diamond(x, y, rad, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    const vertices = [
      [-0.74, -0.22],
      [-0.38, -0.62],
      [0.38, -0.62],
      [0.74, -0.22],
      [0, 0.64],
    ];
    for (let j = 0; j < 5; j++) {
      const [a, b] = vertices[j],
        [u, v] = vertices[(j + 1) % 5];
      c.beginPath();
      c.moveTo(0, -rad * 0.1);
      c.lineTo(a * rad, b * rad);
      c.lineTo(u * rad, v * rad);
      c.closePath();
      c.fillStyle = grad(c, 0, -rad * 0.13, u * rad, v * rad, [hot, j % 2 ? ink : hot + "46"]);
      c.fill();
    }
    c.restore();
  }
  function snowStars(n, foil = false) {
    for (let j = 0; j < n; j++) {
      const x = (j * 183.71 + t * 12) % 1000,
        y = ((j * 237.2 + t * (17 + (j % 7) * 6)) % 596) - 35;
      if (Math.abs(x - 500) < 123) continue;
      const a = j * 0.37 + t * 0.78;
      if (foil) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.fillStyle = j % 2 ? hot + "d2" : ink + "93";
        c.fillRect(-2, 0, 6 * Math.cos(j + 2.3 * t), j % 3 ? 12 : 18);
        c.restore();
      } else lens(c, x, y, ((j % 5) + 1) * 1.62 * (1 + 0.42 * Math.sin(a)), j % 2 ? ink : hot);
    }
  }
  switch (i) {
    case 1:
      radial(500, 287, 311, 60, twopi, 0.035 * t);
      for (let n = 0; n < 6; n++) {
        const a = 0.22 * t + (n * twopi) / 6;
        diamond(500 + 340 * Math.cos(a), 280 + 184 * Math.sin(a), 25 + 10 * strike, a);
      }
      break;
    case 2:
      // Film perforations roll in opposite directions as the page turns.
      for (const k of [-1, 1])
        for (let j = -2; j < 14; j++) {
          c.fillStyle = ink + "7a";
          c.beginPath();
          c.roundRect(488 + k * 200, 46 * j + k * 46 * (((q + r) * 2) % 1), 23, 18, 3);
          c.fill();
        }
      snowStars(39);
      break;
    case 3:
      snowStars(46);
      break;
    case 4:
      for (let j = 0; j < 4; j++) {
        const x = 500 + (j % 2 ? 1 : -1) * (181 + Math.floor(j / 2) * 40);
        c.fillStyle = grad(c, x, 0, x, 430, [hot + "14", ink + "b3", hot + "24"]);
        c.fillRect(x, 0, 2.5, 430);
        lens(c, x, 100 + 312 * (0.5 + 0.5 * Math.cos(j * 2.2 + t * 1.7)), 16, ink);
      }
      snowStars(41, true);
      break;
    case 5:
      for (let n = 0; n < 2; n++)
        for (let j = 0; j < 19; j++) {
          const x = 53 + j * 49,
            y = 80 + n * 48 + 60 * Math.cos((x - 500) / 238);
          c.beginPath();
          c.arc(x, y, 5, 0, twopi);
          c.fillStyle = ink;
          c.fill();
          halo(c, x, y, 16 + 12 * Math.sin(beat * 1.65 - j * 0.82), hot + "b9");
        }
      snowStars(68, true);
      break;
    case 6:
      radial(500, 283, 230, 60, twopi, -t * 0.09);
      snowStars(42);
      break;
    case 7:
      garland(c, t, hot, 20);
      break;
    case 8:
      // Receding launch rails behind the handset.
      for (let j = 0; j < 8; j++) {
        const y = 390 + 190 * ((j / 8 + t * 0.32) % 1) ** 2;
        c.fillStyle = hot + "66";
        c.fillRect(150, y, 700, 2);
      }
      for (let j = -4; j <= 4; j++) {
        c.beginPath();
        c.moveTo(500 + j * 23, 380);
        c.lineTo(500 + j * 162, 593);
        c.lineWidth = 2;
        c.strokeStyle = hot + "61";
        c.stroke();
      }
      break;
    case 9:
      snowStars(123, true);
      break;
    case 10:
      c.fillStyle = grad(c, 418, 60, 418, 321, [ink + "ed", hot + "77", dark + "00"]);
      c.beginPath();
      c.arc(446 + 83 * q, 229 - 45 * r, 147, 0, twopi);
      c.fill();
      snowStars(28);
      break;
    case 11:
      bubbles(c, t);
      garland(c, t, hot, 25);
      break;
    case 12:
      for (let j = -4; j <= 4; j++)
        diamond(500 + j * 84 + 35 * drift, 149 + 21 * Math.cos(j + t), 40, j * 0.1 + 0.26 * drift);
      snowStars(46, true);
      break;
    case 13:
      snowStars(79);
      break;
    case 14:
      // Mirrored ball with a travelling specular reflection.
      for (const side of [-1, 1]) {
        const x = 500 + side * 163,
          y = side > 0 ? 139 : 217,
          radius = side > 0 ? 70 : 48;
        c.strokeStyle = ink + "af";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, y);
        c.stroke();
        c.save();
        c.translate(x, y);
        c.beginPath();
        c.arc(0, 0, radius, 0, twopi);
        c.clip();
        c.fillStyle = dark;
        c.fillRect(-radius, -radius, 2 * radius, 2 * radius);
        for (let j = -6; j <= 6; j++)
          for (let k = -10; k < 10; k++) {
            const u = (k + ((t * 1.7) % 1)) * 0.18,
              v = j * 0.17,
              a = 0.46 + 0.43 * Math.cos(4 * u + v * 7 + t * 2.1);
            c.fillStyle = "rgba(255,244,252," + a + ")";
            c.fillRect(Math.sin(u) * radius, v * radius, radius * 0.145 * Math.cos(u), radius * 0.135);
          }
        c.restore();
        lens(c, x + radius * 0.4, y - radius * 0.3, 17 + 7 * strike, ink);
      }
      break;
    case 15:
      snowStars(65);
      break;
    case 16:
      radial(500, 265, 222, 48, twopi, 0.25 * t);
      snowStars(70, true);
      break;
  }
  c.restore();
}
